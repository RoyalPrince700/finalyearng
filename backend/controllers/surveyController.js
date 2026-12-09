const Project = require('../models/Project');
const Survey = require('../models/Survey');
const SurveyResponse = require('../models/SurveyResponse');
const {
  applyChapterToProject,
  backfillStoredBriefs,
  hasChapter1SummaryContent
} = require('../services/chapterFlow');
const { buildChapterBrief, generateChapter } = require('../services/aiService');
const { respondIfQuotaError } = require('../services/aiQuota');
const {
  createSurveySlug,
  generateObjectiveMappedQuestionnaire,
  extractQuestionnaireFromChapter3,
  buildDeterministicQuestionnaire,
  normalizeQuestions,
  aggregateSurveyResults,
  publicSurveyView,
  buildPublicSurveyUrl
} = require('../services/surveyService');

const loadOwnedProject = async (projectId, userId) => {
  const project = await Project.findOne({ _id: projectId, user: userId });
  if (!project) {
    const error = new Error('Project not found');
    error.statusCode = 404;
    throw error;
  }
  return project;
};

const loadOwnedSurvey = async (surveyId, userId) => {
  const survey = await Survey.findOne({ _id: surveyId, user: userId });
  if (!survey) {
    const error = new Error('Survey not found');
    error.statusCode = 404;
    throw error;
  }
  return survey;
};

const questionSignature = (questions) => (questions || []).map((question) => [
  question.section,
  question.text,
  question.type,
  (question.options || []).join('|')
].join('::')).join('\n');

const summarizeSurveySync = (result) => {
  if (!result) return null;
  return {
    synced: Boolean(result.synced),
    reason: result.reason || null,
    questionCount: result.questionCount || 0,
    created: Boolean(result.created),
    updated: Boolean(result.updated),
    unchanged: Boolean(result.unchanged)
  };
};

const alignQuestionsToChapter1Objectives = (questions, summary) => {
  const objectives = (Array.isArray(summary?.objectives) ? summary.objectives : [])
    .map((item) => String(item || '').trim())
    .filter(Boolean);
  const researchQuestions = (Array.isArray(summary?.researchQuestions) ? summary.researchQuestions : [])
    .map((item) => String(item || '').trim())
    .filter(Boolean);
  if (!objectives.length && !researchQuestions.length) return questions;

  let objectiveIndex = 0;
  const sectionObjective = new Map();
  questions.forEach((question) => {
    const section = question.section || 'A';
    if (sectionObjective.has(section)) return;
    if (section === 'A') {
      sectionObjective.set(section, { objectiveRef: 'demographics', researchQuestion: 'demographics' });
      return;
    }
    // Objectives and research questions are listed in the same order in
    // Chapter 1, so section N answers question N. This is the link Chapter 4
    // uses to build one 4.3 subsection per research question.
    sectionObjective.set(section, {
      objectiveRef: objectives[objectiveIndex] || question.objectiveRef || '',
      researchQuestion: researchQuestions[objectiveIndex] || question.researchQuestion || ''
    });
    if (objectives[objectiveIndex] || researchQuestions[objectiveIndex]) objectiveIndex += 1;
  });

  return questions.map((question) => {
    const mapped = sectionObjective.get(question.section || 'A');
    if (!mapped) return question;
    return {
      ...question,
      objectiveRef: String(mapped.objectiveRef || question.objectiveRef || '').slice(0, 1000),
      researchQuestion: String(mapped.researchQuestion || question.researchQuestion || '').slice(0, 1000)
    };
  });
};

const syncSurveyFromChapterThree = async (project, { surveyId } = {}) => {
  if (!project?._id || !project.user) {
    return { synced: false, reason: 'no_project' };
  }

  const chapter = (project.chapters || []).find((item) => Number(item.chapterNumber) === 3);
  let content = String(chapter?.content || '');
  if (content.trim().length < 40) {
    return { synced: false, reason: 'no_chapter' };
  }

  let extracted = extractQuestionnaireFromChapter3(content, { topic: project.topic });
  if (extracted && extracted.needed === false) return { synced: false, reason: 'not_required' };
  if (!extracted) {
    if (!hasChapter1SummaryContent(project.chapter1Summary)) {
      return { synced: false, reason: 'no_objectives' };
    }
    const built = buildDeterministicQuestionnaire({
      topic: project.topic,
      chapter1Summary: project.chapter1Summary
    });
    extracted = {
      needed: true,
      title: built.title,
      description: built.description,
      questions: built.questions
    };
  }

  const questions = alignQuestionsToChapter1Objectives(
    normalizeQuestions(extracted.questions),
    project.chapter1Summary
  );
  if (questions.length < 3) return { synced: false, reason: 'too_short' };

  const ownerId = project.user._id || project.user;
  let survey = surveyId
    ? await Survey.findOne({ _id: surveyId, project: project._id, user: ownerId })
    : await Survey.findOne({ project: project._id, user: ownerId }).sort({ createdAt: 1 });
  if (surveyId && !survey) return { synced: false, reason: 'not_found' };
  if (survey) {
    const responseCount = await SurveyResponse.countDocuments({ survey: survey._id });
    if (responseCount > 0) {
      if (surveyId) {
        return {
          synced: false,
          reason: 'has_responses',
          questionCount: survey.questions?.length || 0,
          responseCount
        };
      }
      // Chapter 3 changed but this questionnaire already has answers; keep it
      // and add the fresh chapter items as a new questionnaire instead.
      survey = null;
    }
  }
  if (survey) {
    if (questionSignature(survey.questions) === questionSignature(questions)) {
      return {
        synced: true,
        unchanged: true,
        survey,
        questionCount: questions.length
      };
    }
    survey.title = extracted.title;
    survey.description = extracted.description;
    survey.questions = questions;
    await survey.save();
    return { synced: true, updated: true, survey, questionCount: questions.length };
  }

  survey = await Survey.create({
    project: project._id,
    user: ownerId,
    slug: await ensureUniqueSlug(project.topic || extracted.title),
    title: extracted.title,
    description: extracted.description,
    isPublished: false,
    questions
  });
  return { synced: true, created: true, survey, questionCount: questions.length };
};

const questionnaireCard = (result) => {
  const summary = summarizeSurveySync(result);
  const survey = result?.survey;
  if (!summary?.synced || !survey) return summary;
  return {
    ...summary,
    surveyId: String(survey._id),
    slug: survey.slug,
    title: survey.title,
    isPublished: Boolean(survey.isPublished),
    questions: (survey.questions || []).map((question) => ({
      id: question.id,
      section: question.section,
      text: question.text,
      type: question.type,
      options: question.options || []
    }))
  };
};

const ensureUniqueSlug = async (source = '') => {
  const base = createSurveySlug(source);
  for (let attempt = 0; attempt < 25; attempt += 1) {
    const slug = attempt === 0 ? base : `${base}-${attempt + 1}`;
    // eslint-disable-next-line no-await-in-loop
    const existing = await Survey.exists({ slug });
    if (!existing) return slug;
  }
  throw new Error('Could not allocate a unique survey link');
};

// Old links used 10 random hex characters. Rewrite them to a topic-based slug
// while nobody has answered yet, so shared links stay meaningful.
const LEGACY_SLUG_PATTERN = /^[0-9a-f]{10}$/;

const upgradeLegacySlug = async (survey, topic = '') => {
  if (!survey || !LEGACY_SLUG_PATTERN.test(String(survey.slug || ''))) return survey;
  const responseCount = await SurveyResponse.countDocuments({ survey: survey._id });
  if (responseCount > 0) return survey;
  try {
    survey.slug = await ensureUniqueSlug(survey.title || topic);
    await survey.save();
  } catch (error) {
    console.error('Failed to upgrade survey slug:', error.message);
  }
  return survey;
};

// The questionnaire maps questions to the objectives that live in Chapter 1.
// When the student has no Chapter 1 yet, create it first so a single
// "Generate" click on the Questionnaire page is enough.
const ensureChapterOneForQuestionnaire = async (project) => {
  if (backfillStoredBriefs(project)) {
    await project.save();
  }
  if (hasChapter1SummaryContent(project.chapter1Summary)) {
    return { created: false };
  }

  const existingChapterOne = (project.chapters || []).find(
    (chapter) => Number(chapter?.chapterNumber) === 1
      && String(chapter?.content || '').trim().length >= 40
  );
  if (existingChapterOne) return { created: false };

  const content = await generateChapter({
    topic: project.topic,
    chapterNumber: 1,
    department: project.department,
    domain: project.domain || '',
    geoContext: project.geoContext,
    chapter1Summary: project.chapter1Summary,
    chapters: project.chapters || []
  });

  const brief = await buildChapterBrief(content, 1);
  applyChapterToProject(project, 1, content, brief);
  await project.save();

  if (!hasChapter1SummaryContent(project.chapter1Summary) && backfillStoredBriefs(project)) {
    await project.save();
  }

  return { created: true };
};

// @desc    Generate or refresh objective-mapped questionnaire for a project
// @route   POST /api/surveys/generate/:projectId
// @access  Private
const generateSurvey = async (req, res) => {
  try {
    const project = await loadOwnedProject(req.params.projectId, req.user.id);

    let survey = null;
    if (req.body?.surveyId) {
      survey = await Survey.findOne({
        _id: req.body.surveyId,
        project: project._id,
        user: req.user.id
      });
      if (!survey) {
        return res.status(404).json({
          success: false,
          message: 'Questionnaire not found'
        });
      }
    } else {
      survey = await Survey.findOne({ project: project._id, user: req.user.id }).sort({ createdAt: 1 });
    }
    if (survey) {
      const responseCount = await SurveyResponse.countDocuments({ survey: survey._id });
      if (responseCount > 0) {
        return res.status(409).json({
          success: false,
          code: 'SURVEY_HAS_RESPONSES',
          message: 'This questionnaire already has responses. Edit questions in place, or create a new project survey later.',
          data: { surveyId: survey._id, responseCount }
        });
      }
    }

    // The questionnaire maps questions to the objectives that live in Chapter 1.
    // Create Chapter 1 first when it is missing, then build the questionnaire in
    // this same request so the page only needs one Generate button.
    let chapterOneCreated = false;
    try {
      const ensured = await ensureChapterOneForQuestionnaire(project);
      chapterOneCreated = Boolean(ensured.created);
    } catch (chapterError) {
      console.error('Chapter 1 creation before questionnaire failed:', chapterError);
      if (respondIfQuotaError(res, chapterError)) return;
      return res.status(500).json({
        success: false,
        code: 'CHAPTER1_GENERATION_FAILED',
        message: 'Chapter 1 could not be created, so the questionnaire was not generated. Please try again.'
      });
    }

    if (!hasChapter1SummaryContent(project.chapter1Summary)) {
      return res.status(400).json({
        success: false,
        code: 'CHAPTER1_SUMMARY_REQUIRED',
        message: 'Chapter 1 is saved, but its objectives could not be read. Open Chapter 1, confirm the objectives section is saved, then generate the questionnaire again.'
      });
    }

    const generated = await generateObjectiveMappedQuestionnaire({
      topic: project.topic,
      department: project.department,
      domain: project.domain || '',
      geoContext: project.geoContext,
      chapter1Summary: project.chapter1Summary,
      // Departments differ: education usually expects four points, social
      // sciences five. Anything other than 4 falls back to five.
      scalePoints: Number(req.body?.scalePoints) === 4 ? 4 : 5
    });

    if (!survey) {
      survey = await Survey.create({
        project: project._id,
        user: req.user.id,
        slug: await ensureUniqueSlug(project.topic || generated.title),
        title: generated.title,
        description: generated.description,
        isPublished: false,
        questions: generated.questions
      });
    } else {
      survey.title = generated.title;
      survey.description = generated.description;
      survey.questions = generated.questions;
      // Regenerated questions get new ids, so any test mapping that pointed at
      // the old ids is no longer valid.
      survey.hypothesisTests = [];
      survey.isPublished = false;
      await survey.save();
    }

    res.json({
      success: true,
      message: chapterOneCreated
        ? 'Chapter 1 and questionnaire generated successfully'
        : 'Questionnaire generated successfully',
      data: {
        survey,
        source: generated.source,
        chapter1Created: chapterOneCreated,
        publicPath: `/s/${survey.slug}`
      }
    });
  } catch (error) {
    console.error('Generate survey error:', error);
    if (respondIfQuotaError(res, error)) return;
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || 'Failed to generate questionnaire'
    });
  }
};

// @desc    Copy questionnaire items out of saved Chapter 3
// @route   POST /api/surveys/from-chapter/:projectId
// @access  Private
const importSurveyFromChapter = async (req, res) => {
  try {
    const project = await loadOwnedProject(req.params.projectId, req.user.id);
    const result = await syncSurveyFromChapterThree(project, { surveyId: req.body?.surveyId });

    if (result.synced) {
      return res.json({
        success: true,
        message: result.unchanged
          ? 'Questionnaire already matches Chapter 3'
          : 'Questionnaire loaded from your Chapter 1 objectives.',
        data: {
          survey: result.survey,
          questionCount: result.questionCount,
          publicPath: `/s/${result.survey.slug}`
        },
        questionnaire: summarizeSurveySync(result)
      });
    }

    if (result.reason === 'not_found') {
      return res.status(404).json({
        success: false,
        message: 'Questionnaire not found.',
        questionnaire: summarizeSurveySync(result)
      });
    }

    if (result.reason === 'not_required') {
      return res.json({
        success: true,
        message: 'Chapter 3 does not use a questionnaire for this project.',
        questionnaire: summarizeSurveySync(result)
      });
    }

    if (result.reason === 'has_responses') {
      return res.status(409).json({
        success: false,
        message: 'This questionnaire already has responses, so Chapter 3 items were not replaced.',
        questionnaire: summarizeSurveySync(result)
      });
    }

    if (result.reason === 'no_chapter') {
      return res.status(400).json({
        success: false,
        message: 'Generate and save Chapter 3 first.',
        questionnaire: summarizeSurveySync(result)
      });
    }

    if (result.reason === 'no_objectives') {
      return res.status(400).json({
        success: false,
        message: 'Chapter 1 objectives are not saved yet, so the questionnaire cannot be built. Generate Chapter 1 again, then load the questionnaire.',
        questionnaire: summarizeSurveySync(result)
      });
    }

    return res.status(400).json({
      success: false,
      message: 'Chapter 3 has no questionnaire items yet. Generate Chapter 3 again so the questions and options can be copied here.',
      questionnaire: summarizeSurveySync(result)
    });
  } catch (error) {
    console.error('Import survey from chapter error:', error);
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || 'Failed to load questionnaire from Chapter 3'
    });
  }
};

// @desc    Get all questionnaires for a project
// @route   GET /api/surveys/project/:projectId
// @access  Private
const getProjectSurvey = async (req, res) => {
  try {
    const project = await loadOwnedProject(req.params.projectId, req.user.id);
    const surveys = await Survey.find({
      project: req.params.projectId,
      user: req.user.id
    }).sort({ createdAt: 1 });

    const counts = surveys.length
      ? await SurveyResponse.aggregate([
        { $match: { survey: { $in: surveys.map((survey) => survey._id) } } },
        { $group: { _id: '$survey', count: { $sum: 1 } } }
      ])
      : [];
    const countBySurvey = new Map(counts.map((item) => [String(item._id), item.count]));

    // Rename old random slugs to topic-based ones while there are no answers.
    for (const survey of surveys) {
      if (!LEGACY_SLUG_PATTERN.test(String(survey.slug || ''))) continue;
      if ((countBySurvey.get(String(survey._id)) || 0) > 0) continue;
      // eslint-disable-next-line no-await-in-loop
      await upgradeLegacySlug(survey, project.topic);
    }

    const list = surveys.map((survey) => {
      const responseCount = countBySurvey.get(String(survey._id)) || 0;
      return {
        survey,
        responseCount,
        publicPath: `/s/${survey.slug}`,
        publicUrl: survey.isPublished ? buildPublicSurveyUrl(survey.slug) : null
      };
    });

    const first = list[0] || null;
    res.json({
      success: true,
      data: {
        surveys: list,
        survey: first?.survey || null,
        responseCount: first?.responseCount || 0,
        publicPath: first?.publicPath || null,
        publicUrl: first?.publicUrl || null
      }
    });
  } catch (error) {
    console.error('Get project survey error:', error);
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || 'Failed to load survey'
    });
  }
};

const DEFAULT_QUESTIONNAIRE_QUESTIONS = [
  {
    id: 'q_a_1',
    section: 'A',
    objectiveRef: 'demographics',
    text: 'Which age group do you fall into?',
    type: 'single_choice',
    options: ['Under 18', '18–24', '25–34', '35–44', '45 and above'],
    required: true
  },
  {
    id: 'q_a_2',
    section: 'A',
    objectiveRef: 'demographics',
    text: 'What is your gender?',
    type: 'single_choice',
    options: ['Male', 'Female', 'Prefer not to say'],
    required: true
  },
  {
    id: 'q_b_1',
    section: 'B',
    objectiveRef: '',
    text: 'How satisfied are you with the current situation?',
    type: 'likert',
    options: ['Strongly Disagree', 'Disagree', 'Neutral', 'Agree', 'Strongly Agree'],
    required: true
  }
];

// @desc    Create a new blank questionnaire for a project
// @route   POST /api/surveys/project/:projectId
// @access  Private
const createSurvey = async (req, res) => {
  try {
    const project = await loadOwnedProject(req.params.projectId, req.user.id);
    const title = String(req.body?.title || '').trim().slice(0, 200)
      || `Questionnaire ${await Survey.countDocuments({ project: project._id, user: req.user.id }) + 1}`;

    const survey = await Survey.create({
      project: project._id,
      user: req.user.id,
      slug: await ensureUniqueSlug(project.topic || title),
      title,
      description: '',
      isPublished: false,
      questions: DEFAULT_QUESTIONNAIRE_QUESTIONS
    });

    res.status(201).json({
      success: true,
      message: 'Questionnaire created',
      data: {
        survey,
        responseCount: 0,
        publicPath: `/s/${survey.slug}`,
        publicUrl: null
      }
    });
  } catch (error) {
    console.error('Create survey error:', error);
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || 'Failed to create questionnaire'
    });
  }
};

// @desc    Delete a questionnaire and its responses
// @route   DELETE /api/surveys/:surveyId
// @access  Private
const deleteSurvey = async (req, res) => {
  try {
    const survey = await loadOwnedSurvey(req.params.surveyId, req.user.id);
    await SurveyResponse.deleteMany({ survey: survey._id });
    await survey.deleteOne();
    res.json({
      success: true,
      message: 'Questionnaire deleted'
    });
  } catch (error) {
    console.error('Delete survey error:', error);
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || 'Failed to delete questionnaire'
    });
  }
};

// @desc    Update survey title/description/questions
// @route   PATCH /api/surveys/:surveyId
// @access  Private
const updateSurvey = async (req, res) => {
  try {
    const survey = await loadOwnedSurvey(req.params.surveyId, req.user.id);
    const responseCount = await SurveyResponse.countDocuments({ survey: survey._id });

    if (req.body.title !== undefined) {
      survey.title = String(req.body.title || '').trim().slice(0, 200) || survey.title;
    }
    if (req.body.description !== undefined) {
      survey.description = String(req.body.description || '').trim().slice(0, 1000);
    }
    if (req.body.questions !== undefined) {
      if (responseCount > 0) {
        return res.status(409).json({
          success: false,
          message: 'Question structure cannot be replaced after responses exist. You may still edit wording carefully via support, or keep collecting on the current form.'
        });
      }
      const questions = normalizeQuestions(req.body.questions);
      if (questions.length < 3) {
        return res.status(400).json({
          success: false,
          message: 'A questionnaire needs at least three valid questions'
        });
      }
      survey.questions = questions;
      // A test mapping that points at a removed question cannot run, so it is
      // dropped here instead of failing later on the analysis page.
      const validIds = new Set(questions.map((question) => question.id));
      survey.hypothesisTests = (survey.hypothesisTests || []).filter((config) => (
        [
          config.first,
          config.second,
          config.group,
          config.value,
          ...(config.predictors || [])
        ]
          .filter(Boolean)
          .every((key) => validIds.has(key))
      ));
    }

    await survey.save();
    res.json({
      success: true,
      message: 'Survey updated',
      data: { survey, responseCount }
    });
  } catch (error) {
    console.error('Update survey error:', error);
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || 'Failed to update survey'
    });
  }
};

// @desc    Publish survey and return public link
// @route   PATCH /api/surveys/:surveyId/publish
// @access  Private
const publishSurvey = async (req, res) => {
  try {
    const survey = await loadOwnedSurvey(req.params.surveyId, req.user.id);
    if (!survey.questions?.length) {
      return res.status(400).json({
        success: false,
        message: 'Add questions before publishing'
      });
    }

    survey.isPublished = true;
    await survey.save();
    const publicUrl = buildPublicSurveyUrl(survey.slug);

    res.json({
      success: true,
      message: 'Survey published',
      data: {
        survey,
        slug: survey.slug,
        publicPath: `/s/${survey.slug}`,
        publicUrl
      }
    });
  } catch (error) {
    console.error('Publish survey error:', error);
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || 'Failed to publish survey'
    });
  }
};

// @desc    Unpublish survey
// @route   PATCH /api/surveys/:surveyId/unpublish
// @access  Private
const unpublishSurvey = async (req, res) => {
  try {
    const survey = await loadOwnedSurvey(req.params.surveyId, req.user.id);
    survey.isPublished = false;
    await survey.save();
    res.json({
      success: true,
      message: 'Survey unpublished',
      data: { survey }
    });
  } catch (error) {
    console.error('Unpublish survey error:', error);
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || 'Failed to unpublish survey'
    });
  }
};

// @desc    Aggregated survey results for dashboard / Chapter 4
// @route   GET /api/surveys/:surveyId/results
// @access  Private
const getSurveyResults = async (req, res) => {
  try {
    const survey = await loadOwnedSurvey(req.params.surveyId, req.user.id);
    const responses = await SurveyResponse.find({ survey: survey._id }).select('answers submittedAt');
    const results = aggregateSurveyResults(survey, responses);
    res.json({
      success: true,
      data: {
        surveyId: survey._id,
        title: survey.title,
        isPublished: survey.isPublished,
        publicPath: `/s/${survey.slug}`,
        ...results
      }
    });
  } catch (error) {
    console.error('Get survey results error:', error);
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || 'Failed to load survey results'
    });
  }
};

// @desc    Respondent-level answers, newest first
// @route   GET /api/surveys/:surveyId/responses
// @access  Private
const getSurveyResponses = async (req, res) => {
  try {
    const survey = await loadOwnedSurvey(req.params.surveyId, req.user.id);
    const limit = Math.min(Math.max(Number(req.query.limit) || 200, 1), 1000);
    const total = await SurveyResponse.countDocuments({ survey: survey._id });
    const responses = await SurveyResponse.find({ survey: survey._id })
      .select('answers submittedAt')
      .sort({ submittedAt: -1 })
      .limit(limit);

    const questions = (survey.questions || []).map((question) => ({
      id: question.id,
      section: question.section,
      text: question.text,
      type: question.type
    }));

    const rows = responses.map((response) => {
      const answers = response.answers;
      const read = (key) => {
        if (!answers) return '';
        if (typeof answers.get === 'function') return answers.get(key) || '';
        return answers[key] || '';
      };
      const values = {};
      questions.forEach((question) => {
        values[question.id] = read(question.id);
      });
      return { submittedAt: response.submittedAt, values };
    });

    res.json({
      success: true,
      data: { surveyId: survey._id, title: survey.title, total, limit, questions, rows }
    });
  } catch (error) {
    console.error('Get survey responses error:', error);
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || 'Failed to load responses'
    });
  }
};

// @desc    Public survey form by slug
// @route   GET /api/surveys/public/:slug
// @access  Public
const getPublicSurvey = async (req, res) => {
  try {
    const survey = await Survey.findOne({ slug: String(req.params.slug || '').trim().toLowerCase() });
    if (!survey || !survey.isPublished) {
      return res.status(404).json({
        success: false,
        message: 'This questionnaire is not available'
      });
    }
    res.json({
      success: true,
      data: publicSurveyView(survey)
    });
  } catch (error) {
    console.error('Get public survey error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to load questionnaire'
    });
  }
};

// @desc    Submit public survey response
// @route   POST /api/surveys/public/:slug/submit
// @access  Public
const submitPublicSurvey = async (req, res) => {
  try {
    const survey = await Survey.findOne({ slug: String(req.params.slug || '').trim().toLowerCase() });
    if (!survey || !survey.isPublished) {
      return res.status(404).json({
        success: false,
        message: 'This questionnaire is not available'
      });
    }

    const incoming = req.body?.answers && typeof req.body.answers === 'object'
      ? req.body.answers
      : {};
    const answers = new Map();
    const missing = [];

    for (const question of survey.questions || []) {
      const raw = incoming[question.id];
      const value = raw == null ? '' : String(raw).trim();
      if (!value) {
        if (question.required !== false) missing.push(question.id);
        continue;
      }
      if (question.type !== 'text') {
        const allowed = (question.options || []).map((item) => String(item));
        if (allowed.length && !allowed.includes(value)) {
          return res.status(400).json({
            success: false,
            message: `Invalid answer for: ${question.text}`
          });
        }
      }
      answers.set(question.id, value.slice(0, question.type === 'text' ? 1000 : 200));
    }

    if (missing.length) {
      return res.status(400).json({
        success: false,
        message: 'Please answer all required questions',
        data: { missing }
      });
    }

    await SurveyResponse.create({
      survey: survey._id,
      answers,
      submittedAt: new Date()
    });

    res.status(201).json({
      success: true,
      message: 'Thank you. Your response was submitted.'
    });
  } catch (error) {
    console.error('Submit public survey error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to submit response'
    });
  }
};

module.exports = {
  generateSurvey,
  importSurveyFromChapter,
  syncSurveyFromChapterThree,
  summarizeSurveySync,
  questionnaireCard,
  getProjectSurvey,
  createSurvey,
  deleteSurvey,
  updateSurvey,
  publishSurvey,
  unpublishSurvey,
  getSurveyResults,
  getSurveyResponses,
  getPublicSurvey,
  submitPublicSurvey
};
