const mongoose = require('mongoose');
const SavedContent = require('../models/SavedContent');
const Project = require('../models/Project');
const {
  isSavedCategory,
  canonicalSavedContents,
  canonicalSavedContentsForProject,
  upsertSavedContent
} = require('../services/savedContentSync');
const {
  PRELIMINARY_CATEGORY,
  chapterNumberFromCategory
} = require('../constants/savedContent');

/**
 * Delete the project section that mirrors a saved category.
 *
 * Saved content is a mirror of the project document, so deleting the record
 * alone leaves the chapter/page on the project; the next autosave would copy it
 * straight back. Removing it here makes the delete stick.
 */
const clearProjectSection = async (project, category) => {
  const chapterNumber = chapterNumberFromCategory(category);
  if (chapterNumber) {
    const before = (project.chapters || []).length;
    project.chapters = (project.chapters || []).filter(
      (chapter) => Number(chapter.chapterNumber) !== chapterNumber
    );
    if (project.chapters.length === before) return false;
  } else if (category === PRELIMINARY_CATEGORY) {
    if (!(project.preliminaryPages || []).length) return false;
    project.preliminaryPages = [];
  } else {
    // Reference is saved-only; the project has no matching section.
    return false;
  }

  // Older projects kept an embedded copy; clear it so it cannot reappear.
  if (Array.isArray(project.savedContents)) {
    project.savedContents = project.savedContents.filter(
      (entry) => String(entry?.category || '') !== category
    );
  }

  if (typeof project.calculateTotalWordCount === 'function') {
    project.calculateTotalWordCount();
  }
  await project.save();
  return true;
};

// @desc    Save content (create or update)
// @route   POST /api/saved-content
// @access  Private
const saveContent = async (req, res) => {
  try {
    const { category, content, projectId, preliminaryPage } = req.body;

    if (!category || !content) {
      return res.status(400).json({
        success: false,
        message: 'Please provide category and content'
      });
    }

    if (!isSavedCategory(category)) {
      return res.status(400).json({
        success: false,
        message: 'Choose a valid saved-content section'
      });
    }

    // A preliminary page can be saved from a chat reply that knows its page key;
    // keeping the key lets the editor pull it back into the right page.
    const pages = preliminaryPage
      ? [{ key: preliminaryPage, content }]
      : [];

    const savedContent = await upsertSavedContent({
      userId: req.user.id,
      category,
      content,
      // Scoping to the project keeps two projects from overwriting each other;
      // without a project the document is global and shared by every project.
      projectId: projectId || null,
      pages
    });

    if (!savedContent) {
      return res.status(400).json({
        success: false,
        message: 'That section is too short to save. Add a little more text, then try again.'
      });
    }

    res.status(200).json({
      success: true,
      data: savedContent
    });
  } catch (error) {
    console.error('Save content error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to save content',
      error: error.message
    });
  }
};

// @desc    Get all saved content for user
// @route   GET /api/saved-content
// @access  Private
const getSavedContents = async (req, res) => {
  try {
    const projectId = String(req.query.projectId || '').trim();

    // With a projectId the section for that project is returned (falling back to
    // the global copy). Without one, the newest copy of each section is shown,
    // which is what the editor's Saved content tab would show outside a project.
    const contents = projectId
      ? await canonicalSavedContentsForProject(req.user.id, projectId)
      : await canonicalSavedContents(req.user.id);

    res.status(200).json({
      success: true,
      count: contents.length,
      data: contents
    });
  } catch (error) {
    console.error('Get saved contents error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get saved contents',
      error: error.message
    });
  }
};

// @desc    Delete saved content
// @route   DELETE /api/saved-content/:id
// @access  Private
const deleteSavedContent = async (req, res) => {
  try {
    const content = await SavedContent.findById(req.params.id);

    if (!content) {
      return res.status(404).json({
        success: false,
        message: 'Content not found'
      });
    }

    // Check ownership
    if (content.user.toString() !== req.user.id) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized'
      });
    }

    const projectId = String(req.query.projectId || '').trim();

    // Remove this section for the user. With a project the delete stays scoped
    // to that project plus the shared global copy; another project's saved work
    // is not touched. Without one, every copy is removed (legacy behaviour).
    await SavedContent.deleteMany({
      user: req.user.id,
      category: content.category,
      ...(projectId && mongoose.isValidObjectId(projectId)
        ? { project: { $in: [projectId, null] } }
        : {}),
    });

    // The editor sends its project so the mirrored chapter/page is cleared too;
    // otherwise the next autosave would recreate this section from the project.
    let clearedProject = false;
    if (projectId && mongoose.isValidObjectId(projectId)) {
      const project = await Project.findOne({ _id: projectId, user: req.user.id });
      if (project) {
        try {
          clearedProject = await clearProjectSection(project, content.category);
        } catch (clearError) {
          // The saved copies are already gone; report the partial result rather
          // than failing a delete that did remove the record.
          console.error('Clear project section error:', clearError);
        }
      }
    }

    res.status(200).json({
      success: true,
      message: 'Content deleted successfully',
      data: { category: content.category, clearedProject }
    });
  } catch (error) {
    console.error('Delete saved content error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete content',
      error: error.message
    });
  }
};

module.exports = {
  saveContent,
  getSavedContents,
  deleteSavedContent
};
