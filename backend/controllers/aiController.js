const { generateTopics, generateChapter, generatePreliminaryPages, chatReview, generateWithFallback, supplementGapTopics, buildChapterBrief } = require('../services/aiService');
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
  earlierChapterSummaries
} = require('../services/chapterFlow');
const Project = require('../models/Project');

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

    res.json({
      success: true,
      message: 'Topics generated successfully',
      data: topics
    });
  } catch (error) {
    console.error('Generate topics error:', error);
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
    const { topic, chapterNumber, department } = req.body;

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
      savedProject = await Project.findOne({ user: req.user.id, topic: String(topic).trim() }).sort({ updatedAt: -1 });
    } catch (lookupError) {
      console.error('Chapter context lookup failed:', lookupError);
    }
    if (savedProject) backfillStoredBriefs(savedProject);

    const chapterContent = await generateChapter({
      topic,
      chapterNumber: chapterNum,
      department,
      chapters: savedProject?.chapters || []
    });
    const brief = await buildChapterBrief(chapterContent, chapterNum);

    res.json({
      success: true,
      message: 'Chapter generated successfully',
      data: {
        chapterNumber: chapterNum,
        content: chapterContent,
        wordCount: chapterContent.split(' ').length,
        summary: brief.summary,
        objectives: brief.objectives || '',
        researchQuestions: brief.researchQuestions || ''
      }
    });
  } catch (error) {
    console.error('Generate chapter error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate chapter',
      error: error.message
    });
  }
};

// @desc    Generate preliminary pages
// @route   POST /api/ai/preliminary
// @access  Private
const generateProjectPreliminaryPages = async (req, res) => {
  try {
    const { topic } = req.body;
    const user = req.user;

    // Validation
    if (!topic) {
      return res.status(400).json({
        success: false,
        message: 'Project topic is required'
      });
    }

    const content = await generatePreliminaryPages({
      topic,
      name: user.name,
      department: user.department,
      faculty: user.faculty,
      university: user.university,
      degree: 'Bachelor of Science' // TODO: Add degree to user profile or request body
    });

    res.json({
      success: true,
      message: 'Preliminary pages generated successfully',
      data: {
        content
      }
    });
  } catch (error) {
    console.error('Generate preliminary pages error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate preliminary pages',
      error: error.message
    });
  }
};

// @desc    Generate high-level project outline (overview + chapters 1–5)
// @route   POST /api/ai/outline
// @access  Private
const generateProjectOutline = async (req, res) => {
  try {
    const { projectId } = req.body;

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

    const prompt = `
You are FinalYearNG AI, helping a Nigerian university student plan their full final year project.

Given this project information:
- Topic: "${project.topic}"
- Department: "${project.department}"

Create a clear plan of how the project will go from Chapter 1 to Chapter 5.

Return STRICT JSON with this exact shape (no extra text):
{
  "overview": "High-level description of the full project.",
  "chapters": [
    {
      "chapterNumber": 1,
      "title": "Chapter 1: ...",
      "summary": "2-5 paragraphs describing what goes into this chapter."
    },
    {
      "chapterNumber": 2,
      "title": "Chapter 2: ...",
      "summary": "..."
    },
    {
      "chapterNumber": 3,
      "title": "Chapter 3: ...",
      "summary": "..."
    },
    {
      "chapterNumber": 4,
      "title": "Chapter 4: ...",
      "summary": "..."
    },
    {
      "chapterNumber": 5,
      "title": "Chapter 5: ...",
      "summary": "..."
    }
  ]
}
`;

    const raw = await generateWithFallback(undefined, [{ role: 'user', content: prompt }], 'chapter');

    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch (err) {
      console.error('Failed to parse outline JSON:', err);
      return res.status(500).json({
        success: false,
        message: 'AI did not return valid outline JSON'
      });
    }

    const outline = {
      generatedAt: new Date(),
      overview: parsed.overview || '',
      chapters: Array.isArray(parsed.chapters)
        ? parsed.chapters.map((c) => ({
            chapterNumber: c.chapterNumber,
            title: c.title,
            summary: c.summary,
            status: 'not-started'
          }))
        : []
    };

    project.outline = outline;
    await project.save();

    res.json({
      success: true,
      message: 'Outline generated successfully',
      data: outline
    });
  } catch (error) {
    console.error('Generate outline error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate outline',
      error: error.message
    });
  }
};

const runSingleChapterTurn = async ({ project, intent, lastUserMessage }) => {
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
  console.log(`Writing only Chapter ${chapterNumber} (${intent.type})`);
  backfillStoredBriefs(project);
  const chapterContent = await generateChapter({
    topic: project.topic,
    chapterNumber,
    department: project.department || '',
    chapters: project.chapters || []
  });
  const brief = await buildChapterBrief(chapterContent, chapterNumber);

  applyChapterToProject(project, chapterNumber, chapterContent, brief);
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

  return {
    success: true,
    message: 'Chapter generated successfully via chat',
    data: {
      response: responseText,
      timestamp,
      chapterNumber,
      nextChapter: follow.nextChapter,
      continuationLabel: follow.continuationLabel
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
        const projectInfo = [
          `User's Current Project:\nTopic: "${project.topic}"\nDepartment: "${project.department}"`,
          brief.objectives ? `Chapter 1 objectives:\n${brief.objectives}` : '',
          brief.researchQuestions ? `Chapter 1 research questions:\n${brief.researchQuestions}` : '',
          summaries.length ? `Completed chapter summaries:\n${summaries.join('\n')}` : ''
        ].filter(Boolean).join('\n\n');
        fullContext = `${projectInfo}\n\n${fullContext}`;
      }
    } catch (dbError) {
      console.error('Error fetching project for chat context:', dbError);
      // Continue without project context if DB fails
    }

    const lastUserMessage = [...messages].reverse().find((message) => message.role === 'user');
    const intent = lastUserMessage ? resolveChapterIntent(lastUserMessage.content, messages) : null;
    if (intent) {
      const chapterTurn = await runSingleChapterTurn({ project, intent, lastUserMessage });
      return res.json(chapterTurn);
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
    const userContext = {
      name: user.name || 'Student',
      university: user.university || 'Not specified',
      faculty: user.faculty || 'Not specified',
      department: user.department || 'Not specified'
    };

    // Use specialized topic generation chat service
    const { chatTopicGeneration } = require('../services/aiService');
    const response = await chatTopicGeneration(messages, userContext);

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
    res.status(500).json({
      success: false,
      message: 'Failed to get AI response',
      error: error.message
    });
  }
};

const gapHits = new Map();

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

const clip = (value, max) => String(value || '').trim().slice(0, max);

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
    const topics = await supplementGapTopics({
      department,
      faculty: clip(req.body.faculty, 160),
      university: clip(req.body.university, 180),
      focus,
      state: clip(req.body.state, 80),
      areas
    });

    res.json({
      success: true,
      data: topics
    });
  } catch (error) {
    console.error('Gap topic error:', error);
    res.status(500).json({
      success: false,
      message: 'Gemini could not add topics'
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
  aiChatTopicGeneration,
  supplementProjectTopics,
  getAIModels
};
