const SavedContent = require('../models/SavedContent');
const {
  isSavedCategory,
  canonicalSavedContents,
  canonicalSavedContentsForProject,
  upsertSavedContent
} = require('../services/savedContentSync');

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
    // which is what the Saved Content screen wants.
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

    // Remove every copy of this section for the user, across projects and the
    // global fallback, so an old copy cannot reappear on the next save.
    await SavedContent.deleteMany({ user: req.user.id, category: content.category });

    res.status(200).json({
      success: true,
      message: 'Content deleted successfully',
      data: { category: content.category }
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
