const { generateTopics, generateChapter, generatePreliminaryPage, chatReview, supplementGapTopics, buildChapterBrief, reviseImportedChapter } = require('../services/aiService');
const {
  resolveChapterIntent,
  selectChapter,
  continuationFor,
  alreadyDoneMessage,
  missingTopicMessage,
  applyChapterToProject,
  savedChapterNumbers,
  backfillStoredBriefs,
  chapterOneBrief,
  earlierChapterSummaries,
  formatChapter1SummaryForPrompt,
  isPlanningRequest,
  normalizeText,
  resolveEditChapter,
  excerptForEdit,
  applyChapterReplacements,
  parseRevisePayload,
  chapterMentionIntent,
  buildEditContextBlock,
  CHAPTER_TITLES,
  wordList
} = require('../services/chapterFlow');
const {
  prepareChapterOneAlignment,
  parseAlignmentReply,
  resolvedAlignmentForPrompt
} = require('../services/topicAlignment');
const { respondIfQuotaError } = require('../services/aiQuota');
const { buildProjectOutline, formatOutlineChatReply } = require('../services/outlineCache');
const {
  PRELIMINARY_PAGES,
  pageLabel,
  isPreliminaryKey,
  resolvePageKey,
  resolvePreliminaryIntent,
  savedPreliminaryKeys,
  preliminaryStatus,
  firstUnsavedPage,
  nextPreliminaryFor,
  buildDeterministicPage,
  buildPreliminaryPrompt,
  preliminaryNote,
  alreadySavedPreliminaryNote,
  allPreliminaryDoneMessage,
  applyPreliminaryPageToProject,
  storedPreliminaryContent,
  tidyPreliminaryContent,
  savedChapters,
  captionCount
} = require('../services/preliminaryFlow');
const { formatGeoContextForPrompt } = require('../utils/geoContext');
const {
  buildDatasetFromSurvey,
  buildAnalysisReport,
  formatAnalysisForPrompt
} = require('../services/analysisService');
const {
  syncSurveyFromChapterThree,
  questionnaireCard
} = require('./surveyController');
const Project = require('../models/Project');
const Survey = require('../models/Survey');
const SurveyResponse = require('../models/SurveyResponse');
const AiRequestLog = require('../models/AiRequestLog');
const {
  syncChapterSavedContent,
  syncPreliminarySavedContent
} = require('../services/savedContentSync');
const {
  recordTopicGeneratorEvent,
  topicsFromResponse
} = require('../services/topicGeneratorEvents');

// Generated work is mirrored into Saved content so the editor and the Saved
// Content screen always agree. A failure here never fails the AI response.
const syncChapterQuietly = async (project, chapterNumber, content) => {
  if (!project?._id || !project?.user) return null;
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

const syncPreliminaryQuietly = async (project) => {
  if (!project?._id || !project?.user) return null;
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

const resolveDepartment = (project, user, fallback = '') =>
  String(project?.department || user?.department || fallback || '').trim();

const loadSurveyResultsSummary = async (project) => {
  if (!project?._id) return '';
  try {
    const surveys = await Survey.find({ project: project._id, user: project.user })
      .sort({ createdAt: 1 });
    if (!surveys.length) return '';

    const blocks = [];
    for (const survey of surveys) {
      // eslint-disable-next-line no-await-in-loop
      const responses = await SurveyResponse.find({ survey: survey._id }).select('answers');
      if (!responses.length) continue;
      // The analysis report carries the descriptives, reliability, and the
      // hypothesis tests configured for this questionnaire, so Chapter 4 can
      // report real statistics instead of only percentages.
      const report = buildAnalysisReport(
        buildDatasetFromSurvey(survey, responses),
        { hypothesisTests: survey.hypothesisTests || [] }
      );
      blocks.push(formatAnalysisForPrompt(report));
    }
    return blocks.filter(Boolean).join('\n\n');
  } catch (error) {
    console.error('Failed to load survey results for chapter prompt:', error.message);
    return '';
  }
};

const persistAlignmentPrompt = async (project, lastUserMessage, responseText) => {
  if (!project || !lastUserMessage) return;
  const timestamp = new Date();
  try {
    project.chatHistory.push({
      role: 'user',
      content: lastUserMessage.content,
      chapterNumber: 1,
      timestamp
    });
    project.chatHistory.push({
      role: 'assistant',
      content: responseText,
      chapterNumber: 1,
      timestamp
    });
    await project.save();
  } catch (error) {
    console.error('Failed to save alignment prompt:', error);
  }
};

// @desc    Generate project topics
// @route   POST /api/ai/topics
// @access  Private
const generateProjectTopics = async (req, res) => {
  try {
    const { department, domain, keywords, count = 5 } = req.body;

    // Validation
    if (!department) {
      return res.status(400).json({
        success: false,
        message: 'Department is required'
      });
    }

    const topics = await generateTopics({
      department,
      domain: domain || 'General',
      keywords: Array.isArray(keywords) ? keywords : [],
      count: parseInt(count) || 5
    });

    await recordTopicGeneratorEvent({
      req,
      user: req.user,
      source: 'ai_generate',
      university: req.user?.university,
      faculty: req.user?.faculty,
      department,
      focus: [domain, ...(Array.isArray(keywords) ? keywords : [])].filter(Boolean).join(' '),
      topics
    });

    res.json({
      success: true,
      message: 'Topics generated successfully',
      data: topics
    });
  } catch (error) {
    console.error('Generate topics error:', error);
    if (respondIfQuotaError(res, error)) return;
    res.status(500).json({
      success: false,
      message: 'Failed to generate topics',
      error: error.message
    });
  }
};

// @desc    Generate project chapter
// @route   POST /api/ai/generate
// @access  Private
const generateProjectChapter = async (req, res) => {
  try {
    const { topic, chapterNumber, department, studySettingPreference, customStudySetting, projectId } = req.body;

    // Validation
    if (!topic || !chapterNumber || !department) {
      return res.status(400).json({
        success: false,
        message: 'Topic, chapter number, and department are required'
      });
    }

    const chapterNum = parseInt(chapterNumber, 10);
    const askedForRange = typeof chapterNumber === 'string' && /\d\s*(?:to|through|-)\s*\d/i.test(chapterNumber);
    if (!Number.isInteger(chapterNum) || chapterNum < 1 || chapterNum > 5 || askedForRange) {
      return res.status(400).json({
        success: false,
        message: askedForRange
          ? 'Only one chapter can be generated per request. Ask for the next chapter after this one is saved.'
          : 'Chapter number must be between 1 and 5'
      });
    }

    let savedProject = null;
    try {
      if (projectId) {
        savedProject = await Project.findOne({ _id: projectId, user: req.user.id });
      }
      if (!savedProject) {
        savedProject = await Project.findOne({ user: req.user.id, topic: String(topic).trim() }).sort({ updatedAt: -1 });
      }
    } catch (lookupError) {
      console.error('Chapter context lookup failed:', lookupError);
    }
    if (savedProject && backfillStoredBriefs(savedProject)) {
      try {
        await savedProject.save();
      } catch (saveError) {
        console.error('Failed to store Chapter 1 anchor before generation:', saveError);
      }
    }

    const profileDepartment = resolveDepartment(savedProject, req.user, department);
    let alignmentRule = '';
    const chapterOneMissing = !(savedProject?.chapters || []).some(
      (chapter) => Number(chapter?.chapterNumber) === 1 && String(chapter?.content || '').trim().length >= 40
    );

    if (chapterNum === 1 && chapterOneMissing) {
      const preferenceMessage = studySettingPreference === 'custom' && customStudySetting
        ? String(customStudySetting).trim()
        : studySettingPreference === 'follow_department'
          ? 'use department'
          : studySettingPreference === 'follow_topic'
            ? 'follow topic'
            : '';

      const alignment = prepareChapterOneAlignment({
        project: savedProject || { studySettingAlignment: undefined },
        topic,
        department: profileDepartment,
        userMessage: preferenceMessage
      });

      if (savedProject && alignment.assessment) {
        try {
          await savedProject.save();
        } catch (saveError) {
          console.error('Failed to save study setting alignment:', saveError);
        }
      }

      if (alignment.blocked) {
        return res.status(409).json({
          success: false,
          code: 'TOPIC_DEPARTMENT_MISMATCH',
          message: alignment.response,
          data: {
            needsConfirmation: true,
            alignmentActions: alignment.actions,
            department: profileDepartment,
            topic
          }
        });
      }

      alignmentRule = alignment.instruction || '';
    }

    const surveyResultsSummary = chapterNum === 4
      ? await loadSurveyResultsSummary(savedProject)
      : '';

    let chapterContent = await generateChapter({
      topic,
      chapterNumber: chapterNum,
      department: profileDepartment || department,
      domain: savedProject?.domain || req.body.domain || '',
      geoContext: savedProject?.geoContext || req.body.geoContext,
      chapter1Summary: savedProject?.chapter1Summary,
      surveyResultsSummary,
      chapters: savedProject?.chapters || [],
      alignmentRule
    });
    const brief = await buildChapterBrief(chapterContent, chapterNum);

    if (savedProject) {
      try {
        applyChapterToProject(savedProject, chapterNum, chapterContent, brief);
        await savedProject.save();
        await syncChapterQuietly(savedProject, chapterNum, chapterContent);
      } catch (saveError) {
        console.error('Failed to store generated chapter:', saveError);
      }
    }

    const anchor = chapterNum === 1 ? savedProject?.chapter1Summary : null;
    const numbered = (items) => (Array.isArray(items) ? items : [])
      .map((item, index) => `${index + 1}. ${item}`)
      .join('\n');

    let questionnaire = null;
    if (chapterNum === 3 && savedProject) {
      try {
        questionnaire = questionnaireCard(await syncSurveyFromChapterThree(savedProject));
      } catch (surveyError) {
        console.error('Failed to prepare Chapter 3 questionnaire:', surveyError.message);
      }
    }

    res.json({
      success: true,
      message: 'Chapter generated successfully',
      data: {
        chapterNumber: chapterNum,
        content: chapterContent,
        wordCount: chapterContent.split(' ').length,
        summary: brief.summary,
        objectives: anchor?.objectives?.length ? numbered(anchor.objectives) : (brief.objectives || ''),
        researchQuestions: anchor?.researchQuestions?.length ? numbered(anchor.researchQuestions) : (brief.researchQuestions || ''),
        hypotheses: anchor?.hypotheses?.length ? numbered(anchor.hypotheses) : '',
        chapter1Summary: anchor || undefined,
        questionnaire,
        saved: Boolean(savedProject)
      }
    });
  } catch (error) {
    console.error('Generate chapter error:', error);
    if (respondIfQuotaError(res, error)) return;
    res.status(500).json({
      success: false,
      message: 'Failed to generate chapter',
      error: error.message
    });
  }
};

/**
 * Render exactly one preliminary page.
 * Built pages (title, certification, declaration, contents, lists) are composed
 * from the student's own record; only dedication, acknowledgements, and the
 * abstract reach the model.
 */
const renderPreliminaryPage = async ({ key, project, user, overrides = {} }) => {
  const built = buildDeterministicPage({ key, project, user, overrides });
  if (built) return tidyPreliminaryContent(built);

  const prompt = buildPreliminaryPrompt({ key, project, user, overrides });
  const content = await generatePreliminaryPage(prompt);
  return tidyPreliminaryContent(content);
};

const preliminaryCaution = ({ key, project }) => {
  if (key === 'abstract') {
    if (savedChapters(project).length) return '';
    return 'Your chapters are not saved yet, so this abstract uses the topic and outline only. Regenerate it after Chapter 4 so the findings match your data.';
  }
  if (key === 'table-of-contents' && !savedChapters(project).length) {
    return 'Your chapters are not saved yet, so this table of contents lists only the chapter titles. Regenerate it after you save your chapters.';
  }
  if (key === 'list-of-tables' && !captionCount(project, 'Table')) {
    return 'No tables were found in your saved chapters yet. Add your tables in Chapter 4, then regenerate this page.';
  }
  if (key === 'list-of-figures' && !captionCount(project, 'Figure')) {
    return 'No figures were found in your saved chapters yet. Add your figures, then regenerate this page.';
  }
  return '';
};

const preliminaryPayload = ({ key, next, project }) => {
  const status = preliminaryStatus(project);
  return {
    preliminaryPage: key,
    preliminaryLabel: pageLabel(key),
    nextPreliminary: next.nextKey || null,
    nextPreliminaryLabel: next.nextLabel || null,
    continuationLabel: next.nextKey ? `Proceed to ${next.nextLabel}` : null,
    preliminaryCompleted: !next.nextKey,
    preliminaryProgress: {
      done: status.filter((page) => page.saved).length,
      total: status.length,
      pages: status
    }
  };
};

/**
 * One preliminary page per chat turn, in the Nigerian order, with the same
 * "Proceed to ..." continuation the chapters use.
 */
const runPreliminaryTurn = async ({ project, intent, lastUserMessage, user }) => {
  const timestamp = new Date();
  const userText = String(lastUserMessage?.content || '').trim();

  if (!project || !String(project.topic || '').trim()) {
    return {
      success: true,
      message: 'Preliminary pages need a project topic',
      data: {
        response: missingTopicMessage(),
        timestamp
      }
    };
  }

  const remember = async (responseText, pageKey, next) => {
    try {
      project.chatHistory.push({
        role: 'user',
        content: userText,
        chapterNumber: 0,
        timestamp,
        kind: 'preliminary'
      });
      const assistantEntry = {
        role: 'assistant',
        content: responseText,
        chapterNumber: 0,
        timestamp,
        kind: 'preliminary',
        preliminaryPage: pageKey || ''
      };
      if (next?.nextKey) {
        assistantEntry.nextPreliminary = next.nextKey;
        assistantEntry.continuationLabel = `Proceed to ${next.nextLabel}`;
      }
      project.chatHistory.push(assistantEntry);
      await project.save();
      // A generated preliminary page is saved content too.
      await syncPreliminaryQuietly(project);
    } catch (error) {
      console.error('Failed to save preliminary page step:', error);
    }
  };

  // A matriculation number typed in chat belongs on the title page.
  if (intent.mode === 'matric') {
    project.preliminarySettings = {
      ...(project.preliminarySettings || {}),
      matricNumber: intent.value
    };
    const content = await renderPreliminaryPage({ key: 'title-page', project, user });
    applyPreliminaryPageToProject(project, 'title-page', content);
    const next = nextPreliminaryFor('title-page', project);
    const lead = `Matriculation number ${intent.value} is now on your title page.`;
    const note = next.nextKey
      ? `${lead} Reply or click 'Proceed to ${next.nextLabel}' to continue.`
      : `${lead} That completes the preliminary pages.`;
    const responseText = `${content}\n\n${note}`;
    await remember(responseText, 'title-page', next);

    return {
      success: true,
      message: 'Title page updated',
      data: {
        response: responseText,
        timestamp,
        ...preliminaryPayload({ key: 'title-page', next, project })
      }
    };
  }

  const saved = savedPreliminaryKeys(project);
  let targetKey = '';
  let restarting = false;

  if (intent.mode === 'restart') {
    targetKey = PRELIMINARY_PAGES[0].key;
    restarting = true;
  } else if (intent.mode === 'start' || intent.mode === 'next') {
    targetKey = firstUnsavedPage(project);
  } else if (intent.mode === 'page' || intent.mode === 'regenerate') {
    targetKey = intent.page || firstUnsavedPage(project);
  } else if (intent.mode === 'proceed') {
    targetKey = intent.page || firstUnsavedPage(project);
  }

  if (!targetKey) {
    return {
      success: true,
      message: 'All preliminary pages are saved',
      data: {
        response: allPreliminaryDoneMessage(),
        timestamp,
        preliminaryCompleted: true,
        preliminaryProgress: {
          done: saved.size,
          total: PRELIMINARY_PAGES.length,
          pages: preliminaryStatus(project)
        }
      }
    };
  }

  // A stale "Proceed to ..." click must not spend a new turn on a saved page.
  if (intent.mode === 'proceed' && saved.has(targetKey)) {
    const content = storedPreliminaryContent(project, targetKey);
    if (content) {
      const next = nextPreliminaryFor(targetKey, project);
      const responseText = `${content}\n\n${alreadySavedPreliminaryNote({ key: targetKey, nextLabel: next.nextLabel })}`;
      await remember(responseText, targetKey, next);
      return {
        success: true,
        message: 'Preliminary page already saved',
        data: {
          response: responseText,
          timestamp,
          alreadySaved: true,
          ...preliminaryPayload({ key: targetKey, next, project })
        }
      };
    }
  }

  console.log(`Writing preliminary page: ${targetKey} (${intent.mode})`);
  // Render before clearing so a failed generation never wipes saved pages.
  const content = await renderPreliminaryPage({ key: targetKey, project, user });
  if (restarting && project.preliminaryPages?.length) {
    project.preliminaryPages = [];
  }
  applyPreliminaryPageToProject(project, targetKey, content);

  const next = nextPreliminaryFor(targetKey, project);
  const caution = [
    restarting ? 'Preliminary pages restarted from the title page.' : '',
    preliminaryCaution({ key: targetKey, project })
  ].filter(Boolean).join(' ');
  const note = preliminaryNote({
    key: targetKey,
    nextLabel: next.nextLabel,
    status: preliminaryStatus(project),
    caution
  });
  const responseText = `${content}\n\n${note}`;
  await remember(responseText, targetKey, next);

  return {
    success: true,
    message: 'Preliminary page generated successfully',
    data: {
      response: responseText,
      timestamp,
      ...preliminaryPayload({ key: targetKey, next, project })
    }
  };
};

// @desc    Generate one preliminary page (title, certification, abstract, ...)
// @route   POST /api/ai/preliminary
// @access  Private
const generateProjectPreliminaryPages = async (req, res) => {
  try {
    const {
      projectId,
      topic,
      page,
      restart = false,
      degree,
      matricNumber,
      supervisorName,
      submissionMonthYear,
      name
    } = req.body || {};
    const user = req.user;

    let project = null;
    try {
      if (projectId) {
        project = await Project.findOne({ _id: projectId, user: user.id });
      }
      if (!project && String(topic || '').trim()) {
        project = await Project.findOne({ user: user.id, topic: String(topic).trim() }).sort({ updatedAt: -1 });
      }
      if (!project) {
        project = await Project.findOne({ user: user.id }).sort({ updatedAt: -1 });
      }
    } catch (lookupError) {
      console.error('Preliminary page project lookup failed:', lookupError.message);
    }

    const requestedTopic = String(topic || project?.topic || project?.title || '').trim();
    if (!requestedTopic) {
      return res.status(400).json({
        success: false,
        message: 'Add your project topic under Current Project Topic before generating preliminary pages.'
      });
    }

    const pageValue = String(page || '').trim();
    const requestedKey = restart
      ? PRELIMINARY_PAGES[0].key
      : (isPreliminaryKey(pageValue) ? pageValue : resolvePageKey(pageValue))
        || firstUnsavedPage(project)
        || PRELIMINARY_PAGES[0].key;

    const overrides = {
      topic: requestedTopic,
      degree,
      matricNumber,
      supervisorName,
      monthYear: submissionMonthYear,
      name
    };

    const content = await renderPreliminaryPage({ key: requestedKey, project, user, overrides });

    if (project) {
      const settings = project.preliminarySettings || {};
      const nextSettings = {
        degree: String(degree || settings.degree || '').trim(),
        matricNumber: String(matricNumber || settings.matricNumber || '').trim(),
        supervisorName: String(supervisorName || settings.supervisorName || '').trim(),
        submissionMonthYear: String(submissionMonthYear || settings.submissionMonthYear || '').trim()
      };
      project.preliminarySettings = nextSettings;
      applyPreliminaryPageToProject(project, requestedKey, content);
      await project.save();
      await syncPreliminaryQuietly(project);
    }

    const next = nextPreliminaryFor(requestedKey, project);
    res.json({
      success: true,
      message: `${pageLabel(requestedKey)} generated successfully`,
      data: {
        pageKey: requestedKey,
        pageLabel: pageLabel(requestedKey),
        content,
        saved: Boolean(project),
        ...preliminaryPayload({ key: requestedKey, next, project })
      }
    });
  } catch (error) {
    console.error('Generate preliminary page error:', error);
    if (respondIfQuotaError(res, error)) return;
    res.status(500).json({
      success: false,
      message: 'Failed to generate preliminary page',
      error: error.message
    });
  }
};

// @desc    Generate high-level project outline (overview + chapters 1–5)
// @route   POST /api/ai/outline
// @access  Private
const generateProjectOutline = async (req, res) => {
  try {
    const { projectId, forceRefresh = false } = req.body;

    if (!projectId) {
      return res.status(400).json({
        success: false,
        message: 'Project ID is required'
      });
    }

    const project = await Project.findOne({ _id: projectId, user: req.user.id });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    const department = resolveDepartment(project, req.user, project.department);
    const result = await buildProjectOutline({
      topic: project.topic,
      department,
      forceRefresh: Boolean(forceRefresh),
      existingChapters: project.outline?.chapters || []
    });

    project.outline = result.outline;
    await project.save();

    res.json({
      success: true,
      message: result.cached ? 'Outline loaded from cache' : 'Outline generated successfully',
      data: result.outline,
      cached: result.cached
    });
  } catch (error) {
    console.error('Generate outline error:', error);
    if (respondIfQuotaError(res, error)) return;
    if (error.message === 'AI did not return valid outline JSON') {
      return res.status(500).json({
        success: false,
        message: error.message
      });
    }
    res.status(500).json({
      success: false,
      message: 'Failed to generate outline',
      error: error.message
    });
  }
};

const runSingleChapterTurn = async ({ project, intent, lastUserMessage, user }) => {
  const timestamp = new Date();

  if (intent?.type === 'unsupported') {
    return {
      success: true,
      message: 'Chapter step is limited to chapters 1 to 5',
      data: {
        response: 'I can write Chapters 1 to 5, and only one chapter per reply. Tell me which of those chapters you want next.',
        timestamp
      }
    };
  }

  if (!project || !String(project.topic || '').trim()) {
    return {
      success: true,
      message: 'Chapter step needs a project topic',
      data: {
        response: missingTopicMessage(),
        timestamp
      }
    };
  }

  const selection = selectChapter(intent, project);
  if (!selection?.chapterNumber) {
    return {
      success: true,
      message: 'Chapter already saved',
      data: {
        response: alreadyDoneMessage(intent),
        timestamp
      }
    };
  }

  const chapterNumber = selection.chapterNumber;
  const department = resolveDepartment(project, user, project.department);
  const chapterOneMissing = !savedChapterNumbers(project).has(1);
  let alignmentRule = '';

  if (chapterNumber === 1 && chapterOneMissing) {
    const alignment = prepareChapterOneAlignment({
      project,
      topic: project.topic,
      department,
      userMessage: lastUserMessage?.content || ''
    });

    if (alignment.blocked) {
      await persistAlignmentPrompt(project, lastUserMessage, alignment.response);
      return {
        success: true,
        message: 'Study setting confirmation required',
        data: {
          response: alignment.response,
          timestamp,
          alignmentPrompt: true,
          alignmentActions: alignment.actions
        }
      };
    }

    alignmentRule = alignment.instruction || '';
    if (alignment.resolvedFromReply) {
      try {
        await project.save();
      } catch (error) {
        console.error('Failed to save study setting preference:', error);
      }
    }
  } else if (chapterNumber === 1) {
    alignmentRule = resolvedAlignmentForPrompt(project, project.topic, department);
  }

  console.log(`Writing only Chapter ${chapterNumber} (${intent.type})`);
  if (backfillStoredBriefs(project)) {
    try {
      await project.save();
    } catch (error) {
      console.error('Failed to store Chapter 1 anchor before generation:', error);
    }
  }
  const surveyResultsSummary = chapterNumber === 4
    ? await loadSurveyResultsSummary(project)
    : '';
  let chapterContent = await generateChapter({
    topic: project.topic,
    chapterNumber,
    department,
    domain: project.domain || '',
    geoContext: project.geoContext,
    chapter1Summary: project.chapter1Summary,
    surveyResultsSummary,
    chapters: project.chapters || [],
    alignmentRule
  });
  const brief = await buildChapterBrief(chapterContent, chapterNumber);

  applyChapterToProject(project, chapterNumber, chapterContent, brief);
  try {
    await project.save();
    await syncChapterQuietly(project, chapterNumber, chapterContent);
  } catch (error) {
    console.error('Failed to store generated chapter:', error);
  }

  const follow = continuationFor(chapterNumber, savedChapterNumbers(project));
  const responseText = `${String(chapterContent || '').trim()}\n\n${follow.note}`;

  try {
    project.chatHistory.push({
      role: 'user',
      content: lastUserMessage.content,
      chapterNumber,
      timestamp
    });

    const assistantEntry = {
      role: 'assistant',
      content: responseText,
      chapterNumber,
      timestamp
    };
    if (follow.nextChapter) {
      assistantEntry.nextChapter = follow.nextChapter;
      assistantEntry.continuationLabel = follow.continuationLabel;
    }
    project.chatHistory.push(assistantEntry);
    await project.save();
  } catch (error) {
    console.error('Failed to save chapter step:', error);
  }

  let questionnaire = null;
  if (chapterNumber === 3) {
    try {
      questionnaire = questionnaireCard(await syncSurveyFromChapterThree(project));
    } catch (error) {
      console.error('Failed to copy Chapter 3 questionnaire:', error.message);
    }
  }

  return {
    success: true,
    message: 'Chapter generated successfully via chat',
    data: {
      response: responseText,
      timestamp,
      chapterNumber,
      nextChapter: follow.nextChapter,
      continuationLabel: follow.continuationLabel,
      questionnaire
    }
  };
};

// @desc    AI chat for review/edit assistance
// @route   POST /api/ai/chat
// @access  Private
const aiChatReview = async (req, res) => {
  try {
    const { messages, projectId, chapterNumber } = req.body;

    // Validation
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({
        success: false,
        message: 'Messages array is required'
      });
    }

    let fullContext = '';
    let project = null;

    // Chapter drafts stay in the database. The model receives the topic, Chapter 1 brief, and short summaries.
    try {
      const userDetails = `User Profile:\nName: "${req.user.name || 'Student'}"\nUniversity: "${req.user.university || 'Not specified'}"\nFaculty: "${req.user.faculty || 'Not specified'}"\nDepartment: "${req.user.department || 'Not specified'}"`;
      fullContext = userDetails;

      if (projectId) {
        project = await Project.findOne({ _id: projectId, user: req.user.id });
      } else {
        project = await Project.findOne({ user: req.user.id }).sort({ updatedAt: -1 });
      }
      
      if (project) {
        if (backfillStoredBriefs(project)) {
          project.save().catch((saveError) => console.error('Failed to store chapter summaries:', saveError));
        }
        const brief = chapterOneBrief(project.chapters);
        const summaries = earlierChapterSummaries(project.chapters, 6);
        const geoBlock = formatGeoContextForPrompt(project.geoContext);
        const chapter1Blueprint = formatChapter1SummaryForPrompt(project.chapter1Summary);
        const projectInfo = [
          [
            `User's Current Project:\nTopic: "${project.topic}"\nDepartment: "${project.department}"`,
            project.domain ? `Domain: "${project.domain}"` : ''
          ].filter(Boolean).join('\n'),
          geoBlock,
          chapter1Blueprint,
          !chapter1Blueprint && brief.objectives ? `Chapter 1 objectives:\n${brief.objectives}` : '',
          !chapter1Blueprint && brief.researchQuestions ? `Chapter 1 research questions:\n${brief.researchQuestions}` : '',
          summaries.length ? `Completed chapter summaries:\n${summaries.join('\n')}` : ''
        ].filter(Boolean).join('\n\n');
        fullContext = `${projectInfo}\n\n${fullContext}`;
      }
    } catch (dbError) {
      console.error('Error fetching project for chat context:', dbError);
      // Continue without project context if DB fails
    }

    const lastUserMessage = [...messages].reverse().find((message) => message.role === 'user');
    const awaitingAlignment = project?.studySettingAlignment?.status === 'awaiting';
    const alignmentReply = Boolean(
      awaitingAlignment && lastUserMessage && parseAlignmentReply(lastUserMessage.content)
    );

    // Preliminary pages are written one page per turn, title first, then each
    // "Proceed to ..." reply. Check before chapter and outline intents.
    const preliminaryIntent = lastUserMessage && !alignmentReply
      ? resolvePreliminaryIntent(lastUserMessage.content)
      : null;
    if (preliminaryIntent) {
      const preliminaryTurn = await runPreliminaryTurn({
        project,
        intent: preliminaryIntent,
        lastUserMessage,
        user: req.user
      });
      return res.json(preliminaryTurn);
    }

    let intent = lastUserMessage ? resolveChapterIntent(lastUserMessage.content, messages) : null;

    // After a mismatch prompt, "follow topic" / "use department" / a custom site
    // is not a chapter command, but it should unlock Chapter 1 without a new AI ask.
    if (!intent && alignmentReply) {
      intent = { type: 'single', chapter: 1 };
    }

    if (intent) {
      const chapterTurn = await runSingleChapterTurn({
        project,
        intent,
        lastUserMessage,
        user: req.user
      });
      return res.json(chapterTurn);
    }

    // Outline / plan asks: reuse the shared topic+department cache (0 tokens on hit).
    if (
      lastUserMessage
      && project
      && String(project.topic || '').trim()
      && isPlanningRequest(normalizeText(lastUserMessage.content))
    ) {
      const department = resolveDepartment(project, req.user, project.department);
      const result = await buildProjectOutline({
        topic: project.topic,
        department,
        forceRefresh: false,
        existingChapters: project.outline?.chapters || []
      });
      project.outline = result.outline;
      const response = formatOutlineChatReply(result.outline);
      const timestamp = new Date();

      try {
        project.chatHistory.push({
          role: 'user',
          content: lastUserMessage.content,
          chapterNumber: Number.isInteger(chapterNumber) ? chapterNumber : 0,
          timestamp
        });
        project.chatHistory.push({
          role: 'assistant',
          content: response,
          chapterNumber: Number.isInteger(chapterNumber) ? chapterNumber : 0,
          timestamp
        });
        await project.save();
      } catch (persistError) {
        console.error('Failed to persist outline chat reply:', persistError);
      }

      return res.json({
        success: true,
        message: result.cached ? 'Outline served from cache' : 'Outline generated via chat',
        data: {
          response,
          timestamp,
          cached: result.cached
        }
      });
    }

    const response = await chatReview(messages, fullContext);

    const timestamp = new Date();

    // If a projectId is provided and project was found, persist this interaction
    // We only persist to project.chatHistory if the user was explicitly in that project context (projectId provided)
    if (projectId && project) {
      try {
        // Use the last user message in the array as the one that triggered this response
        const lastUserMessage = [...messages].reverse().find((m) => m.role === 'user');

        if (lastUserMessage) {
          project.chatHistory.push({
            role: 'user',
            content: lastUserMessage.content,
            chapterNumber: Number.isInteger(chapterNumber) ? chapterNumber : 0,
            timestamp
          });

          project.chatHistory.push({
            role: 'assistant',
            content: response,
            chapterNumber: Number.isInteger(chapterNumber) ? chapterNumber : 0,
            timestamp
          });

          await project.save();
        }
      } catch (persistError) {
        console.error('Failed to persist chat history to project:', persistError);
        // Do not fail the chat response just because persistence failed
      }
    }

    res.json({
      success: true,
      message: 'AI response generated',
      data: {
        response,
        timestamp
      }
    });
  } catch (error) {
    console.error('AI chat error:', error);
    if (respondIfQuotaError(res, error)) return;
    res.status(500).json({
      success: false,
      message: 'Failed to get AI response',
      error: error.message
    });
  }
};

// @desc    AI chat for topic generation
// @route   POST /api/ai/chat/topic-generation
// @access  Private
const aiChatTopicGeneration = async (req, res) => {
  try {
    const { messages } = req.body;

    // Validation
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({
        success: false,
        message: 'Messages array is required'
      });
    }

    // Get user information for context
    const user = req.user;
    const areas = Array.isArray(req.body.areas)
      ? req.body.areas.map((area) => clip(area, 80)).filter(Boolean).slice(0, 6)
      : [];
    const institutions = Array.isArray(req.body.institutions)
      ? req.body.institutions.map((place) => clip(place, 120)).filter(Boolean).slice(0, 4)
      : [];
    const localTopics = Array.isArray(req.body.localTopics)
      ? req.body.localTopics.map((title) => clip(title, 220)).filter((title) => title.length > 12).slice(0, 8)
      : [];
    const userContext = {
      name: user.name || 'Student',
      university: user.university || 'Not specified',
      faculty: user.faculty || 'Not specified',
      department: user.department || 'Not specified',
      state: clip(req.body.state, 80) || '',
      hostCity: clip(req.body.hostCity, 80) || '',
      areas,
      institutions,
      localTopics
    };

    // Use specialized topic generation chat service
    const { chatTopicGeneration } = require('../services/aiService');
    const response = await chatTopicGeneration(messages, userContext);

    const lastUserMessage = [...messages].reverse().find((message) => message.role === 'user');
    await recordTopicGeneratorEvent({
      req,
      user,
      source: 'ai_chat',
      university: user.university,
      faculty: user.faculty,
      department: user.department,
      focus: lastUserMessage?.content,
      topics: topicsFromResponse(response)
    });

    const timestamp = new Date();

    res.json({
      success: true,
      message: 'AI response generated',
      data: {
        response,
        timestamp
      }
    });
  } catch (error) {
    console.error('AI topic generation chat error:', error);
    if (respondIfQuotaError(res, error)) return;
    res.status(500).json({
      success: false,
      message: 'Failed to get AI response',
      error: error.message
    });
  }
};

const gapHits = new Map();
const bankHits = new Map();

const clientIp = (req) => {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim();
  }
  return req.ip || 'unknown';
};

const allowGapCall = (ip) => {
  const now = Date.now();
  const recent = (gapHits.get(ip) || []).filter((time) => now - time < 60 * 60 * 1000);
  if (recent.length >= 6) {
    gapHits.set(ip, recent);
    return false;
  }
  recent.push(now);
  if (gapHits.size > 5000) gapHits.clear();
  gapHits.set(ip, recent);
  return true;
};

const allowBankHit = (actor) => {
  const now = Date.now();
  const recent = (bankHits.get(actor) || []).filter((time) => now - time < 60 * 60 * 1000);
  if (recent.length >= 120) {
    bankHits.set(actor, recent);
    return false;
  }
  recent.push(now);
  if (bankHits.size > 8000) bankHits.clear();
  bankHits.set(actor, recent);
  return true;
};

const clip = (value, max) => String(value || '').trim().slice(0, max);

// @desc    Record a local topic-bank serve (0 AI tokens)
// @route   POST /api/ai/topics/bank
// @access  Public (optional auth), rate limited
const logTopicBankServe = async (req, res) => {
  try {
    const userId = req.user?.id || req.user?._id || null;
    const actor = userId ? `user:${userId}` : `ip:${clientIp(req)}`;
    if (!allowBankHit(actor)) {
      return res.status(429).json({
        success: false,
        message: 'Topic bank telemetry is rate limited for this client'
      });
    }

    const topicCount = Math.max(0, Math.min(40, Number(req.body?.topicCount) || 0));
    await AiRequestLog.create({
      ...(userId ? { user: userId } : {}),
      provider_used: 'bank',
      input_tokens: 0,
      output_tokens: topicCount,
      cached_tokens: 0,
      status: 'success',
      taskType: 'TOPIC_BANK'
    });

    // Keep the "which topics, which department" view separate from token logs.
    await recordTopicGeneratorEvent({
      req,
      user: req.user,
      source: 'bank',
      university: clip(req.body?.university, 180),
      faculty: clip(req.body?.faculty, 160),
      department: clip(req.body?.department, 140),
      focus: clip(req.body?.focus, 240),
      topics: req.body?.topics,
      usedAiGap: Boolean(req.body?.usedAiGap)
    });

    res.json({ success: true });
  } catch (error) {
    console.error('Topic bank log error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to record topic bank usage'
    });
  }
};

// @desc    Fill a few topics the local bank does not cover
// @route   POST /api/ai/topics/gap
// @access  Public, rate limited
const supplementProjectTopics = async (req, res) => {
  try {
    const department = clip(req.body.department, 140);
    const focus = clip(req.body.focus, 240);
    if (department.length < 2 || focus.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'A department and a specific interest are required'
      });
    }
    if (!allowGapCall(clientIp(req))) {
      return res.status(429).json({
        success: false,
        message: 'Gemini is paused for this network so the quota is not used up'
      });
    }

    const areas = Array.isArray(req.body.areas)
      ? req.body.areas.map((area) => clip(area, 80)).filter(Boolean).slice(0, 6)
      : [];
    const institutions = Array.isArray(req.body.institutions)
      ? req.body.institutions.map((place) => clip(place, 120)).filter(Boolean).slice(0, 4)
      : [];
    const localTopics = Array.isArray(req.body.localTopics)
      ? req.body.localTopics.map((title) => clip(title, 220)).filter((title) => title.length > 12).slice(0, 8)
      : [];
    const topics = await supplementGapTopics({
      department,
      faculty: clip(req.body.faculty, 160),
      university: clip(req.body.university, 180),
      focus,
      state: clip(req.body.state, 80),
      areas,
      institutions,
      localTopics
    });

    await recordTopicGeneratorEvent({
      req,
      user: req.user,
      source: 'gap',
      university: clip(req.body.university, 180),
      faculty: clip(req.body.faculty, 160),
      department,
      focus,
      topics,
      usedAiGap: true
    });

    res.json({
      success: true,
      data: topics
    });
  } catch (error) {
    console.error('Gap topic error:', error);
    if (respondIfQuotaError(res, error)) return;
    res.status(500).json({
      success: false,
      message: 'Gemini could not add topics'
    });
  }
};

const asksToShrink = (text) => /\b(shorten|condense|cut|reduce|remove|delete|trim|brief)\b/.test(normalizeText(text));

const chapterRecord = (project, chapterNumber) =>
  (project?.chapters || []).find((chapter) => Number(chapter?.chapterNumber) === chapterNumber);

// @desc    Edit one chapter the student already added
// @route   POST /api/ai/revise
// @access  Private
const aiReviseChapter = async (req, res) => {
  try {
    const message = String(req.body.message || '').replace(/\s+/g, ' ').trim();
    const projectId = req.body.projectId;
    const hintedChapter = Number(req.body.chapterNumber);

    if (!message) {
      return res.status(400).json({
        success: false,
        message: 'Tell me what to edit.'
      });
    }

    if (!projectId) {
      return res.status(400).json({
        success: false,
        message: 'Save a chapter before asking for an edit.'
      });
    }

    const project = await Project.findOne({ _id: projectId, user: req.user.id });
    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    // The Edit project page gives every chapter its own URL and pins the request
    // to the chapter open on that page, so an edit can never land on another
    // chapter by accident.
    const strictChapter = Boolean(req.body.strictChapter);
    const hinted = Number(hintedChapter);
    const pinnedChapter = Number.isInteger(hinted) && hinted >= 1 && hinted <= 5 ? hinted : null;
    const chapterNumber = strictChapter && pinnedChapter
      ? pinnedChapter
      : resolveEditChapter(message, hintedChapter);
    const timestamp = new Date();

    if (strictChapter && pinnedChapter) {
      // Naming another chapter is not the same as asking to change it. Only a
      // message that points AT that chapter (or leaves it genuinely unclear)
      // is stopped; "use my chapter 1 objectives" is evidence, not a target.
      const intent = chapterMentionIntent(message, pinnedChapter);
      const otherTarget = intent.target && intent.target !== pinnedChapter ? intent.target : null;
      if (otherTarget) {
        const response = `This page edits only Chapter ${pinnedChapter}. Open Chapter ${otherTarget} to change that one. Chapter ${pinnedChapter} was left untouched.`;
        return res.json({
          success: true,
          message: 'Different chapter requested',
          data: { response, timestamp, updated: false, chapterNumber: otherTarget }
        });
      }
    }

    if (!chapterNumber) {
      const response = 'Tell me which chapter to edit. For example: In Chapter 2, tighten the empirical review. You can also open a chapter on the left and I will edit that one.';
      return res.json({
        success: true,
        message: 'Chapter not specified',
        data: { response, timestamp, updated: false }
      });
    }

    const chapter = chapterRecord(project, chapterNumber);
    const stored = String(chapter?.content || '').trim();
    if (stored.length < 40) {
      const response = `Add Chapter ${chapterNumber} first, then tell me what to change. Paste the text or upload a .txt or Word file.`;
      return res.json({
        success: true,
        message: 'Chapter not added',
        data: { response, timestamp, updated: false, chapterNumber }
      });
    }

    // Every edit sees the rest of the project: the Chapter 1 anchor plus a clean
    // summary of each saved chapter. This is what lets "make this answer all my
    // objectives" or "keep this consistent with Chapter 2" actually work, instead
    // of sending a 700-character slice of raw text that cut sentences in half.
    if (backfillStoredBriefs(project)) {
      try {
        await project.save();
      } catch (briefError) {
        console.error('Failed to store chapter briefs before edit:', briefError.message);
      }
    }
    // Chapter 4 is the one chapter that must report real questionnaire figures,
    // so load them for the edit too. Without this, a Chapter 4 edit could only
    // invent its means.
    const surveyResultsSummary = chapterNumber === 4
      ? await loadSurveyResultsSummary(project)
      : '';
    const contextNote = buildEditContextBlock(project, chapterNumber, { surveyResultsSummary });
    const referenced = chapterMentionIntent(message, chapterNumber).referenced;

    const excerpt = excerptForEdit(stored, message);
    let payload;
    try {
      const raw = await reviseImportedChapter({
        topic: project.topic,
        department: resolveDepartment(project, req.user, project.department),
        chapterNumber,
        title: chapter.title || `Chapter ${chapterNumber}: ${CHAPTER_TITLES[chapterNumber] || ''}`,
        content: excerpt.text,
        instruction: message,
        contextNote,
        referenced,
        trimmed: excerpt.trimmed
      });
      payload = parseRevisePayload(raw);
    } catch (error) {
      if (error?.name === 'AiQuotaError') throw error;
      console.error('Chapter revise failed:', error.message);
      const response = 'I could not apply that edit. Name the heading or paste the sentence you want changed.';
      return res.json({
        success: true,
        message: 'Chapter edit was not applied',
        data: { response, timestamp, updated: false, chapterNumber }
      });
    }

    const removable = asksToShrink(message);
    const replacements = payload.replacements.filter((item) => removable || String(item.replace || '').trim());
    const result = applyChapterReplacements(stored, replacements);
    const originalWords = wordList(stored).length;
    const nextWords = wordList(result.content).length;
    const tooSmall = !removable && originalWords > 80 && nextWords < Math.floor(originalWords * 0.7);

    if (!result.applied || tooSmall || result.content.trim().length < 40) {
      const response = excerpt.trimmed
        ? `I did not change Chapter ${chapterNumber}. That chapter is long, so name the heading or paste the sentence you want changed.`
        : `I did not change Chapter ${chapterNumber}. Name the heading or the sentence you want changed, and I will edit only that part.`;
      project.chatHistory.push({
        role: 'user',
        content: message.slice(0, 4000),
        chapterNumber,
        kind: 'revision',
        timestamp
      });
      project.chatHistory.push({
        role: 'assistant',
        content: response,
        chapterNumber,
        kind: 'revision',
        timestamp
      });
      await project.save();
      return res.json({
        success: true,
        message: 'Chapter edit was not applied',
        data: { response, timestamp, updated: false, chapterNumber }
      });
    }

    applyChapterToProject(project, chapterNumber, result.content, {});
    const saved = chapterRecord(project, chapterNumber);
    let responseText = payload.note || `Updated Chapter ${chapterNumber}. I changed only the part you asked about.`;
    if (result.missed.length) {
      responseText += ` ${result.missed.length === 1 ? 'One passage did not match' : `${result.missed.length} passages did not match`}, so that part stays as you wrote it.`;
    }
    responseText += ` Chapter ${chapterNumber} now has ${saved?.wordCount || nextWords} words.`;

    project.chatHistory.push({
      role: 'user',
      content: message.slice(0, 4000),
      chapterNumber,
      kind: 'revision',
      timestamp
    });
    project.chatHistory.push({
      role: 'assistant',
      content: responseText,
      chapterNumber,
      kind: 'revision',
      timestamp
    });
    await project.save();
    await syncChapterQuietly(project, chapterNumber, result.content);

    let questionnaire = null;
    if (chapterNumber === 3) {
      try {
        questionnaire = questionnaireCard(await syncSurveyFromChapterThree(project));
      } catch (error) {
        console.error('Failed to refresh Chapter 3 questionnaire after edit:', error.message);
      }
    }

    res.json({
      success: true,
      message: 'Chapter updated',
      data: {
        response: responseText,
        timestamp,
        updated: true,
        chapterNumber,
        totalWordCount: project.totalWordCount,
        chapter1Summary: chapterNumber === 1 ? project.chapter1Summary : undefined,
        chapter: {
          chapterNumber,
          title: saved.title,
          content: saved.content,
          wordCount: saved.wordCount,
          summary: saved.summary
        }
      },
      questionnaire
    });
  } catch (error) {
    console.error('AI revise error:', error);
    if (respondIfQuotaError(res, error)) return;
    res.status(500).json({
      success: false,
      message: 'Failed to edit the chapter',
      error: error.message
    });
  }
};

// @desc    Get available AI models
// @route   GET /api/ai/models
// @access  Private
const getAIModels = async (req, res) => {
  try {
    // Return available Gemini models
    const models = [
      { id: 'gemini-flash-lite-latest', name: 'Gemini Flash Lite', description: 'Google Gemini Flash Lite - Fast and currently available' },
      { id: 'gemini-pro-latest', name: 'Gemini Pro Latest', description: 'Google Gemini Pro - Most capable model' },
      { id: 'gemini-2.5-flash', name: 'Gemini 2.5 Flash', description: 'Google Gemini 2.5 Flash - Advanced model' }
    ];

    res.json({
      success: true,
      data: models
    });
  } catch (error) {
    console.error('Get AI models error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get AI models',
      error: error.message
    });
  }
};

// TODO: Add streaming responses for real-time chat
// TODO: Add conversation history management
// TODO: Add AI model switching functionality
// TODO: Add usage tracking and limits
// TODO: Add content moderation

module.exports = {
  generateProjectTopics,
  generateProjectChapter,
  generateProjectPreliminaryPages,
  generateProjectOutline,
  aiChatReview,
  aiReviseChapter,
  aiChatTopicGeneration,
  logTopicBankServe,
  supplementProjectTopics,
  getAIModels,
  // Exported for the preliminary-pages checks.
  runPreliminaryTurn
};
