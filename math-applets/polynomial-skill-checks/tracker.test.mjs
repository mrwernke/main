import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

function tracker() {
  const sheets = new Map();
  function makeSheet(name) {
    const sheet = {
      rows: [],
      appendRow(row) { this.rows.push(row); },
      getLastRow() { return this.rows.length; },
      getRange(row, column) {
        if (row === 1 && column === 6) {
          return {
            getValue: () => sheet.rows[0][5] || '',
            setValue: value => { sheet.rows[0][5] = value; },
          };
        }
        return { createTextFinder: id => ({ matchEntireCell: () => ({
          findNext: () => sheet.rows.slice(1).some(row => row[0] === id) ? {} : null,
        }) }) };
      },
    };
    sheets.set(name, sheet);
    return sheet;
  }
  makeSheet('Visits');
  const context = {
    SpreadsheetApp: { openById: () => ({
      getSheetByName: name => sheets.get(name),
      insertSheet: name => makeSheet(name),
    }) },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    ContentService: {
      MimeType: { JSON: 'json', TEXT: 'text' },
      createTextOutput: text => ({ text, setMimeType() { return this; } }),
    },
  };
  vm.createContext(context);
  vm.runInContext(readFileSync(new URL('./tracker-apps-script.gs', import.meta.url), 'utf8'), context);
  context.VISITS_SHEET_NAME = 'Visits';
  return { context, sheets };
}

test('tracker preserves visit rows and appends skill checks once per attempt', () => {
  const { context, sheets } = tracker();
  const post = data => context.doPost({ postData: { contents: JSON.stringify(data) } }).text;
  const status = JSON.parse(context.doGet({ parameter: { 'skill-check-status': '1' } }).text);
  assert.equal(status.service, 'wmr-skill-checks');
  assert.equal(status.version, 2);
  assert.deepEqual(status.skills, ['P2', 'P3', 'P4', 'P5', 'P6', 'P7', 'P8', 'P9', 'P10', 'P11', 'P12', 'P13', 'P14', 'P15', 'P16']);
  assert.deepEqual(status.answerOnlySkills, ['P2', 'P3', 'P4', 'P5', 'P13', 'P14', 'P15', 'P16']);
  assert.deepEqual(status.answerOnlyFinalTotals.P2, [8, 10, 12, 14]);
  assert.equal(post({ userId: 'u_abc', page: 'Practice', visitCount: 2 }), 'ok');
  assert.equal(sheets.get('Visits').rows[0][1], 'u_abc');
  const attempt = {
    action: 'skill-check', id: 'abc-123', userId: 'u_abc', firstName: 'Ana', lastName: "O'Brien",
    period: 'B2', skill: 'P9', problem: '(x² + 1) ÷ (x + 1)', submittedAt: '2026-01-01T12:00:00.000Z',
    elapsedSeconds: 30, score: 0.75, processCorrect: 5, processTotal: 10, finalCorrect: 2, finalTotal: 2,
  };
  assert.deepEqual(JSON.parse(post(attempt)), { ok: true, attemptId: attempt.id });
  assert.deepEqual(JSON.parse(post(attempt)), { ok: true, attemptId: attempt.id });
  assert.equal(sheets.get('Skill Checks').rows.length, 2);
  assert.equal(sheets.get('Skill Checks').rows[1][2], 'u_abc');
  assert.equal(sheets.get('Skill Checks').rows[1][9], 0.75);
  assert.deepEqual(JSON.parse(post({ ...attempt, id: 'p10-1', skill: 'P10' })), { ok: true, attemptId: 'p10-1' });
  const p11 = { ...attempt, id: 'p11-1', skill: 'P11', finalCorrect: 3, finalTotal: 3 };
  assert.deepEqual(JSON.parse(post(p11)), { ok: true, attemptId: p11.id });
  assert.deepEqual(JSON.parse(post(p11)), { ok: true, attemptId: p11.id });
  assert.equal(JSON.parse(post({ ...p11, id: 'p11-bad', finalCorrect: 2, finalTotal: 2 })).ok, false);
  assert.equal(sheets.get('Skill Checks').rows.length, 4);
  assert.equal(sheets.get('Skill Checks').rows[3][6], 'P11');
  assert.equal(sheets.get('Skill Checks').rows[3][13], 3);
  const p12 = { ...p11, id: 'p12-1', skill: 'P12' };
  assert.deepEqual(JSON.parse(post(p12)), { ok: true, attemptId: p12.id });
  assert.equal(sheets.get('Skill Checks').rows[4][6], 'P12');
  for (const [skill, finalTotal] of Object.entries({ P5: 2, P6: 4, P7: 4, P8: 3, P13: 2, P14: 3, P15: 4, P16: 2 })) {
    const check = { ...attempt, id: `${skill}-1`, skill, finalCorrect: finalTotal, finalTotal };
    assert.deepEqual(JSON.parse(post(check)), { ok: true, attemptId: check.id });
    assert.equal(sheets.get('Skill Checks').rows.at(-1)[6], skill);
  }
  const p5 = { ...attempt, id: 'p5-answers', skill: 'P5', processCorrect: 0, processTotal: 0,
    finalCorrect: 3, finalTotal: 4, score: 0.75 };
  assert.deepEqual(JSON.parse(post(p5)), { ok: true, attemptId: p5.id });
  assert.equal(JSON.parse(post({ ...p5, id: 'p5-bad-score', score: 1 })).ok, false);
  assert.equal(JSON.parse(post({ ...p5, id: 'p6-no-process', skill: 'P6' })).ok, false);
  for (const [skill, finalTotal] of Object.entries({ P13: 4, P14: 7, P15: 8, P16: 2 })) {
    const check = { ...p5, id: `${skill}-answers`, skill, finalTotal, finalCorrect: 1, score: 1 / finalTotal };
    assert.deepEqual(JSON.parse(post(check)), { ok: true, attemptId: check.id });
  }
  for (const [skill, totals] of Object.entries({ P2: [8, 10, 12, 14], P3: [7, 9, 10, 11, 13, 15], P4: [6, 9, 10] })) {
    for (const finalTotal of totals) {
      const check = { ...p5, id: `${skill}-${finalTotal}`, skill, finalTotal, finalCorrect: 1, score: 1 / finalTotal };
      assert.deepEqual(JSON.parse(post(check)), { ok: true, attemptId: check.id });
    }
    assert.equal(JSON.parse(post({ ...p5, id: `${skill}-bad`, skill })).ok, false);
  }
  assert.equal(sheets.get('Visits').rows.length, 1);
});

test('tracker rejects invalid check records and reports missing visits tab', () => {
  const { context, sheets } = tracker();
  const response = context.doPost({ postData: { contents: JSON.stringify({
    action: 'skill-check', firstName: '=malicious',
  }) } }).text;
  assert.equal(JSON.parse(response).ok, false);
  assert.equal(sheets.has('Skill Checks'), false);
  context.VISITS_SHEET_NAME = 'missing';
  assert.match(JSON.parse(context.doGet({ parameter: { 'skill-check-status': '1' } }).text).error, /VISITS_SHEET_NAME/);
});

test('tracker records practice events idempotently and rejects malformed events', () => {
  const { context, sheets } = tracker();
  const post = data => JSON.parse(context.doPost({ postData: { contents: JSON.stringify(data) } }).text);
  const event = {
    action: 'practice', id: 'event-1', userId: 'u_abc', skill: 'P13–P16',
    completions: 1, exampleId: '4', recordedAt: '2026-01-01T12:00:00.000Z',
  };
  assert.deepEqual(post(event), { ok: true, eventId: event.id });
  assert.deepEqual(post(event), { ok: true, eventId: event.id });
  assert.equal(sheets.get('Practice Activity').rows.length, 2);
  assert.deepEqual(Array.from(sheets.get('Practice Activity').rows[1]).slice(2), ['u_abc', 'P13–P16', 1, '4']);
  assert.equal(post({ ...event, id: 'bad', skill: '=1+1' }).ok, false);
  assert.equal(post({ ...event, id: 'bad', completions: -1 }).ok, false);
  assert.equal(post({ ...event, id: 'bad', exampleId: '' }).ok, false);
  sheets.get('Practice Activity').rows[0].pop();
  assert.deepEqual(post({ ...event, id: 'new-event' }), { ok: true, eventId: 'new-event' });
  assert.equal(sheets.get('Practice Activity').rows[0][5], 'Example ID');
});
