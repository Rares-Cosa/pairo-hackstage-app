import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ROLE_LIST, ROLES } from '../roles';
import { describeAnswers } from './describe';
import { validateAnswers, validateQuestion } from './validation';

const validCreator = {
  display_name: '  Test Creator ',
  audience_size: '10k_100k',
  content_types: ['music', 'comedy'],
  platforms: ['tiktok'],
  audience_regions: ['europe'],
  audience_languages: ['english'],
  audience_age: ['18_24'],
  collab_types: ['sponsored_post'],
  rate_range: { min: 500, max: 1500 },
  unknown_key: 'is stripped',
};

test('valid creator answers pass, are trimmed and stripped of unknown keys', () => {
  const result = validateAnswers(ROLES.creator.questionnaire, validCreator);
  assert.equal(result.success, true);
  if (!result.success) return;
  assert.equal(result.data.display_name, 'Test Creator');
  assert.equal('unknown_key' in result.data, false);
  assert.equal('excluded_categories' in result.data, false); // optional, omitted
});

test('invalid answers report errors keyed by question id', () => {
  const result = validateAnswers(ROLES.creator.questionnaire, {
    ...validCreator,
    audience_size: 'huge',
    content_types: ['music', 'comedy', 'fashion', 'beauty', 'gaming', 'tech'], // max 5
    platforms: [],
    rate_range: { min: 3000, max: 1000 },
  });
  assert.equal(result.success, false);
  if (result.success) return;
  assert.deepEqual(Object.keys(result.errors).sort(), ['audience_size', 'content_types', 'platforms', 'rate_range']);
});

test('validateQuestion handles each question type', () => {
  const qs = Object.fromEntries(ROLES.business.questionnaire.questions.map((q) => [q.id, q]));
  assert.equal(validateQuestion(qs.display_name!, 'Acme'), null);
  assert.notEqual(validateQuestion(qs.display_name!, '   '), null);
  assert.equal(validateQuestion(qs.industry!, 'finance'), null);
  assert.notEqual(validateQuestion(qs.industry!, undefined), null);
  assert.equal(validateQuestion(qs.campaign_goals!, ['sales']), null);
  assert.notEqual(validateQuestion(qs.budget_range!, { min: 0, max: 999999 }), null);
});

test('every role config is well-formed', () => {
  for (const role of ROLE_LIST) {
    const ids = role.questionnaire.questions.map((q) => q.id);
    assert.equal(new Set(ids).size, ids.length, `${role.id}: duplicate question ids`);
    assert.ok(ids.includes(role.displayNameQuestionId), `${role.id}: displayNameQuestionId missing`);
    for (const q of role.questionnaire.questions) {
      if (q.type === 'single' || q.type === 'multi') {
        const values = q.options.map((o) => o.value);
        assert.equal(new Set(values).size, values.length, `${role.id}.${q.id}: duplicate option values`);
      }
    }
    for (const other of role.matchesWith) assert.ok(ROLES[other], `${role.id}: unknown matchesWith ${other}`);
  }
});

test('describeAnswers produces readable labels', () => {
  const lines = describeAnswers(ROLES.creator.questionnaire, validCreator);
  const byId = Object.fromEntries(lines.map((l) => [l.questionId, l.value]));
  assert.equal(byId.content_types, 'Music, Comedy');
  assert.equal(byId.rate_range, '500 – 1,500 USD');
  assert.equal(byId.audience_size, '10k – 100k');
});
