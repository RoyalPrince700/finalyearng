/**
 * Local Topic vs Department alignment check.
 * Runs before Chapter 1 with no AI call, so a mismatch does not burn tokens
 * on a draft that invents the wrong study setting.
 */

const normalize = (value) => String(value || '')
  .toLowerCase()
  .replace(/[–—]/g, '-')
  .replace(/\s+/g, ' ')
  .trim();

const STUDY_SETTINGS = [
  {
    id: 'phc',
    label: 'Primary Health Centre',
    pattern: /\bprimary\s+health\s+(?:care\s+)?cent(?:re|er)s?\b|\bphc\b/i,
    departmentOk: /community|epidemiolog|family\s+medicine|public\s+health|nursing|health\s+education|community\s+health|primary\s+health|community\s+medicine|maternal|child\s+health/i
  },
  {
    id: 'dental',
    label: 'dental / oral health facility',
    pattern: /\bdental\s+(?:clinic|hospital|school|centre|center)\b|\boral\s+health\s+cent(?:re|er)\b/i,
    departmentOk: /dentistry|oral\s+medicine|dental|oral\s+health|periodont|orthodont|restorative\s+dentistry|preventive\s+dentistry/i
  },
  {
    id: 'teaching_hospital',
    label: 'teaching hospital',
    pattern: /\bteaching\s+hospital\b|\btertiary\s+(?:health\s+)?(?:institution|hospital|facility)\b|\buniversity\s+teaching\s+hospital\b/i,
    departmentOk: /medicine|surgery|nursing|paediat|obstetric|gynaec|anesthes|anaesthes|radiolog|patholog|pharmacolog|physiotherapy|haematolog|ophthalm|otorhin|behavioural|psychiatr|family\s+medicine|dentistry|oral/i
  },
  {
    id: 'secondary_school',
    label: 'secondary school',
    pattern: /\b(?:senior\s+)?secondary\s+schools?\b|\bsss\b/i,
    departmentOk: /education|curriculum|guidance|counsellor|counselor|educational|arts\s+education|science\s+education|mathematics\s+education|english|library/i
  },
  {
    id: 'bank',
    label: 'bank / financial institution',
    pattern: /\b(?:commercial\s+)?banks?\b|\bmicrofinance\b/i,
    departmentOk: /account|bank|financ|econom|business\s+admin|insurance|actuar/i
  },
  {
    id: 'court',
    label: 'court / legal setting',
    pattern: /\b(?:high\s+)?court\b|\bmagistrat|\blaw\s+firm\b/i,
    departmentOk: /law|legal|jurisprudence|criminol/i
  },
  {
    id: 'farm',
    label: 'farm / agricultural setting',
    pattern: /\bfarms?\b|\bfarmers?\b|\bagricultural\s+(?:extension|cooperative)/i,
    departmentOk: /agricultur|animal\s+science|crop|soil|fisher|forestry|agric/i
  }
];

const DEPARTMENT_DOMAINS = [
  {
    id: 'dentistry',
    department: /dentistry|oral\s+medicine|dental|oral\s+health|periodont|orthodont|restorative\s+dentistry|preventive\s+dentistry/i,
    label: 'Dentistry / Oral Medicine',
    topicSignals: /\b(dental|dentistry|oral\s+health|oral\s+medicine|tooth|teeth|periodont|orthodont|caries|gingiv|teething|odont|prosthodont|endodont)\b/i,
    typicalSettings: ['dental', 'teaching_hospital']
  },
  {
    id: 'nursing',
    department: /\bnursing\b|\bmidwifer/i,
    label: 'Nursing',
    topicSignals: /\b(nurs(?:e|ing)|midwif|ward|antenatal|postnatal|patient\s+care|bedside)\b/i,
    typicalSettings: ['phc', 'teaching_hospital']
  },
  {
    id: 'computer',
    department: /computer\s+science|software\s+engineering|information\s+technology|cyber\s*security|data\s+science/i,
    label: 'Computing',
    topicSignals: /\b(software|algorithm|information\s+system|database|network|application|web|mobile\s+app|cyber|machine\s+learning|\bai\b|ict|automation|digital)\b/i,
    typicalSettings: []
  },
  {
    id: 'pharmacy',
    department: /pharmacy|pharmaceut|pharmacolog/i,
    label: 'Pharmacy / Pharmacology',
    topicSignals: /\b(drug|prescription|pharmaceut|pharmacy|antibiotic|medication|dosage|formulary)\b/i,
    typicalSettings: ['teaching_hospital', 'phc']
  },
  {
    id: 'law',
    department: /\blaw\b|legal\s+studies|jurisprudence/i,
    label: 'Law',
    topicSignals: /\b(law|legal|court|statute|litigation|constitution|crime|offender|justice)\b/i,
    typicalSettings: ['court']
  },
  {
    id: 'education',
    department: /education|curriculum|guidance\s+and\s+counselling/i,
    label: 'Education',
    topicSignals: /\b(student|teacher|classroom|curriculum|learning|instruction|school|pedagog)\b/i,
    typicalSettings: ['secondary_school']
  },
  {
    id: 'accounting',
    department: /account|banking\s+and\s+finance|finance/i,
    label: 'Accounting / Finance',
    topicSignals: /\b(account|audit|financial|bank|ledger|tax|budget|profit|cash)\b/i,
    typicalSettings: ['bank']
  },
  {
    id: 'agriculture',
    department: /agricultur|animal\s+science|crop\s+science|soil\s+science|fisher|forestry/i,
    label: 'Agriculture',
    topicSignals: /\b(farm|crop|livestock|soil|yield|extension|agricultur|fisher|forest)\b/i,
    typicalSettings: ['farm']
  },
  {
    id: 'community_health',
    department: /community\s+health|epidemiolog|public\s+health|family\s+medicine|health\s+education|community\s+medicine/i,
    label: 'Community / Public Health',
    topicSignals: /\b(community|epidemiolog|public\s+health|primary\s+health|immuni[sz]ation|outbreak|surveillance|maternal|under-?five)\b/i,
    typicalSettings: ['phc', 'teaching_hospital']
  }
];

const FOLLOW_TOPIC_REPLIES = /^(?:follow(?:\s+the)?\s+topic(?:\s+setting)?|use(?:\s+the)?\s+topic(?:\s+setting)?|keep(?:\s+the)?\s+topic(?:\s+setting)?|follow\s+topic\s+setting)$/i;
const FOLLOW_DEPARTMENT_REPLIES = /^(?:use(?:\s+the)?\s+department(?:\s+setting)?|follow(?:\s+the)?\s+department(?:\s+setting)?|align\s+with(?:\s+my)?\s+department|department\s+setting)$/i;

const findStudySetting = (topic) => STUDY_SETTINGS.find((item) => item.pattern.test(topic)) || null;

const findDepartmentDomain = (department) => DEPARTMENT_DOMAINS.find((item) => item.department.test(department)) || null;

const fingerprintsMatch = (alignment, topic, department) => {
  if (!alignment) return false;
  return normalize(alignment.topicFingerprint) === normalize(topic)
    && normalize(alignment.departmentFingerprint) === normalize(department);
};

/**
 * @returns {{aligned:boolean, reason?:string, topicSetting?:object, departmentDomain?:object, departmentLabel:string}}
 */
const assessTopicDepartmentAlignment = (topic, department) => {
  const topicText = String(topic || '').trim();
  const departmentText = String(department || '').trim();
  const departmentLabel = departmentText || 'your department';

  if (!topicText || !departmentText) {
    return { aligned: true, departmentLabel };
  }

  const topicSetting = findStudySetting(topicText);
  const departmentDomain = findDepartmentDomain(departmentText);

  if (topicSetting && !topicSetting.departmentOk.test(departmentText)) {
    const domainOk = departmentDomain
      && Array.isArray(departmentDomain.typicalSettings)
      && departmentDomain.typicalSettings.includes(topicSetting.id);
    const topicMentionsDepartment = departmentDomain && departmentDomain.topicSignals.test(topicText);
    if (!domainOk && !topicMentionsDepartment) {
      return {
        aligned: false,
        reason: 'setting_mismatch',
        topicSetting,
        departmentDomain,
        departmentLabel: departmentDomain?.label || departmentLabel
      };
    }
  }

  if (departmentDomain && !departmentDomain.topicSignals.test(topicText)) {
    const foreignSetting = topicSetting
      && !departmentDomain.typicalSettings.includes(topicSetting.id)
      && !topicSetting.departmentOk.test(departmentText);
    if (foreignSetting) {
      return {
        aligned: false,
        reason: 'domain_setting_mismatch',
        topicSetting,
        departmentDomain,
        departmentLabel: departmentDomain.label
      };
    }
  }

  return {
    aligned: true,
    topicSetting,
    departmentDomain,
    departmentLabel: departmentDomain?.label || departmentLabel
  };
};

const alignmentActions = () => ([
  { label: 'Follow topic setting', value: 'follow topic' },
  { label: 'Use department setting', value: 'use department' }
]);

const buildAlignmentPrompt = (assessment) => {
  const settingLabel = assessment.topicSetting?.label || 'the study setting named in your topic';
  const departmentLabel = assessment.departmentLabel;
  return [
    `Your profile is ${departmentLabel}, but your project topic points to a ${settingLabel} study setting.`,
    'Before I draft Chapter 1, confirm which study setting I should follow.',
    '',
    'Reply "follow topic" to keep the study setting stated in your Project Topic. I will not insert unrelated department-specific institutions into the text.',
    'Reply "use department" if you meant a setting that matches your department profile.',
    'Or tell me the exact study site in one short sentence.'
  ].join('\n');
};

const parseAlignmentReply = (text) => {
  const value = normalize(text).replace(/[.!?]+$/g, '').trim();
  if (!value) return null;
  if (FOLLOW_TOPIC_REPLIES.test(value)) {
    return { preference: 'follow_topic', customSetting: '' };
  }
  if (FOLLOW_DEPARTMENT_REPLIES.test(value)) {
    return { preference: 'follow_department', customSetting: '' };
  }
  if (value.length < 8 || value.length > 160) return null;
  if (/\b(write|draft|generate|chapter|outline|preliminary)\b/i.test(value)) return null;
  return { preference: 'custom', customSetting: String(text || '').trim().slice(0, 160) };
};

const buildAlignmentInstruction = (alignment, assessment) => {
  const preference = alignment?.preference;
  const settingLabel = assessment?.topicSetting?.label || 'the study setting named in the project topic';
  const departmentLabel = assessment?.departmentLabel || alignment?.departmentLabel || 'the student department';

  if (preference === 'follow_topic') {
    return `Study setting rule: Follow only the study setting stated in the Project Topic (${settingLabel}). Do not introduce unrelated ${departmentLabel} institutions or sites that the topic does not name.`;
  }
  if (preference === 'follow_department') {
    return `Study setting rule: Frame the study in a setting appropriate to ${departmentLabel}, even if the topic naming is generic. Stay academically consistent with that department.`;
  }
  if (preference === 'custom' && alignment?.customSetting) {
    return `Study setting rule: Use this confirmed study setting only: ${alignment.customSetting}. Do not substitute a different institution.`;
  }
  return '';
};

const resolvedAlignmentForPrompt = (project, topic, department) => {
  const alignment = project?.studySettingAlignment;
  if (!alignment || alignment.status !== 'resolved') return '';
  if (!fingerprintsMatch(alignment, topic, department)) return '';
  const assessment = assessTopicDepartmentAlignment(topic, department);
  return buildAlignmentInstruction(alignment, assessment);
};

const markAligned = (project, topic, department) => {
  project.studySettingAlignment = {
    status: 'aligned',
    customSetting: '',
    topicFingerprint: String(topic || '').trim(),
    departmentFingerprint: String(department || '').trim(),
    topicSettingLabel: '',
    departmentLabel: String(department || '').trim()
  };
};

const markAwaiting = (project, topic, department, assessment) => {
  project.studySettingAlignment = {
    status: 'awaiting',
    customSetting: '',
    topicFingerprint: String(topic || '').trim(),
    departmentFingerprint: String(department || '').trim(),
    topicSettingLabel: assessment.topicSetting?.label || '',
    departmentLabel: assessment.departmentLabel || String(department || '').trim()
  };
};

const markResolved = (project, topic, department, reply, assessment) => {
  project.studySettingAlignment = {
    status: 'resolved',
    preference: reply.preference,
    customSetting: reply.customSetting || '',
    topicFingerprint: String(topic || '').trim(),
    departmentFingerprint: String(department || '').trim(),
    topicSettingLabel: assessment?.topicSetting?.label || project.studySettingAlignment?.topicSettingLabel || '',
    departmentLabel: assessment?.departmentLabel || project.studySettingAlignment?.departmentLabel || String(department || '').trim()
  };
};

/**
 * Gate Chapter 1 generation. Returns a chat-ready prompt object when the student
 * must confirm the study setting; otherwise returns null and may attach a prompt rule.
 */
const prepareChapterOneAlignment = ({ project, topic, department, userMessage }) => {
  const topicText = String(topic || '').trim();
  const departmentText = String(department || '').trim();
  const assessment = assessTopicDepartmentAlignment(topicText, departmentText);
  const existing = project?.studySettingAlignment;

  if (assessment.aligned) {
    if (project && (!existing || !fingerprintsMatch(existing, topicText, departmentText) || existing.status !== 'aligned')) {
      markAligned(project, topicText, departmentText);
    }
    return { blocked: false, instruction: '', assessment };
  }

  if (existing && fingerprintsMatch(existing, topicText, departmentText) && existing.status === 'resolved') {
    return {
      blocked: false,
      instruction: buildAlignmentInstruction(existing, assessment),
      assessment
    };
  }

  if (existing && fingerprintsMatch(existing, topicText, departmentText) && existing.status === 'awaiting') {
    const reply = parseAlignmentReply(userMessage);
    if (reply) {
      markResolved(project, topicText, departmentText, reply, assessment);
      return {
        blocked: false,
        instruction: buildAlignmentInstruction(project.studySettingAlignment, assessment),
        assessment,
        resolvedFromReply: true
      };
    }
    return {
      blocked: true,
      response: buildAlignmentPrompt(assessment),
      actions: alignmentActions(),
      assessment
    };
  }

  // Preference supplied on the same request that first detects the mismatch.
  const immediate = parseAlignmentReply(userMessage);
  if (immediate) {
    if (project) markResolved(project, topicText, departmentText, immediate, assessment);
    return {
      blocked: false,
      instruction: buildAlignmentInstruction(
        project?.studySettingAlignment || {
          preference: immediate.preference,
          customSetting: immediate.customSetting
        },
        assessment
      ),
      assessment,
      resolvedFromReply: true
    };
  }

  if (project) markAwaiting(project, topicText, departmentText, assessment);

  return {
    blocked: true,
    response: buildAlignmentPrompt(assessment),
    actions: alignmentActions(),
    assessment
  };
};

module.exports = {
  assessTopicDepartmentAlignment,
  buildAlignmentPrompt,
  buildAlignmentInstruction,
  parseAlignmentReply,
  prepareChapterOneAlignment,
  resolvedAlignmentForPrompt,
  alignmentActions,
  STUDY_SETTINGS,
  DEPARTMENT_DOMAINS
};
