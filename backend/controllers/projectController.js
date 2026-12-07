const Project = require('../models/Project');
const { sanitizeGeoContext } = require('../utils/geoContext');
const { applyChapter1SummaryToProject, applyChapterToProject } = require('../services/chapterFlow');
const {
  syncSurveyFromChapterThree,
  summarizeSurveySync
} = require('./surveyController');

const syncQuestionnaireQuietly = async (project) => {
  try {
    return summarizeSurveySync(await syncSurveyFromChapterThree(project));
  } catch (error) {
    console.error('Chapter 3 questionnaire sync failed:', error.message);
    return null;
  }
};

const syncChapter1SummaryFromChapters = (project) => {
  const chapterOne = (project?.chapters || []).find((chapter) => Number(chapter?.chapterNumber) === 1);
  if (!chapterOne || !String(chapterOne.content || '').trim()) return;
  applyChapter1SummaryToProject(project, chapterOne.content);
};

// @desc    Get all projects for logged in user
// @route   GET /api/project
// @access  Private
const getProjects = async (req, res) => {
  try {
    const projects = await Project.find({ user: req.user.id })
      .sort({ updatedAt: -1 });

    res.json({
      success: true,
      count: projects.length,
      data: projects
    });
  } catch (error) {
    console.error('Get projects error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get projects',
      error: error.message
    });
  }
};

// @desc    Get all projects (Admin)
// @route   GET /api/project/all
// @access  Private/Admin
const getAllProjects = async (req, res) => {
  try {
    const projects = await Project.find()
      .populate('user', 'name email department')
      .sort({ updatedAt: -1 });

    res.json({
      success: true,
      count: projects.length,
      data: projects
    });
  } catch (error) {
    console.error('Get all projects error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get all projects',
      error: error.message
    });
  }
};

// @desc    Get single project
// @route   GET /api/project/:id
// @access  Private
const getProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    // Check if user owns the project
    if (project.user.toString() !== req.user.id) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized to access this project'
      });
    }

    res.json({
      success: true,
      data: project
    });
  } catch (error) {
    console.error('Get project error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get project',
      error: error.message
    });
  }
};

// @desc    Create new project
// @route   POST /api/project
// @access  Private
const createProject = async (req, res) => {
  try {
    const { title, topic, department, domain, keywords, source } = req.body;
    const geoContext = sanitizeGeoContext(req.body.geoContext);
    const projectSource = source === 'imported' ? 'imported' : 'generated';

    // Validation
    if (!title || !topic || !department) {
      return res.status(400).json({
        success: false,
        message: 'Please provide title, topic, and department'
      });
    }

    const project = await Project.create({
      user: req.user.id,
      title,
      topic,
      department,
      domain,
      keywords: keywords || [],
      source: projectSource,
      ...(geoContext ? { geoContext } : {}),
      chapters: [],
      chatHistory: [],
      status: 'draft'
    });

    res.status(201).json({
      success: true,
      message: 'Project created successfully',
      data: project
    });
  } catch (error) {
    console.error('Create project error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create project',
      error: error.message
    });
  }
};

// @desc    Update project
// @route   PUT /api/project/:id
// @access  Private
const updateProject = async (req, res) => {
  try {
    let project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    // Check if user owns the project
    if (project.user.toString() !== req.user.id) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized to update this project'
      });
    }

    // Update fields
    const updateFields = {};
    const allowedFields = ['title', 'topic', 'department', 'domain', 'keywords', 'chapters', 'chatHistory', 'status'];

    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        updateFields[field] = req.body[field];
      }
    });

    const geoContext = sanitizeGeoContext(req.body.geoContext);
    if (geoContext) {
      updateFields.geoContext = geoContext;
    }

    project = await Project.findByIdAndUpdate(
      req.params.id,
      updateFields,
      { new: true, runValidators: true }
    );

    // Recalculate word count and refresh Chapter 1 blueprint if chapters were updated
    let questionnaire = null;
    if (updateFields.chapters) {
      project.calculateTotalWordCount();
      syncChapter1SummaryFromChapters(project);
      await project.save();
      questionnaire = await syncQuestionnaireQuietly(project);
    }

    res.json({
      success: true,
      message: 'Project updated successfully',
      data: project,
      questionnaire
    });
  } catch (error) {
    console.error('Update project error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update project',
      error: error.message
    });
  }
};

// @desc    Delete project
// @route   DELETE /api/project/:id
// @access  Private
const deleteProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    // Check if user owns the project
    if (project.user.toString() !== req.user.id) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized to delete this project'
      });
    }

    await Project.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Project deleted successfully'
    });
  } catch (error) {
    console.error('Delete project error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete project',
      error: error.message
    });
  }
};

// @desc    Save project draft
// @route   POST /api/project/:id/save
// @access  Private
const saveDraft = async (req, res) => {
  try {
    const { chapters, chatHistory } = req.body;

    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    // Check if user owns the project
    if (project.user.toString() !== req.user.id) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized to access this project'
      });
    }

    // Update chapters and chat history
    if (chapters !== undefined) {
      project.chapters = chapters;
      syncChapter1SummaryFromChapters(project);
    }

    if (chatHistory !== undefined) {
      project.chatHistory = chatHistory;
    }

    project.calculateTotalWordCount();
    await project.save();
    const questionnaire = chapters !== undefined
      ? await syncQuestionnaireQuietly(project)
      : null;

    res.json({
      success: true,
      message: 'Draft saved successfully',
      data: project,
      questionnaire
    });
  } catch (error) {
    console.error('Save draft error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to save draft',
      error: error.message
    });
  }
};

// @desc    Save specific project content (Preliminary, Chapter 1-5, Reference)
// @route   POST /api/project/:id/saved-content
// @access  Private
const saveProjectContent = async (req, res) => {
  try {
    const { category, content } = req.body;
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    if (project.user.toString() !== req.user.id) {
      return res.status(401).json({ success: false, message: 'Not authorized' });
    }

    // Check if content for this category already exists
    const existingIndex = project.savedContents.findIndex(
      (item) => item.category === category
    );

    if (existingIndex !== -1) {
      // Update existing
      project.savedContents[existingIndex].content = content;
      project.savedContents[existingIndex].savedAt = Date.now();
    } else {
      // Add new
      project.savedContents.push({ category, content });
    }

    await project.save();

    res.json({
      success: true,
      message: `Saved ${category} successfully`,
      data: project.savedContents
    });
  } catch (error) {
    console.error('Save content error:', error);
    res.status(500).json({ success: false, message: 'Failed to save content' });
  }
};

// @desc    Get saved project content
// @route   GET /api/project/:id/saved-content
// @access  Private
const getSavedProjectContent = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    if (project.user.toString() !== req.user.id) {
      return res.status(401).json({ success: false, message: 'Not authorized' });
    }

    res.json({
      success: true,
      data: project.savedContents
    });
  } catch (error) {
    console.error('Get saved content error:', error);
    res.status(500).json({ success: false, message: 'Failed to get saved content' });
  }
};

// @desc    Store one chapter the student already wrote
// @route   POST /api/project/:id/chapters
// @access  Private
const importProjectChapter = async (req, res) => {
  try {
    const chapterNumber = Number(req.body.chapterNumber);
    const content = String(req.body.content || '').replace(/\u0000/g, '').trim();

    if (![1, 2, 3, 4, 5].includes(chapterNumber)) {
      return res.status(400).json({
        success: false,
        message: 'Choose chapter 1, 2, 3, 4, or 5'
      });
    }

    if (content.length < 40) {
      return res.status(400).json({
        success: false,
        message: 'Paste the chapter text first. A chapter needs at least a short paragraph.'
      });
    }

    if (content.length > 80000) {
      return res.status(400).json({
        success: false,
        message: 'That chapter is too long to store. Remove extra pages, then try again.'
      });
    }

    const project = await Project.findOne({ _id: req.params.id, user: req.user.id });
    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    applyChapterToProject(project, chapterNumber, content, {});
    project.source = 'imported';
    await project.save();

    let questionnaire = null;
    if (chapterNumber === 3) {
      questionnaire = await syncQuestionnaireQuietly(project);
    }

    const chapter = (project.chapters || []).find((item) => item.chapterNumber === chapterNumber);
    res.json({
      success: true,
      message: `Chapter ${chapterNumber} saved`,
      data: {
        chapter,
        totalWordCount: project.totalWordCount,
        source: project.source,
        chapter1Summary: chapterNumber === 1 ? project.chapter1Summary : undefined
      },
      questionnaire
    });
  } catch (error) {
    console.error('Import chapter error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to save chapter',
      error: error.message
    });
  }
};

// TODO: Add export to DOCX functionality
// TODO: Add export to PDF functionality
// TODO: Add project sharing functionality
// TODO: Add project versioning/history

module.exports = {
  getProjects,
  getProject,
  createProject,
  updateProject,
  deleteProject,
  saveDraft,
  saveProjectContent,
  getSavedProjectContent,
  getAllProjects,
  importProjectChapter
};
