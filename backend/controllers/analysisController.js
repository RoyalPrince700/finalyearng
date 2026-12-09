const mongoose = require('mongoose');
const Project = require('../models/Project');
const Survey = require('../models/Survey');
const SurveyResponse = require('../models/SurveyResponse');
const Dataset = require('../models/Dataset');
const {
  buildDatasetFromSurvey,
  buildDatasetFromTable,
  buildAnalysisReport,
  formatAnalysisForPrompt,
  availableTests
} = require('../services/analysisService');
const { parseCsv } = require('../services/csvService');

const MAX_IMPORT_ROWS = 5000;

const httpError = (statusCode, message, code) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  if (code) error.code = code;
  return error;
};

const loadOwnedProject = async (projectId, userId) => {
  if (!mongoose.Types.ObjectId.isValid(String(projectId))) {
    throw httpError(404, 'Project not found');
  }
  const project = await Project.findOne({ _id: projectId, user: userId });
  if (!project) throw httpError(404, 'Project not found');
  return project;
};

const loadOwnedSurvey = async (surveyId, userId) => {
  if (!mongoose.Types.ObjectId.isValid(String(surveyId))) {
    throw httpError(404, 'Questionnaire not found');
  }
  const survey = await Survey.findOne({ _id: surveyId, user: userId });
  if (!survey) throw httpError(404, 'Questionnaire not found');
  return survey;
};

const loadOwnedDataset = async (datasetId, userId) => {
  if (!mongoose.Types.ObjectId.isValid(String(datasetId))) {
    throw httpError(404, 'Dataset not found');
  }
  const dataset = await Dataset.findOne({ _id: datasetId, user: userId });
  if (!dataset) throw httpError(404, 'Dataset not found');
  return dataset;
};

/** Only the fields the engine understands are stored, so a bad body cannot inject data. */
const cleanHypothesisTests = (input) => {
  if (!Array.isArray(input)) return [];
  return input
    .filter((item) => item && typeof item === 'object')
    .map((item) => ({
      hypothesisIndex: Number.isFinite(Number(item.hypothesisIndex)) ? Number(item.hypothesisIndex) : null,
      hypothesis: String(item.hypothesis || '').slice(0, 1000),
      test: ['chi_square', 'pearson', 't_test', 'anova', 'regression', 'multiple_regression'].includes(item.test)
        ? item.test
        : 'chi_square',
      first: String(item.first || '').slice(0, 200),
      second: String(item.second || '').slice(0, 200),
      group: String(item.group || '').slice(0, 200),
      value: String(item.value || '').slice(0, 200),
      predictors: (Array.isArray(item.predictors) ? item.predictors : [])
        .map((key) => String(key || '').slice(0, 200))
        .filter(Boolean)
        .slice(0, 12)
    }))
    .slice(0, 20);
};

const variablesForClient = (dataset) => (dataset?.variables || []).map((variable) => ({
  key: variable.key,
  label: variable.label,
  kind: variable.kind,
  section: variable.section || '',
  objectiveRef: variable.objectiveRef || '',
  researchQuestion: variable.researchQuestion || '',
  scale: variable.scale || null
}));

const reportPayload = (dataset, hypothesisTests = []) => {
  const report = buildAnalysisReport(dataset, { hypothesisTests });
  // `results` are the computed test outcomes; `hypothesisTests` is the saved
  // configuration the user edits. Keeping them apart stops the editor from
  // rendering computed output as if it were a mapping.
  const { hypothesisTests: results, ...rest } = report;
  return {
    ...rest,
    results,
    hypothesisTests: hypothesisTests || [],
    variables: variablesForClient(dataset),
    availableTests: availableTests(dataset),
    prompt: formatAnalysisForPrompt(report)
  };
};

// @desc    Full analysis of one questionnaire
// @route   GET /api/analysis/survey/:surveyId
// @access  Private
const analyzeSurvey = async (req, res) => {
  try {
    const survey = await loadOwnedSurvey(req.params.surveyId, req.user.id);
    const [responses, project] = await Promise.all([
      SurveyResponse.find({ survey: survey._id }).select('answers submittedAt'),
      Project.findById(survey.project).select('chapter1Summary')
    ]);
    const dataset = buildDatasetFromSurvey(survey, responses);
    const report = reportPayload(dataset, survey.hypothesisTests || []);
    res.json({
      success: true,
      data: {
        target: 'survey',
        surveyId: survey._id,
        title: survey.title,
        chapterHypotheses: project?.chapter1Summary?.hypotheses || [],
        chapterResearchQuestions: project?.chapter1Summary?.researchQuestions || [],
        ...report
      }
    });
  } catch (error) {
    console.error('Analyze survey error:', error);
    res.status(error.statusCode || 500).json({ success: false, message: error.message || 'Analysis failed' });
  }
};

// @desc    Save which test answers each hypothesis
// @route   PUT /api/analysis/survey/:surveyId/hypotheses
// @access  Private
const saveSurveyHypotheses = async (req, res) => {
  try {
    const survey = await loadOwnedSurvey(req.params.surveyId, req.user.id);
    survey.hypothesisTests = cleanHypothesisTests(req.body?.hypothesisTests);
    await survey.save();
    const responses = await SurveyResponse.find({ survey: survey._id }).select('answers');
    const report = reportPayload(buildDatasetFromSurvey(survey, responses), survey.hypothesisTests);
    res.json({ success: true, data: report });
  } catch (error) {
    console.error('Save survey hypotheses error:', error);
    res.status(error.statusCode || 500).json({ success: false, message: error.message || 'Could not save tests' });
  }
};

// @desc    Import a dataset collected outside the platform (CSV)
// @route   POST /api/analysis/project/:projectId/import
// @access  Private
const importDataset = async (req, res) => {
  try {
    const project = await loadOwnedProject(req.params.projectId, req.user.id);
    const csv = String(req.body?.csv || '');
    if (!csv.trim()) throw httpError(400, 'Paste or upload a CSV with a header row first.');

    const parsed = parseCsv(csv);
    if (!parsed.columns.length) throw httpError(400, 'The file has no header row.');
    if (!parsed.rows.length) throw httpError(400, 'The file has a header row but no data rows.');
    if (parsed.rows.length > MAX_IMPORT_ROWS) {
      throw httpError(
        400,
        `This file has ${parsed.rows.length} rows; the limit is ${MAX_IMPORT_ROWS}. Split the file or remove unused rows.`
      );
    }

    const dataset = await Dataset.create({
      project: project._id,
      user: req.user.id,
      name: String(req.body?.name || `Imported data ${new Date().toLocaleDateString()}`).slice(0, 200),
      columns: parsed.columns,
      rows: parsed.rows,
      rowCount: parsed.rows.length,
      hypothesisTests: cleanHypothesisTests(req.body?.hypothesisTests)
    });

    const model = buildDatasetFromTable({ columns: parsed.columns, rows: parsed.rows });
    const report = reportPayload(model, dataset.hypothesisTests);
    res.status(201).json({
      success: true,
      message: `Imported ${parsed.rows.length} rows across ${parsed.columns.length} columns.`,
      data: {
        target: 'dataset',
        datasetId: dataset._id,
        name: dataset.name,
        columns: parsed.columns,
        ...report
      }
    });
  } catch (error) {
    console.error('Import dataset error:', error);
    res.status(error.statusCode || 500).json({ success: false, message: error.message || 'Import failed' });
  }
};

const datasetModel = (dataset) => buildDatasetFromTable({
  columns: (dataset.columns || []).map((column) => ({ key: column.key, label: column.label })),
  rows: dataset.rows || []
});

// @desc    Full analysis of an imported dataset
// @route   GET /api/analysis/dataset/:datasetId
// @access  Private
const analyzeDataset = async (req, res) => {
  try {
    const dataset = await loadOwnedDataset(req.params.datasetId, req.user.id);
    const project = await Project.findById(dataset.project).select('chapter1Summary');
    const report = reportPayload(datasetModel(dataset), dataset.hypothesisTests || []);
    res.json({
      success: true,
      data: {
        target: 'dataset',
        datasetId: dataset._id,
        name: dataset.name,
        columns: dataset.columns || [],
        chapterHypotheses: project?.chapter1Summary?.hypotheses || [],
        chapterResearchQuestions: project?.chapter1Summary?.researchQuestions || [],
        ...report
      }
    });
  } catch (error) {
    console.error('Analyze dataset error:', error);
    res.status(error.statusCode || 500).json({ success: false, message: error.message || 'Analysis failed' });
  }
};

// @desc    Save which test answers each hypothesis on an imported dataset
// @route   PUT /api/analysis/dataset/:datasetId/hypotheses
// @access  Private
const saveDatasetHypotheses = async (req, res) => {
  try {
    const dataset = await loadOwnedDataset(req.params.datasetId, req.user.id);
    dataset.hypothesisTests = cleanHypothesisTests(req.body?.hypothesisTests);
    await dataset.save();
    const report = reportPayload(datasetModel(dataset), dataset.hypothesisTests);
    res.json({ success: true, data: report });
  } catch (error) {
    console.error('Save dataset hypotheses error:', error);
    res.status(error.statusCode || 500).json({ success: false, message: error.message || 'Could not save tests' });
  }
};

// @desc    List analysis targets for a project
// @route   GET /api/analysis/project/:projectId
// @access  Private
const listProjectAnalysis = async (req, res) => {
  try {
    const project = await loadOwnedProject(req.params.projectId, req.user.id);
    const [surveys, datasets] = await Promise.all([
      Survey.find({ project: project._id, user: req.user.id }).sort({ createdAt: 1 }),
      Dataset.find({ project: project._id, user: req.user.id }).sort({ createdAt: 1 })
    ]);

    const responseCounts = await Promise.all(
      surveys.map((survey) => SurveyResponse.countDocuments({ survey: survey._id }))
    );

    res.json({
      success: true,
      data: {
        projectId: project._id,
        hypotheses: Array.isArray(project.chapter1Summary?.hypotheses)
          ? project.chapter1Summary.hypotheses
          : [],
        surveys: surveys.map((survey, index) => ({
          id: survey._id,
          title: survey.title,
          questionCount: (survey.questions || []).length,
          responseCount: responseCounts[index],
          hypothesisTestCount: (survey.hypothesisTests || []).length
        })),
        datasets: datasets.map((dataset) => ({
          id: dataset._id,
          name: dataset.name,
          rowCount: dataset.rowCount,
          columnCount: (dataset.columns || []).length,
          hypothesisTestCount: (dataset.hypothesisTests || []).length,
          createdAt: dataset.createdAt
        }))
      }
    });
  } catch (error) {
    console.error('List project analysis error:', error);
    res.status(error.statusCode || 500).json({ success: false, message: error.message || 'Could not load analysis' });
  }
};

// @desc    Delete an imported dataset
// @route   DELETE /api/analysis/dataset/:datasetId
// @access  Private
const deleteDataset = async (req, res) => {
  try {
    const dataset = await loadOwnedDataset(req.params.datasetId, req.user.id);
    await dataset.deleteOne();
    res.json({ success: true, message: 'Dataset deleted' });
  } catch (error) {
    console.error('Delete dataset error:', error);
    res.status(error.statusCode || 500).json({ success: false, message: error.message || 'Could not delete dataset' });
  }
};

module.exports = {
  analyzeSurvey,
  saveSurveyHypotheses,
  importDataset,
  analyzeDataset,
  saveDatasetHypotheses,
  listProjectAnalysis,
  deleteDataset
};
