import { exampleKey, examples, gradeContext, gradeFactoring, gradeGivenFactor, gradeLong, gradeRationalRoots, gradeRootsToPolynomial, gradeSynthetic, graphCheckQuestions, normalizeName, questionApplies, remainingExampleIndices, validName } from './model.mjs?v=20261130p2directions';
import { polynomialText, termText } from '../polynomial-long-division/model.mjs';
import { givenText } from '../polynomial-given-factor/model.mjs?v=20261129p11';
import { factoredEquation } from './p2-p4-model.mjs?v=20261130p2directions';
import { createP2Plot } from './p2-plot.js?v=20261130p2overlay';
import { drawPolynomialGraph } from '../polynomial-features/graph.js';
import { drawSolutionsGraph } from '../polynomial-graph-solutions/graph.js?v=20261130p5check';
import { drawContextGraph } from '../polynomial-context-graphs/graph.js?v=20261129contextrevisions';
import { factoringMethods } from './p8-model.mjs?v=20261129p8group3';
import { factorSlots } from './p7-model.mjs?v=20261130p6check';
import { drawCubicGraph } from '../polynomial-from-graph/graph.js?v=20261130p6check';
import { problemStatement } from '../polynomial-from-roots/model.mjs?v=20261120p7b';
import { parseFactor } from '../polynomial-from-graph/model.mjs?v=20261120p7';
import { CHECKS_SCRIPT_URL, getDeviceId } from '../site-tracker.js?v=20261126school1';

const $ = selector => document.querySelector(selector);
const skill = new URLSearchParams(location.search).get('skill');
const profileKey = 'wmr_check_profile';
const attemptsKey = 'wmr_check_attempts';
const draftKey = `wmr_check_draft_${skill}`;
const periods = ['B2', 'B3', 'G3', 'G4'];
const contextTitles = {
  P2: 'Graph a Polynomial in Factored Form',
  P3: 'Polynomial Domain, Range, and Intercepts',
  P4: 'Polynomial Degree and End Behavior',
  P5: 'Solutions from a Polynomial Graph',
  P13: 'Intercepts in Context', P14: 'Extrema in Context',
  P15: 'Domain and Range in Context', P16: 'Minimum Degree and Leading Coefficient',
};
const titles = {
  P6: 'Write a Polynomial from a Graph', P7: 'Write a Polynomial from Roots', P8: 'Factoring and Solving',
  P9: 'Long Division', P10: 'Synthetic Division', P11: 'Factor and Solve', P12: 'Rational Root Theorem', ...contextTitles,
};
const graders = {
  P6: gradeRootsToPolynomial, P7: gradeRootsToPolynomial, P8: gradeFactoring,
  P9: gradeLong, P10: gradeSynthetic, P11: gradeGivenFactor, P12: gradeRationalRoots,
};
const graphToPolynomialCheck = skill === 'P6';
const rootsCheck = graphToPolynomialCheck || skill === 'P7';
const factoringCheck = skill === 'P8';
const factorAndSolve = skill === 'P11' || skill === 'P12';
const contextCheck = Object.hasOwn(contextTitles, skill);
const p2Plot = skill === 'P2' ? createP2Plot(
  $('#plane'), $('#p2-plot-mode'), $('#p2-plots'), $('#p2-plot-clear'), $('#p2-plot-status'),
  $('#p2-directions'),
) : null;
const workForm = $('#work-form');
let profile;
let draft;
let timer;
let syncing = false;
let submittedAttemptId;

function read(key, fallback) {
  const text = localStorage.getItem(key);
  return text === null ? fallback : JSON.parse(text);
}

function write(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function showError(message) {
  $('#error').textContent = message;
}

function showSection(id) {
  ['identity', 'dashboard', 'attempt', 'result'].forEach(name => { $(`#${name}`).hidden = name !== id; });
}

function renderCheckNavigation() {
  const skills = Object.keys(examples);
  const index = skills.indexOf(skill);
  const list = $('#nearby-checks');
  for (const code of skills.slice(Math.max(0, index - 2), index + 3)) {
    const current = code === skill;
    const item = document.createElement('li');
    const control = document.createElement(current ? 'span' : 'a');
    control.className = current ? 'site-applet-nav-current' : 'site-applet-nav-link';
    control.textContent = code;
    control.title = `${code}: ${titles[code]}`;
    control.setAttribute('aria-label', control.title);
    if (current) control.setAttribute('aria-current', 'page');
    else control.href = `?skill=${code}`;
    item.append(control);
    list.append(item);
  }
}

function timeText(seconds) {
  const minutes = Math.floor(seconds / 60);
  return `${minutes}:${String(seconds % 60).padStart(2, '0')}`;
}

function scoreText(score) {
  return score.toFixed(3).replace(/0+$/, '').replace(/\.$/, '');
}

function elapsed() {
  return Math.max(0, Math.floor((Date.now() - draft.startedAt) / 1000));
}

function updateTimer() {
  $('#timer').textContent = `Elapsed: ${timeText(elapsed())}`;
}

function renderHistory() {
  const saved = read(attemptsKey, []);
  const attempts = saved.filter(item => item.skill === skill && item.userId === profile.userId).reverse();
  renderAttemptList($('#history'), attempts);
  if (submittedAttemptId) {
    renderAttemptList($('#result-history'), attempts.filter(attempt => attempt.id !== submittedAttemptId));
  }
}

function renderAttemptList(history, attempts) {
  history.replaceChildren();
  if (!attempts.length) {
    const empty = document.createElement('p');
    empty.textContent = 'No previous attempts on this browser.';
    history.append(empty);
    return;
  }
  const list = document.createElement('ul');
  attempts.forEach(attempt => {
    const item = document.createElement('li');
    item.textContent = `${new Date(attempt.submittedAt).toLocaleString()} — ${scoreText(attempt.score)} / 1 — ${timeText(attempt.elapsedSeconds)}${attempt.synced ? '' : ' — waiting to save to teacher'}`;
    list.append(item);
  });
  history.append(list);
}

function updateSyncMessage(message) {
  $('#sync-status').textContent = message;
  $('#result-sync').textContent = message;
}

async function syncPending() {
  if (syncing) return;
  let pending;
  try {
    pending = read(attemptsKey, []).filter(attempt => !attempt.synced);
  } catch (error) {
    showError(`Could not read saved attempts: ${error.message}`);
    return;
  }
  if (!pending.length) {
    updateSyncMessage('');
    $('#retry-sync').hidden = true;
    return;
  }
  syncing = true;
  $('#retry-sync').hidden = true;
  updateSyncMessage('Saving attempts to your teacher’s sheet…');
  try {
    if (!CHECKS_SCRIPT_URL) throw new Error('The school tracker has not been configured.');
    const statusUrl = new URL(CHECKS_SCRIPT_URL);
    statusUrl.searchParams.set('skill-check-status', '1');
    const statusResponse = await fetch(statusUrl);
    if (!statusResponse.ok) throw new Error(`Tracker status request failed (${statusResponse.status}).`);
    const status = await statusResponse.json();
    if (status.service !== 'wmr-skill-checks' || ![1, 2].includes(status.version) || status.error) {
      throw new Error(status.error || 'The teacher’s tracker is not ready for skill checks.');
    }
    const canSend = attempt => !attempt.synced
      && (['P9', 'P10'].includes(attempt.skill) || status.skills?.includes(attempt.skill))
      && (attempt.processTotal !== 0 || status.answerOnlySkills?.includes(attempt.skill))
      && (attempt.skill !== 'P2' || attempt.finalTotal <= 10 || status.answerOnlyFinalTotals?.P2?.includes(attempt.finalTotal));
    while ((pending = read(attemptsKey, []).filter(canSend)).length) {
      const attempt = pending[0];
      const response = await fetch(CHECKS_SCRIPT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ action: 'skill-check', ...attempt }),
        redirect: 'follow',
      });
      if (!response.ok) throw new Error(`Saving failed (${response.status}).`);
      const result = await response.json();
      if (!result.ok || result.attemptId !== attempt.id) throw new Error(result.error || 'The tracker did not confirm the attempt.');
      const all = read(attemptsKey, []);
      const saved = all.find(item => item.id === attempt.id);
      if (!saved) throw new Error('The saved attempt is missing from this browser.');
      saved.synced = true;
      write(attemptsKey, all);
    }
    const waitingSkills = [...new Set(read(attemptsKey, []).filter(attempt => !attempt.synced).map(attempt => attempt.skill))];
    if (waitingSkills.length) {
      throw new Error(`The teacher’s tracker needs an update to accept ${waitingSkills.join(', ')}.`);
    }
    updateSyncMessage('Attempts saved to your teacher’s sheet.');
  } catch (error) {
    updateSyncMessage(`Saved on this browser, but not yet sent to your teacher: ${error.message} Retry when the tracker is ready.`);
    $('#retry-sync').hidden = false;
  } finally {
    syncing = false;
    renderHistory();
  }
}

function dashboard() {
  clearInterval(timer);
  $('#student').textContent = `${profile.firstName} ${profile.lastName} — ${profile.period}`;
  renderHistory();
  showSection('dashboard');
  syncPending();
}

function cell(row, text = '', className = '') {
  const span = document.createElement('span');
  if (className) span.className = className;
  span.textContent = text;
  row.append(span);
  return span;
}

function field(name, label) {
  const input = document.createElement('input');
  input.type = 'text';
  input.name = name;
  input.autocomplete = 'off';
  input.className = 'division-input';
  input.setAttribute('aria-label', label);
  return input;
}

function problemText(example) {
  if (skill === 'P2') return factoredEquation(example);
  if (skill === 'P3' || skill === 'P4') return `Polynomial graph, ${example.id}`;
  if (skill === 'P5') return `Polynomial graph, ${example.id}`;
  if (rootsCheck) return problemStatement(example);
  if (factoringCheck) {
    return draft.problemOrder.map(index => `${polynomialText(example.problems[index].dividend)} = 0`).join(' | ');
  }
  if (contextCheck) return `${example.title}. ${example.scenario}`;
  const polynomial = polynomialText(example.dividend);
  if (factorAndSolve) {
    const hint = skill === 'P11' ? ` Hint: ${givenText(example)}` : '';
    return `Find all roots of ${polynomial} = 0.${hint}`;
  }
  return `(${polynomial}) ÷ (${polynomialText(example.divisor)})`;
}

function row() {
  const element = document.createElement('div');
  element.className = 'division-row';
  return element;
}

function longBoard(example) {
  const board = $('#division');
  const length = example.dividend.length;
  const quotient = row();
  cell(quotient);
  example.dividend.forEach((_, position) => {
    const span = cell(quotient);
    const index = example.rounds.findIndex(round => round.term[position] !== 0);
    if (index !== -1) span.append(field(`term-${index}`, `Quotient term ${index + 1}`));
  });
  board.append(quotient);
  const dividend = row();
  cell(dividend, `(${polynomialText(example.divisor)})`, 'divisor');
  const firstNonzero = example.dividend.findIndex(value => value !== 0);
  example.dividend.forEach((value, position) => cell(dividend,
    value ? termText(value, length - 1 - position, position === firstNonzero) : '',
    `dividend-cell${position === 0 ? ' first' : ''}`));
  board.append(dividend);
  example.rounds.forEach((round, index) => {
    const product = row();
    cell(product);
    for (let position = 0; position < length; position++) {
      if (position === round.productStart) {
        const span = cell(product, '', 'product-cell');
        span.style.gridColumn = `span ${round.productEnd - round.productStart + 1}`;
        span.append('−(', field(`product-${index}`, `Product ${index + 1}`), ')');
        position = round.productEnd;
      } else cell(product);
    }
    board.append(product);
    const result = row();
    cell(result);
    for (let position = 0; position < length; position++) {
      if (position === round.productStart + 1) {
        const span = cell(result);
        span.style.gridColumn = `span ${round.productEnd - round.productStart}`;
        span.append(field(`subtraction-${index}`, `Subtraction result ${index + 1}`));
        position = round.productEnd;
      } else if (round.bringsDown && position === round.productEnd + 1) {
        cell(result).append(field(`broughtDown-${index}`, `Term brought down ${index + 1}`));
      } else cell(result);
    }
    board.append(result);
  });
}

function syntheticBoard(columns, board = $('#division'), continued = false) {
  const prefix = continued ? 'second-' : '';
  board.replaceChildren();
  board.style.setProperty('--columns', columns);
  const top = row();
  cell(top, '', 'root-cell').append(field(`${prefix}root`, 'Synthetic number'));
  for (let index = 0; index < columns; index++) {
    const span = cell(top, '', continued ? 'continued-coefficient' : '');
    if (!continued) span.append(field(`coefficient-${index}`, `Coefficient ${index + 1}`));
  }
  const products = row();
  cell(products);
  for (let index = 0; index < columns; index++) {
    const span = cell(products);
    if (index > 0) span.append(field(`${prefix}product-${index - 1}`, `Product ${index}`));
  }
  const results = row();
  cell(results);
  for (let index = 0; index < columns; index++) {
    const span = cell(results, '', `result-cell${index === columns - 1 ? ' remainder-cell' : ''}`);
    span.append(field(`${prefix}result-${index}`, index === 0 ? 'First coefficient brought down' : `Sum ${index}`));
  }
  board.append(top, products, results);

  if (factorAndSolve) {
    const resultInputs = [...results.querySelectorAll('input')];
    const productInputs = [...products.querySelectorAll('input')];
    const tabOrder = [
      ...top.querySelectorAll('input'),
      resultInputs[0],
      ...productInputs.flatMap((input, index) => [input, resultInputs[index + 1]]),
    ];
    board.onkeydown = event => {
      if (event.key !== 'Tab' || event.altKey || event.ctrlKey || event.metaKey) return;
      const index = tabOrder.indexOf(event.target);
      if (index === -1) return;
      const next = tabOrder[index + (event.shiftKey ? -1 : 1)];
      if (next) {
        event.preventDefault();
        next.focus();
      }
    };
  }
}

function answers() {
  const value = name => workForm.elements.namedItem(name)?.value ?? '';
  const example = examples[skill][draft.exampleIndex];
  if (contextCheck || factoringCheck || rootsCheck) return Object.fromEntries(new FormData(workForm));
  if (skill === 'P9') {
    return {
      rounds: example.rounds.map((_, index) => ({
        term: value(`term-${index}`), product: value(`product-${index}`),
        subtraction: value(`subtraction-${index}`), broughtDown: value(`broughtDown-${index}`),
      })),
      quotient: value('quotient'), remainder: value('remainder'),
    };
  }
  return {
    coefficients: example.dividend.map((_, index) => value(`coefficient-${index}`)),
    root: value('root'),
    products: example.dividend.slice(1).map((_, index) => value(`product-${index}`)),
    results: example.dividend.map((_, index) => value(`result-${index}`)),
    quotient: value('quotient'), remainder: value('remainder'),
    ...(factorAndSolve && {
      candidates: value('rational-candidates'),
      candidateSign: value('candidate-sign'),
      factorCount: value('factor-count'),
      factors: [...$('#factors').querySelectorAll('input')].map(input => input.value),
      rootCount: value('root-count'),
      solutions: [...$('#solutions').querySelectorAll('input')].map(input => input.value),
      realCount: value('real-count'), complexCount: value('complex-count'),
      secondDivision: $('#second-work').disabled ? null : {
        root: value('second-root'),
        products: example.dividend.slice(2).map((_, index) => value(`second-product-${index}`)),
        results: example.dividend.slice(1).map((_, index) => value(`second-result-${index}`)),
      },
    }),
  };
}

function showRootsToPolynomial(example) {
  if (graphToPolynomialCheck) {
    $('#problem').textContent = 'Use the graph and its labeled point to write the polynomial in factored and standard form.';
    const plane = $('#plane');
    plane.setAttribute('viewBox', '0 0 520 520');
    drawCubicGraph(plane, example);
  }
  const factors = factorSlots(example).map(({ multiplicity }, index) => {
    const term = document.createElement('span');
    const input = field(`p7-factor-${index}`, `Factor ${index + 1}${multiplicity > 1 ? ', squared' : ''}`);
    term.append('(', input, multiplicity > 1 ? ')²' : ')');
    return term;
  });
  $('#p7-generic-form').replaceChildren('f(x) = a', ...factors);
  $('#p7-coefficients').replaceChildren();
}

function updateRootsToPolynomial() {
  const example = examples[skill][draft.exampleIndex];
  const value = name => workForm.elements.namedItem(name).value.trim();
  const slots = factorSlots(example);
  const factors = slots.map((_, index) => value(`p7-factor-${index}`));
  const showA = factors.every(Boolean);
  const showLeading = showA && value('p7-a') !== '';
  const showDegree = showLeading && value('p7-leading') !== '';
  const degree = enteredCount($('#p7-degree'));
  const showExpansion = showDegree && degree !== null;
  for (const [id, visible] of [
    ['p7-a-step', showA], ['p7-leading-step', showLeading],
    ['p7-degree-step', showDegree], ['p7-expansion', showExpansion],
  ]) {
    const section = $(`#${id}`);
    section.hidden = !visible;
    section.disabled = !visible;
  }
  $('#p7-entered-factors').textContent = factors.map((text, index) => {
    const parsed = parseFactor(text);
    const expression = parsed ? polynomialText([parsed.linear, parsed.constant]) : text;
    return `(${expression})${slots[index].multiplicity > 1 ? '²' : ''}`;
  }).join('');
  const coefficients = $('#p7-coefficients');
  if (degree !== null && coefficients.childElementCount !== degree + 1) {
    const powers = ['', 'x', 'x²', 'x³', 'x⁴', 'x⁵', 'x⁶', 'x⁷', 'x⁸'];
    const terms = Array.from({ length: degree + 1 }, (_, index) => {
      const power = degree - index;
      const term = document.createElement('span');
      const input = field(`p7-coefficient-${power}`, power ? `Coefficient of ${powers[power]}` : 'Constant term');
      input.value = draft.fields?.[input.name] ?? '';
      term.append(index === 0 ? '' : '+', input, powers[power]);
      return term;
    });
    coefficients.replaceChildren(...terms);
  }
  $('#submit-check').hidden = !showExpansion;
  $('#submit-check').disabled = !showExpansion;
}

function showFactoringAttempt(example) {
  $('#problem').textContent = 'Choose a method, factor completely over the reals, and find all roots.';
  const cards = draft.problemOrder.map((index, position) => {
    const group = document.createElement('fieldset');
    const legend = document.createElement('legend');
    legend.className = 'math';
    legend.textContent = `${position + 1}. ${polynomialText(example.problems[index].dividend)} = 0`;
    group.append(legend);
    const method = document.createElement('select');
    method.name = `p8-method-${index}`;
    method.append(new Option('Choose a method', ''),
      ...factoringMethods.map(([value, label]) => new Option(label, value)));
    const methodLabel = document.createElement('label');
    methodLabel.append('Factoring method', method);
    group.append(methodLabel);
    for (const [type, text] of [
      ['factors', 'Completely factored product using parentheses (= 0 is optional)'],
      ['roots', 'All distinct roots, separated by commas'],
    ]) {
      const label = document.createElement('label');
      const input = document.createElement('input');
      input.type = 'text';
      input.autocomplete = 'off';
      input.name = `p8-${type}-${index}`;
      label.append(text, input);
      group.append(label);
    }
    return group;
  });
  $('#p8-work').replaceChildren(...cards);
}

function showContext(example) {
  if (skill === 'P2') {
    $('#problem').textContent = factoredEquation(example);
    p2Plot.render(example);
  } else if (skill === 'P3' || skill === 'P4') {
    showPolynomialAnalysisGraph(example);
  } else if (skill === 'P5') {
    $('#problem').textContent = 'Use the graph to find the number and types of zeros.';
    const plane = $('#plane');
    plane.setAttribute('viewBox', '0 0 520 520');
    drawSolutionsGraph(plane, example);
  } else {
    showContextGraph(example);
  }
  const { note, final } = graphCheckQuestions(skill, example);
  $('#context-note').textContent = note;
  const fields = final.filter(({ id }) => id).map(({ id, label: labelText, options, compact, when, pairCount, max }) => {
    if (options && skill === 'P13') return wrappingChoice(id, labelText, options);
    if (pairCount) {
      const group = document.createElement('fieldset');
      const legend = document.createElement('legend');
      legend.textContent = labelText;
      group.className = 'extrema-pairs';
      group.dataset.visibleWhen = when.join(':');
      group.dataset.pairCount = pairCount;
      group.id = id;
      group.append(legend, document.createElement('div'));
      return group;
    }
    const label = document.createElement('label');
    const rangeField = skill === 'P3' && (id === 'range-symbol' || id === 'range-boundary');
    if (compact || skill === 'P5') label.classList.add('compact-answer');
    if (skill === 'P4' && (id === 'left-end' || id === 'right-end')) label.classList.add('p4-end-behavior');
    if (when) label.dataset.visibleWhen = when.join(':');
    if (options) {
      const select = document.createElement('select');
      select.name = id;
      select.append(new Option(rangeField ? '?' : 'Choose an answer', ''),
        ...options.map(([value, text]) => new Option(text, value)));
      label.append(rangeField ? '' : labelText, select);
      if (rangeField) select.setAttribute('aria-label', 'Range inequality symbol');
    } else {
      const input = document.createElement('input');
      input.type = max ? 'number' : 'text';
      if (max) {
        input.min = 0;
        input.max = max;
        input.inputMode = 'numeric';
      }
      input.name = id;
      input.autocomplete = 'off';
      label.append(rangeField ? '' : labelText, input);
      if (rangeField) input.setAttribute('aria-label', 'Range boundary value');
    }
    return label;
  });
  if (skill === 'P3') {
    const index = final.findIndex(({ id }) => id === 'range-symbol');
    const range = document.createElement('div');
    range.className = 'range-inequality math';
    range.dataset.visibleWhen = 'range-all:false';
    range.append('y', fields[index], fields[index + 1]);
    fields.splice(index, 2, range);
  }
  $('#context-fields').replaceChildren(...fields);
}

function showPolynomialAnalysisGraph(example) {
  $('#problem').textContent = 'Analyze the polynomial graph.';
  const plane = $('#plane');
  plane.setAttribute('viewBox', '0 0 520 520');
  drawPolynomialGraph(plane, example);
  const crossings = example.roots.map(root => `At x = ${root}, the curve ${
    { 2: 'touches the axis and turns back', 3: 'flattens as it crosses the axis' }[example.multiplicities[root]]
    ?? 'crosses the axis'}.`);
  const turns = [...example.extrema.global, ...example.extrema.local]
    .sort((left, right) => left.x - right.x)
    .map(({ x, y }) => `(${Math.round(x * 100) / 100}, ${Math.round(y * 100) / 100})`);
  plane.querySelector('desc').append(` Turns occur near ${turns.join(', ')}. ${crossings.join(' ')}`);
}

function updateGraphQuestions() {
  const readAnswer = name => workForm.elements.namedItem(name)?.value;
  for (const element of $('#context-fields').querySelectorAll('[data-visible-when]')) {
    const visible = questionApplies(element.dataset.visibleWhen.split(':'), readAnswer);
    if (element.dataset.pairCount) {
      const count = visible ? enteredCount(workForm.elements.namedItem(element.dataset.pairCount)) : null;
      element.hidden = !count;
      element.disabled = element.hidden;
      if (count) renderExtremaPairs(element, count);
    } else {
      element.hidden = !visible;
      if (element.control) element.control.disabled = element.hidden;
    }
  }
}

function renderExtremaPairs(group, count) {
  const rows = group.lastElementChild;
  while (rows.children.length > count) rows.lastElementChild.remove();
  for (let index = rows.children.length; index < count; index++) {
    const pair = document.createElement('div');
    const fields = ['x', 'y'].map(axis => {
      const input = field(`${group.id}-${index}-${axis}`, `Point ${index + 1}, ${axis}-coordinate`);
      input.value = draft.fields?.[input.name] ?? '';
      input.inputMode = 'decimal';
      return input;
    });
    pair.append('(', fields[0], ',', fields[1], ')');
    rows.append(pair);
  }
}

function showContextGraph(example) {
  $('#problem').textContent = example.title;
  $('#context-scenario').textContent = example.scenario;
  const labels = {
    P13: [0, ...example.xIntercepts],
    P14: [0, ...example.localMax, ...example.localMin, example.xMax],
    P15: [0, ...example.globalMin.times, ...example.globalMax.times, example.xMax],
    P16: [],
  };
  $('#context-rounding').textContent = example.rounded && labels[skill].length
    ? 'Marked coordinates are rounded to the nearest tenth.' : '';
  drawContextGraph($('#plane'), example, labels[skill]);
}

function wrappingChoice(name, labelText, options) {
  const group = document.createElement('fieldset');
  group.className = 'wrapping-choice';
  const legend = document.createElement('legend');
  legend.textContent = labelText;
  const dropdown = document.createElement('details');
  const summary = document.createElement('summary');
  summary.textContent = 'Choose an answer';
  dropdown.append(summary);
  for (const [value, text] of options) {
    const label = document.createElement('label');
    const input = document.createElement('input');
    input.type = 'radio';
    input.name = name;
    input.value = value;
    const option = document.createElement('span');
    option.textContent = text;
    label.append(input, option);
    dropdown.append(label);
  }
  dropdown.addEventListener('change', () => updateWrappingChoice(dropdown));
  group.append(legend, dropdown);
  return group;
}

function updateWrappingChoice(dropdown) {
  const selected = dropdown.querySelector('input:checked');
  dropdown.querySelector('summary').textContent = selected?.nextElementSibling.textContent ?? 'Choose an answer';
}

function answerFields(container, prefix, labelText, count) {
  while (container.children.length > count) container.lastElementChild.remove();
  for (let index = container.children.length; index < count; index++) {
    const label = document.createElement('label');
    const text = `${labelText} ${index + 1}`;
    const input = field(`${prefix}-${index}`, text);
    input.value = draft.fields?.[input.name] ?? '';
    label.append(text, input);
    container.append(label);
  }
}

function enteredCount(input) {
  const value = input.valueAsNumber;
  return Number.isInteger(value) && input.validity.valid ? value : null;
}

function updateFactoring() {
  const example = examples[skill][draft.exampleIndex];
  const remainder = workForm.elements.namedItem(`result-${example.dividend.length - 1}`);
  const canContinue = remainder.value.trim() !== '';
  $('#continue-division').hidden = !canContinue;
  const method = $('#factor-method').value;
  const continued = canContinue && (method === 'synthetic' || method === 'continued');
  const ready = canContinue && (method === 'ready' || method === 'continued');
  $('#second-work').hidden = !continued;
  $('#second-work').disabled = !continued;
  $('#synthetic-yes').setAttribute('aria-pressed', String(continued));
  $('#synthetic-no').setAttribute('aria-pressed', String(method === 'ready'));
  $('#final-factoring').hidden = !ready;
  $('#final-factoring').disabled = !ready;
  const factors = enteredCount($('#factor-count'));
  const roots = enteredCount($('#root-count'));
  answerFields($('#factors'), 'factor', 'Final factor', factors ?? 0);
  answerFields($('#solutions'), 'solution', 'Root', roots ?? 0);
  $('#root-count-step').hidden = factors === null;
  $('#root-count-step').disabled = factors === null;
  $('#zeros-work').hidden = roots === null;
  $('#submit-check').hidden = !ready || factors === null || roots === null;
  $('#submit-check').disabled = $('#submit-check').hidden;
}

function updateContinuedCoefficients() {
  $('#second-division').querySelectorAll('.continued-coefficient').forEach((span, index) => {
    span.textContent = workForm.elements.namedItem(`result-${index}`).value.trim() || '□';
  });
}

function showAttempt() {
  const example = examples[skill][draft.exampleIndex];
  if (!example || draft.exampleKey !== exampleKey(example)
    || !Number.isFinite(draft.startedAt) || !draft.id) throw new Error('The saved check is invalid.');
  workForm.reset();
  if (contextCheck) showContext(example);
  else if (factoringCheck) showFactoringAttempt(example);
  else {
    $('#problem').textContent = problemText(example);
    if (rootsCheck) showRootsToPolynomial(example);
  }
  const board = $('#division');
  board.replaceChildren();
  if (skill === 'P9') {
    board.style.setProperty('--columns', example.dividend.length);
    longBoard(example);
  } else if (!contextCheck && !factoringCheck && !rootsCheck) syntheticBoard(example.dividend.length);
  if (factorAndSolve) {
    syntheticBoard(example.dividend.length - 1, $('#second-division'), true);
    $('#factor-count').max = example.dividend.length - 1;
    $('#root-count').max = example.dividend.length - 1;
    const savedMethod = draft.fields?.['factor-method'];
    $('#factor-method').value = ['synthetic', 'continued', 'ready'].includes(savedMethod) ? savedMethod : '';
    $('#factor-count').value = draft.fields?.['factor-count'] || '';
  }
  Object.entries(draft.fields || {}).forEach(([name, value]) => {
    const control = workForm.elements.namedItem(name);
    if (control && name !== 'factor-method') control.value = value;
  });
  if (skill === 'P13') $('#context-fields').querySelectorAll('details').forEach(updateWrappingChoice);
  if (contextCheck) updateGraphQuestions();
  p2Plot?.refresh();
  if (rootsCheck) updateRootsToPolynomial();
  if (factorAndSolve) {
    updateContinuedCoefficients();
    updateFactoring();
  }
  showSection('attempt');
  $('#problem').focus();
  updateTimer();
  clearInterval(timer);
  timer = setInterval(updateTimer, 1000);
}

$('#factor-count').addEventListener('input', updateFactoring);
$('#root-count').addEventListener('input', updateFactoring);
function chooseContinuation(choice, nextField) {
  const method = $('#factor-method');
  method.value = choice;
  updateFactoring();
  method.dispatchEvent(new Event('input', { bubbles: true }));
  nextField.focus();
}
$('#synthetic-yes').addEventListener('click', () => {
  const choice = $('#factor-method').value === 'continued' ? 'continued' : 'synthetic';
  chooseContinuation(choice, workForm.elements.namedItem('second-root'));
});
$('#synthetic-no').addEventListener('click', () => chooseContinuation('ready', $('#factor-count')));
$('#ready-for-factors').addEventListener('click', () => chooseContinuation('continued', $('#factor-count')));

$('#identity-form').addEventListener('submit', event => {
  event.preventDefault();
  const form = event.currentTarget;
  const firstName = normalizeName(form.elements.firstName.value);
  const lastName = normalizeName(form.elements.lastName.value);
  const period = form.elements.period.value;
  if (!validName(firstName) || !validName(lastName) || !periods.includes(period)) {
    showError('Enter your first and last name using letters, spaces, apostrophes, or hyphens, and select a class period.');
    return;
  }
  try {
    profile = { firstName, lastName, period, userId: getDeviceId() };
    write(profileKey, profile);
    showError('');
    dashboard();
  } catch (error) {
    showError(`Could not save your information on this browser: ${error.message}`);
  }
});

function startAttempt() {
  try {
    const choices = remainingExampleIndices(skill, profile.userId, read(attemptsKey, []));
    const savedDraft = read(draftKey, null);
    if (savedDraft && choices.includes(savedDraft.exampleIndex)
      && savedDraft.exampleKey === exampleKey(examples[skill][savedDraft.exampleIndex])) {
      draft = savedDraft;
      showError('');
      showAttempt();
      return;
    }
    const exampleIndex = choices[Math.floor(Math.random() * choices.length)];
    draft = {
      id: crypto.randomUUID(), exampleIndex, exampleKey: exampleKey(examples[skill][exampleIndex]),
      startedAt: Date.now(), fields: {},
    };
    if (factoringCheck) {
      const order = examples.P8[exampleIndex].problems.map((_, index) => index);
      for (let index = order.length - 1; index > 0; index--) {
        const swap = Math.floor(Math.random() * (index + 1));
        [order[index], order[swap]] = [order[swap], order[index]];
      }
      draft.problemOrder = order;
    }
    write(draftKey, draft);
    showError('');
    showAttempt();
  } catch (error) {
    showError(`Could not start the check: ${error.message}`);
  }
}

$('#start').addEventListener('click', startAttempt);
$('#try-again').addEventListener('click', startAttempt);

workForm.addEventListener('input', event => {
  try {
    if (contextCheck) updateGraphQuestions();
    if (factorAndSolve && event.target.name?.startsWith('result-')) {
      updateContinuedCoefficients();
      updateFactoring();
    }
    if (rootsCheck) {
      const { name, value } = event.target;
      draft.fields[name] = value;
      updateRootsToPolynomial();
    } else {
      draft.fields = {
        ...draft.fields,
        ...Object.fromEntries(new FormData(workForm).entries()),
      };
    }
    write(draftKey, draft);
    showError('');
  } catch (error) {
    showError(`Could not save your work on this browser: ${error.message}`);
  }
});

workForm.addEventListener('submit', event => {
  event.preventDefault();
  try {
    const example = examples[skill][draft.exampleIndex];
    const grade = contextCheck ? gradeContext(skill, example, answers()) : graders[skill](example, answers());
    const attempt = {
      id: draft.id, userId: profile.userId, firstName: profile.firstName, lastName: profile.lastName,
      period: profile.period, skill, exampleIndex: draft.exampleIndex, exampleKey: draft.exampleKey,
      problem: problemText(example),
      submittedAt: new Date().toISOString(), elapsedSeconds: elapsed(), ...grade, synced: false,
    };
    const all = read(attemptsKey, []);
    if (!all.some(item => item.id === attempt.id)) {
      if (!remainingExampleIndices(skill, profile.userId, all).includes(draft.exampleIndex)) {
        dashboard();
        showError('This problem has already been submitted in this cycle. Start another attempt to continue.');
        return;
      }
      all.push(attempt);
      write(attemptsKey, all);
    }
    if (read(draftKey, null)?.id === draft.id) localStorage.removeItem(draftKey);
    clearInterval(timer);
    const breakdown = grade.processTotal
      ? `Process: ${grade.processCorrect} / ${grade.processTotal}; final answer: ${grade.finalCorrect} / ${grade.finalTotal}.`
      : `Answers correct: ${grade.finalCorrect} / ${grade.finalTotal}.`;
    $('#result-summary').textContent = `Score: ${scoreText(grade.score)} / 1. ${breakdown} Time: ${timeText(attempt.elapsedSeconds)}.`;
    submittedAttemptId = attempt.id;
    renderHistory();
    showError('');
    showSection('result');
    $('#result-heading').focus();
    syncPending();
  } catch (error) {
    showError(`Could not save your check. Your work is still on this screen: ${error.message}`);
  }
});

$('#retry-sync').addEventListener('click', syncPending);
window.addEventListener('online', syncPending);

try {
  if (!Object.hasOwn(examples, skill)) throw new Error('Choose a skill check from the homepage.');
  renderCheckNavigation();
  if (contextCheck) $('#check-instructions').textContent = 'Your answers are scored when you submit.';
  if (['localhost', '127.0.0.1', '[::1]'].includes(location.hostname) && location.pathname.startsWith('/math-applets/')) {
    document.querySelectorAll('.skills-home').forEach(link => { link.href = '../../main-site/'; });
  }
  $('#title').textContent = `${skill}: ${titles[skill]} Skill Check`;
  $('#attempt').classList.toggle('context-check', (contextCheck && !p2Plot) || graphToPolynomialCheck);
  $('#attempt').classList.toggle('p6-check', graphToPolynomialCheck);
  $('#context-graph').hidden = !contextCheck && !graphToPolynomialCheck;
  $('#p2-plot-controls').hidden = !p2Plot;
  $('#p2-directions').hidden = !p2Plot;
  $('#p2-plots').disabled = !p2Plot;
  if (p2Plot) {
    const graph = $('#context-graph');
    const submit = $('#submit-check');
    const graphColumn = document.createElement('div');
    graphColumn.className = 'p2-graph-column';
    workForm.classList.add('p2-work-form');
    graph.classList.add('p2-plot-workspace');
    $('#context-fields').after($('#p2-plot-controls'));
    submit.before(graphColumn);
    graphColumn.append(graph, submit);
  }
  $('#context-work').hidden = !contextCheck;
  $('#context-work').disabled = !contextCheck;
  $('#p8-work').hidden = !factoringCheck;
  $('#p7-work').hidden = !rootsCheck;
  $('#p7-work').disabled = !rootsCheck;
  $('#first-division').hidden = contextCheck || factoringCheck || rootsCheck;
  $('#factoring-work').hidden = !factorAndSolve;
  $('#factoring-work').disabled = !factorAndSolve;
  $('#factor-method').disabled = !factorAndSolve;
  $('#division-answers').hidden = factorAndSolve || contextCheck || factoringCheck || rootsCheck;
  $('#division-answers').disabled = $('#division-answers').hidden;
  $('#rational-root-work').hidden = skill !== 'P12';
  $('#rational-root-work').disabled = skill !== 'P12';
  $('#factor-count-help').textContent = skill === 'P11' ? ' Include the given factor in your count.' : '';
  if (factorAndSolve) {
    document.addEventListener('keydown', event => {
      if (event.key !== 'Tab' || event.altKey || event.ctrlKey || event.metaKey) return;
      const selectAnswer = ({ target }) => {
        if (target instanceof HTMLInputElement && target.form === workForm
          && (target.type === 'text' || target.type === 'number')) {
          target.select();
        }
      };
      // Capture Tab before the board moves focus, and also cover native Tab navigation.
      document.addEventListener('focusin', selectAnswer, { once: true });
      setTimeout(() => document.removeEventListener('focusin', selectAnswer), 0);
    }, { capture: true });
  }
  document.title = $('#title').textContent;
  profile = read(profileKey, null);
  if (!profile) {
    showSection('identity');
  } else {
    if (!validName(profile.firstName) || !validName(profile.lastName) || !periods.includes(profile.period) || profile.userId !== getDeviceId()) {
      throw new Error('Saved student information does not match this browser. Ask your teacher for help.');
    }
    draft = read(draftKey, null);
    const recorded = draft && read(attemptsKey, []).some(item => item.id === draft.id);
    if (recorded) {
      localStorage.removeItem(draftKey);
      draft = null;
    }
    if (draft && (!examples[skill][draft.exampleIndex]
      || draft.exampleKey !== exampleKey(examples[skill][draft.exampleIndex])
      || !remainingExampleIndices(skill, profile.userId, read(attemptsKey, [])).includes(draft.exampleIndex))) {
      localStorage.removeItem(draftKey);
      draft = null;
      dashboard();
      showError('Your unfinished check used a problem that is no longer available. Start a new check to continue.');
    } else if (draft) {
      showAttempt();
      syncPending();
    } else dashboard();
  }
} catch (error) {
  showError(`Unable to open the skill check: ${error.message}`);
}
