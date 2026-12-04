const assert = require('assert');
const {
  assessTopicDepartmentAlignment,
  parseAlignmentReply,
  prepareChapterOneAlignment,
  buildAlignmentInstruction
} = require('./topicAlignment');

const dentistryPhc = assessTopicDepartmentAlignment(
  'Completeness of Outpatient Records at a Primary Health Centre',
  'Dentistry'
);
assert.strictEqual(dentistryPhc.aligned, false);
assert.ok(dentistryPhc.topicSetting);
assert.match(dentistryPhc.departmentLabel, /Dentistry/i);

const dentistryOral = assessTopicDepartmentAlignment(
  'Beliefs about Teething among Mothers at a Primary Health Centre',
  'Dentistry'
);
assert.strictEqual(dentistryOral.aligned, true);

const nursingPhc = assessTopicDepartmentAlignment(
  'Exclusive Breastfeeding Knowledge among Mothers at a Primary Health Centre',
  'Nursing Science'
);
assert.strictEqual(nursingPhc.aligned, true);

const csLibrary = assessTopicDepartmentAlignment(
  'Design of an Online Library Management System for a University',
  'Computer Science'
);
assert.strictEqual(csLibrary.aligned, true);

assert.deepStrictEqual(parseAlignmentReply('follow topic'), {
  preference: 'follow_topic',
  customSetting: ''
});
assert.deepStrictEqual(parseAlignmentReply('Use department setting'), {
  preference: 'follow_department',
  customSetting: ''
});
assert.deepStrictEqual(parseAlignmentReply('University of Ilorin Dental Clinic only'), {
  preference: 'custom',
  customSetting: 'University of Ilorin Dental Clinic only'
});
assert.strictEqual(parseAlignmentReply('write chapter 1'), null);

const project = { studySettingAlignment: undefined };
const blocked = prepareChapterOneAlignment({
  project,
  topic: 'Completeness of Outpatient Records at a Primary Health Centre',
  department: 'Oral Medicine',
  userMessage: 'Write Chapter 1'
});
assert.strictEqual(blocked.blocked, true);
assert.strictEqual(project.studySettingAlignment.status, 'awaiting');
assert.match(blocked.response, /follow topic/i);
assert.ok(Array.isArray(blocked.actions));

const resolved = prepareChapterOneAlignment({
  project,
  topic: 'Completeness of Outpatient Records at a Primary Health Centre',
  department: 'Oral Medicine',
  userMessage: 'follow topic'
});
assert.strictEqual(resolved.blocked, false);
assert.strictEqual(project.studySettingAlignment.status, 'resolved');
assert.strictEqual(project.studySettingAlignment.preference, 'follow_topic');
assert.match(resolved.instruction, /Follow only the study setting stated in the Project Topic/i);

const immediate = prepareChapterOneAlignment({
  project: { studySettingAlignment: undefined },
  topic: 'Completeness of Outpatient Records at a Primary Health Centre',
  department: 'Dentistry',
  userMessage: 'use department'
});
assert.strictEqual(immediate.blocked, false);
assert.match(immediate.instruction, /Frame the study in a setting appropriate/i);

const instruction = buildAlignmentInstruction(
  { preference: 'custom', customSetting: 'Adewole Primary Health Centre, Ilorin' },
  dentistryPhc
);
assert.match(instruction, /Adewole Primary Health Centre, Ilorin/);

console.log('topicAlignment tests passed');
