const Project = require('../models/Project');
const { sanitizeGeoContext } = require('../utils/geoContext');
const { applyChapter1SummaryToProject, applyChapterToProject } = require('../services/chapterFlow');
const {
  isPreliminaryKey,
  pageLabel,
  pageIndex,
  applyPreliminaryPageToProject
} = require('../services/preliminaryFlow');
const {
  syncSurveyFromChapterThree,
  summarizeSurveySync
} = require('./surveyController');
const {
  syncChapterSavedContent,
  syncChangedChaptersSavedContent,
  syncPreliminarySavedContent,
  removeSavedPreliminaryPage,
  pullSavedContentIntoProject,
  upsertSavedContent
} = require('../services/savedContentSync');
const {
  MIN_CHAPTER_CHARS,
  MAX_CHAPTER_CHARS,
  MIN_PAGE_CHARS,
  MAX_PAGE_CHARS,
  REFERENCE_CATEGORY,
  chapterTooLongMessage,
  pageTooLongMessage,
  describeSize
} = require('../constants/savedContent');

// References have no editor page, so the bulk import stores them in Saved
// content. Keep the same order of magnitude as a chapter so one upload cannot
// store an unreasonable amount of text.
const MAX_REFERENCE_CHARS = 200000;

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

// Saved content must never drift from the project, so every chapter and
// preliminary page write is mirrored into it. A sync failure is logged but
// never fails the save the student asked for.
const syncChapterContentQuietly = async (project, chapterNumber, content) => {
  try {
    return await syncChapterSavedContent({
      userId: project.user,
      projectId: project._id,
      chapterNumber,
      content
    });
  } catch (error) {
    console.error('Saved-content chapter sync failed:', error.message);
    return null;
  }
};

// Only the chapters whose text actually changed are mirrored, so an autosave
// does not re-write all five sections on every keystroke pause.
const syncChaptersContentQuietly = async (project, chapters, previous) => {
  try {
    return await syncChangedChaptersSavedContent({
      userId: project.user,
      projectId: project._id,
      chapters,
      previous
    });
  } catch (error) {
    console.error('Saved-content chapter sync failed:', error.message);
    return null;
  }
};

const syncPreliminaryContentQuietly = async (project) => {
  try {
    return await syncPreliminarySavedContent({
      userId: project.user,
      projectId: project._id,
      project
    });
  } catch (error) {
    console.error('Saved-content preliminary sync failed:', error.message);
    return null;
  }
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

    // Snapshot the stored chapters so only the ones that changed are mirrored
    // into Saved content.
    const previousChapters = updateFields.chapters
      ? (project.chapters || []).map((chapter) => ({
        chapterNumber: chapter.chapterNumber,
        content: chapter.content
      }))
      : null;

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
      await syncChaptersContentQuietly(project, updateFields.chapters, previousChapters);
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

    // Snapshot the stored chapters before they are replaced, so the sync below
    // only touches chapters that actually changed.
    const previousChapters = chapters !== undefined
      ? (project.chapters || []).map((chapter) => ({
        chapterNumber: chapter.chapterNumber,
        content: chapter.content
      }))
      : null;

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

    // Keep Saved content in step with the draft that was just written.
    if (chapters !== undefined) {
      await syncChaptersContentQuietly(project, project.chapters, previousChapters);
    }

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

// @desc    Pull saved content into the project and return the synced project
// @route   POST /api/project/:id/sync-saved-content
// @access  Private
const syncProjectSavedContent = async (req, res) => {
  try {
    const project = await Project.findOne({ _id: req.params.id, user: req.user.id });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    // Chapters saved from the chat fill the editor; empty preliminary pages are
    // filled too. Existing editor work is never overwritten by older saves.
    const pulled = await pullSavedContentIntoProject(project);

    res.json({
      success: true,
      message: pulled.chapters.length || pulled.preliminaryPages.length
        ? 'Saved content pulled into your project'
        : 'Your project is already in sync with saved content',
      data: project,
      pulled
    });
  } catch (error) {
    console.error('Sync saved content error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to sync saved content',
      error: error.message
    });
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

    if (content.length < MIN_CHAPTER_CHARS) {
      return res.status(400).json({
        success: false,
        message: 'Paste the chapter text first. A chapter needs at least a short paragraph.'
      });
    }

    if (content.length > MAX_CHAPTER_CHARS) {
      return res.status(400).json({
        success: false,
        message: chapterTooLongMessage(chapterNumber, content.length)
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

    // Uploading or replacing a chapter also updates Saved content, so the text
    // cannot be lost if the editor is closed before anything else is saved.
    await syncChapterContentQuietly(project, chapterNumber, content);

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

// @desc    Import a whole document split into chapters and preliminary pages
// @route   POST /api/project/:id/import-project
// @access  Private
const importProjectDocument = async (req, res) => {
  try {
    const rawChapters = Array.isArray(req.body?.chapters) ? req.body.chapters : [];
    const rawPages = Array.isArray(req.body?.preliminaryPages) ? req.body.preliminaryPages : [];
    const reference = String(req.body?.reference || '').replace(/\u0000/g, '').trim();

    if (!rawChapters.length && !rawPages.length && !reference) {
      return res.status(400).json({
        success: false,
        message: 'Nothing to import. Choose at least one chapter or preliminary page.'
      });
    }

    if (reference.length > MAX_REFERENCE_CHARS) {
      return res.status(400).json({
        success: false,
        message: `The references hold ${describeSize(reference.length)} of text, but the reference list stores up to ${describeSize(MAX_REFERENCE_CHARS)}. Remove the extra text, then try again.`
      });
    }

    // Validate the whole request before touching the project, so a bad section
    // cannot leave a half-imported document behind.
    const chapters = [];
    const seenChapters = new Set();
    for (const item of rawChapters) {
      const chapterNumber = Number(item?.chapterNumber);
      if (![1, 2, 3, 4, 5].includes(chapterNumber)) {
        return res.status(400).json({
          success: false,
          message: 'Chapter numbers must be 1, 2, 3, 4, or 5.'
        });
      }
      if (seenChapters.has(chapterNumber)) {
        return res.status(400).json({
          success: false,
          message: `Chapter ${chapterNumber} was sent twice. Keep only one section for each chapter.`
        });
      }

      const content = String(item?.content || '').replace(/\u0000/g, '').trim();
      if (content.length < MIN_CHAPTER_CHARS) {
        return res.status(400).json({
          success: false,
          message: `Chapter ${chapterNumber} is too short to save. A chapter needs at least a short paragraph.`
        });
      }
      if (content.length > MAX_CHAPTER_CHARS) {
        return res.status(400).json({
          success: false,
          message: chapterTooLongMessage(chapterNumber, content.length)
        });
      }

      seenChapters.add(chapterNumber);
      chapters.push({ chapterNumber, content });
    }

    const pages = [];
    const seenPages = new Set();
    for (const item of rawPages) {
      const key = String(item?.key || '').trim();
      if (!isPreliminaryKey(key)) {
        return res.status(400).json({
          success: false,
          message: 'One of the preliminary pages is not recognised.'
        });
      }
      if (seenPages.has(key)) {
        return res.status(400).json({
          success: false,
          message: `${pageLabel(key)} was sent twice. Keep only one section for each page.`
        });
      }

      const content = String(item?.content || '').replace(/\u0000/g, '').trim();
      if (content.length < MIN_PAGE_CHARS) {
        return res.status(400).json({
          success: false,
          message: `${pageLabel(key)} is too short to save.`
        });
      }
      if (content.length > MAX_PAGE_CHARS) {
        return res.status(400).json({
          success: false,
          message: pageTooLongMessage(pageLabel(key), content.length)
        });
      }

      seenPages.add(key);
      pages.push({ key, content });
    }

    const project = await Project.findOne({ _id: req.params.id, user: req.user.id });
    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    // Snapshot the stored chapters so only the ones that changed are mirrored
    // into Saved content.
    const previousChapters = (project.chapters || []).map((chapter) => ({
      chapterNumber: chapter.chapterNumber,
      content: chapter.content
    }));

    chapters.forEach(({ chapterNumber, content }) => {
      applyChapterToProject(project, chapterNumber, content, {});
    });
    pages.forEach(({ key, content }) => {
      applyPreliminaryPageToProject(project, key, content);
    });

    if (chapters.length) project.source = 'imported';

    if (reference) {
      if (!Array.isArray(project.savedContents)) project.savedContents = [];
      const existing = project.savedContents.find((item) => item.category === REFERENCE_CATEGORY);
      if (existing) {
        existing.content = reference;
        existing.savedAt = new Date();
      } else {
        project.savedContents.push({ category: REFERENCE_CATEGORY, content: reference });
      }
    }

    project.calculateTotalWordCount();
    await project.save();

    if (chapters.length) {
      await syncChaptersContentQuietly(project, chapters, previousChapters);
    }
    if (pages.length) {
      await syncPreliminaryContentQuietly(project);
    }
    if (reference) {
      // The "Saved content" page reads the SavedContent collection, so mirror
      // the references there as well as onto the project document.
      try {
        await upsertSavedContent({
          userId: project.user,
          category: REFERENCE_CATEGORY,
          content: reference,
          projectId: project._id
        });
      } catch (referenceError) {
        console.error('Saved-content reference sync failed:', referenceError.message);
      }
    }

    let questionnaire = null;
    if (chapters.some((chapter) => chapter.chapterNumber === 3)) {
      questionnaire = await syncQuestionnaireQuietly(project);
    }

    res.json({
      success: true,
      message: 'Document imported',
      data: project,
      questionnaire,
      imported: {
        chapters: chapters.map((chapter) => chapter.chapterNumber),
        preliminaryPages: pages.map((page) => page.key),
        reference: Boolean(reference)
      }
    });
  } catch (error) {
    console.error('Import project document error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to import the document',
      error: error.message
    });
  }
};

// @desc    Save an edited preliminary page (title, certification, abstract, ...)
// @route   PUT /api/project/:id/preliminary/:key
// @access  Private
const saveProjectPreliminaryPage = async (req, res) => {
  try {
    const key = String(req.params.key || '').trim();
    const content = String(req.body?.content || '').replace(/\u0000/g, '').trim();

    if (!isPreliminaryKey(key)) {
      return res.status(400).json({
        success: false,
        message: 'Choose a preliminary page: title-page, certification, declaration, dedication, acknowledgements, abstract, table-of-contents, list-of-tables, or list-of-figures.'
      });
    }

    if (content.length < MIN_PAGE_CHARS) {
      return res.status(400).json({
        success: false,
        message: 'Paste the page text first. A preliminary page needs at least a short paragraph.'
      });
    }

    if (content.length > MAX_PAGE_CHARS) {
      return res.status(400).json({
        success: false,
        message: pageTooLongMessage(pageLabel(key), content.length)
      });
    }

    const project = await Project.findOne({ _id: req.params.id, user: req.user.id });
    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    applyPreliminaryPageToProject(project, key, content);
    await project.save();

    // Mirror the saved page into Saved content (as one Preliminary document).
    await syncPreliminaryContentQuietly(project);

    res.json({
      success: true,
      message: `${pageLabel(key)} saved`,
      data: {
        page: (project.preliminaryPages || []).find((page) => page.key === key),
        preliminaryPages: [...(project.preliminaryPages || [])].sort((left, right) => pageIndex(left.key) - pageIndex(right.key))
      }
    });
  } catch (error) {
    console.error('Save preliminary page error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to save preliminary page',
      error: error.message
    });
  }
};

// @desc    Remove one preliminary page so it can be regenerated
// @route   DELETE /api/project/:id/preliminary/:key
// @access  Private
const deleteProjectPreliminaryPage = async (req, res) => {
  try {
    const key = String(req.params.key || '').trim();
    if (!isPreliminaryKey(key)) {
      return res.status(400).json({
        success: false,
        message: 'Unknown preliminary page'
      });
    }

    const project = await Project.findOne({ _id: req.params.id, user: req.user.id });
    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    project.preliminaryPages = (project.preliminaryPages || []).filter((page) => page.key !== key);
    await project.save();

    // Only this page is removed from Saved content; other saved pages stay.
    try {
      await removeSavedPreliminaryPage({
        userId: project.user,
        projectId: project._id,
        key
      });
    } catch (syncError) {
      console.error('Saved-content preliminary delete failed:', syncError.message);
    }

    res.json({
      success: true,
      message: `${pageLabel(key)} removed`,
      data: {
        preliminaryPages: project.preliminaryPages
      }
    });
  } catch (error) {
    console.error('Delete preliminary page error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to remove preliminary page',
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
  importProjectChapter,
  importProjectDocument,
  saveProjectPreliminaryPage,
  deleteProjectPreliminaryPage,
  syncProjectSavedContent
};
