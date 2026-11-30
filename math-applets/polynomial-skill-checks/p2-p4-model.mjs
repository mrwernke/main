import { createFactoredProblem } from '../polynomial-factored-graphing/model.mjs?v=20261130p2p4';
import { createPolynomialProblem } from '../polynomial-features/model.mjs';
import { checkList } from '../polynomial-context-graphs/model.mjs?v=20261129contextrevisions';
import { parseNumber } from '../quadratic-graphing/model.mjs';

const identified = (skill, problems) => problems.map((problem, index) => ({ ...problem, id: `${skill}-set-${index + 1}` }));

export const earlyPolynomialAttempts = {
  P2: identified('p2', [
    { numerator: -1, denominator: 1, factors: [[-3, 1], [1, 1], [2, 1]] },
    { numerator: 1, denominator: 4, factors: [[-2, 2], [1, 1], [4, 1]] },
    { numerator: -1, denominator: 5, factors: [[-3, 1], [0, 3], [2, 1]] },
    { numerator: 1, denominator: 12, factors: [[-4, 1], [-1, 2], [3, 3]] },
  ].map(createFactoredProblem)),
  P3: identified('p3', [
    { roots: [-5, -1, 4], end: 1, boundary: 6 },
    { roots: [-6, -2, 2, 5], end: -1, boundary: 7 },
    { roots: [-5, -2, 1, 5], multiplicities: { 1: 2 }, end: -1, boundary: 7 },
    { roots: [-6, -4, -1, 2, 4, 6], end: 1, boundary: 7 },
  ].map(createPolynomialProblem)),
  P4: identified('p4', [
    { roots: [-5, -1, 3], end: -1, boundary: 5 },
    { roots: [-5, 2], multiplicities: { 2: 3 }, end: 1, boundary: 6 },
    { roots: [-6, -2, 1, 5], multiplicities: { '-2': 2 }, end: 1, boundary: 7 },
    { roots: [-5, -1, 5], multiplicities: { '-1': 2, 5: 3 }, end: -1, boundary: 8 },
  ].map(createPolynomialProblem)).map(problem => problem.id === 'p4-set-4'
    ? { ...problem, id: 'p4-set-4-v2', previousId: problem.id }
    : problem),
};

export function factoredEquation(problem) {
  const { numerator, denominator, factors } = problem;
  const coefficient = denominator === 1 ? (numerator === -1 ? '−' : String(numerator)) : `(${numerator}/${denominator})`;
  const terms = [...factors].sort(([left], [right]) => Number(right === 0) - Number(left === 0));
  return `f(x) = ${coefficient}${terms.map(([root, power]) => {
    const base = root === 0 ? 'x' : `(x ${root < 0 ? '+' : '−'} ${Math.abs(root)})`;
    return base + ['', '', '²', '³'][power];
  }).join('')}`.replaceAll('-', '−');
}

const trueFalse = [['true', 'True'], ['false', 'False']];
const yesNo = [['yes', 'Yes'], ['no', 'No']];
const limits = [['up', '+∞'], ['down', '−∞']];
const upOrDown = value => value > 0 ? 'up' : 'down';
const yesOrNo = value => value ? 'yes' : 'no';
const number = (id, label, expected) => ({
  id, label, compact: true, check: value => checkList([value], [expected]),
});
const list = (id, label, expected) => ({
  id, label, check: value => checkList(value.split(','), expected),
});
const choice = (id, label, expected, options) => ({
  id, label, options, compact: options.every(([, text]) => text.length <= 11), check: value => value === expected,
});

export const maxExtremaEntries = 8;

function gradeExtrema(answers, visible, id, countField, expected) {
  const count = visible ? Number(answers[countField]) : 0;
  const matched = new Set();
  const near = (value, coordinate) => Math.abs(value - coordinate) <= 0.3 + 1e-9;
  if (Number.isInteger(count) && count > 0 && count <= maxExtremaEntries) {
    for (let index = 0; index < count; index++) {
      const x = parseNumber(answers[`${id}-${index}-x`] ?? '');
      const y = parseNumber(answers[`${id}-${index}-y`] ?? '');
      const match = expected.findIndex((point, position) => !matched.has(position) && near(x, point.x) && near(y, point.y));
      if (match !== -1) matched.add(match);
    }
  }
  return expected.map((_, index) => matched.has(index));
}

export function readP2Plots(value) {
  try {
    const parsed = JSON.parse(value || '{}');
    return Object.fromEntries(['y', 'zeros'].map(kind => [
      kind, Array.isArray(parsed?.[kind]) ? parsed[kind].filter(point => Array.isArray(point)
        && point.length === 2 && point.every(Number.isFinite)).slice(0, 10) : [],
    ]));
  } catch {
    return readP2Plots('');
  }
}

function matchPlots(points, targets, matches) {
  const remaining = [...targets];
  let errors = 0;
  for (const point of points) {
    const index = remaining.findIndex(target => matches(point, target));
    if (index === -1) errors++;
    else remaining.splice(index, 1);
  }
  const correct = targets.length - remaining.length - errors;
  return targets.map((_, index) => index < correct);
}

function gradeP2Plots(problem, answers) {
  const plot = readP2Plots(answers['p2-plots']);
  const { roots, yIntercept, leftEnd, rightEnd, interiorTurns } = problem;
  const yCorrect = plot.y.some(([x, y]) => x === 0 && y === yIntercept);
  const zerosCorrect = matchPlots(plot.zeros, roots, ([x, y], target) => x === target && y === 0);
  return [
    yCorrect, ...zerosCorrect,
    answers['p2-left-end'] === upOrDown(leftEnd),
    answers['p2-right-end'] === upOrDown(rightEnd),
    ...interiorTurns.map(({ y }, index) => answers[`p2-turn-${index}`] === upOrDown(y)),
  ];
}

function p2Questions(problem) {
  const { degree, roots, counts, yIntercept } = problem;
  return {
    note: 'Use the factored form to answer the questions and plot your graph. List each distinct zero once.',
    final: [
      number('degree', 'Degree', degree),
      number('max-turns', 'Maximum possible turns', degree - 1),
      number('y-intercept', 'y-coordinate of the y-intercept', yIntercept),
      ...(counts.double || counts.triple ? [
        number('double-count', 'How many double roots?', counts.double),
        number('triple-count', 'How many triple roots?', counts.triple),
      ] : []),
      list('zeros', 'Distinct zeros, separated by commas', roots),
      { grade: answers => gradeP2Plots(problem, answers) },
    ],
  };
}

function p3Questions(problem) {
  const { roots, range, extrema } = problem;
  const rangeQuestions = [
    choice('range-symbol', 'Range inequality symbol in y ___ boundary', range?.symbol, [
      ['>', '>'], ['≥', '≥'], ['<', '<'], ['≤', '≤'],
    ]),
    number('range-boundary', 'Range boundary', range?.boundary),
  ].map(question => ({ ...question, when: ['range-all', 'false'], ...(range ? {} : { check: undefined }) }));
  const extremaQuestions = ['global', 'local'].flatMap(scope => {
    const points = extrema[scope];
    const id = `${scope}-extrema`;
    const countField = `${scope}-count`;
    const when = [`has-${scope}`, 'yes'];
    return [
      choice(`has-${scope}`, scope === 'global' ? 'Are there any global extrema?' : 'Are there any other local extrema?',
        yesOrNo(points.length), yesNo),
      {
        ...number(countField, `How many ${scope} extrema?`, points.length),
        when, max: maxExtremaEntries,
        ...(points.length ? {} : { check: undefined }),
      },
      {
        id, label: `Ordered pairs for ${scope} extrema`, when, pairCount: countField,
        grade: (answers, visible) => gradeExtrema(answers, visible, id, countField, points),
      },
    ];
  });
  return {
    note: 'Use the complete graph, including the arrows. Estimate each extremum as an ordered pair. Each coordinate can be within 0.3 of the graph value.',
    final: [
      choice('domain-all', 'The domain is all real numbers.', 'true', trueFalse),
      choice('range-all', 'The range is all real numbers.', range ? 'false' : 'true', trueFalse),
      ...rangeQuestions,
      number('zero-count', 'How many distinct zeros are there?', roots.length),
      list('zeros', 'Zeros, separated by commas', roots),
      ...extremaQuestions,
    ],
  };
}

function p4Questions(problem) {
  const { roots, multiplicities, extrema, degree, leftEnd, rightEnd } = problem;
  const allSingle = !Object.values(multiplicities).some(power => power > 1);
  const repeated = [[2, 'double'], [3, 'triple']].flatMap(([power, type]) => {
    const coordinates = roots.filter(root => multiplicities[root] === power);
    return [
      {
        ...choice(`has-${type}`, `Are there any ${type} roots?`, yesOrNo(coordinates.length), yesNo),
        when: ['all-single', 'no'],
        ...(allSingle ? { check: undefined } : {}),
      },
      {
        ...list(`${type}-roots`, `x-coordinates of ${type} roots, separated by commas`, coordinates),
        when: ['all-single', 'no', `has-${type}`, 'yes'],
        ...(coordinates.length ? {} : { check: undefined }),
      },
    ];
  });
  const turns = extrema.global.length + extrema.local.length
    + 2 * roots.filter(root => multiplicities[root] === 3).length;
  return {
    note: 'Find the least degree consistent with the graph. Count a triple root as two turns for this exercise.',
    final: [
      number('turns', 'Number of turns', turns),
      number('degree', 'Degree', degree),
      choice('all-single', 'Are all the roots shown single?', yesOrNo(allSingle), yesNo),
      ...repeated,
      choice('leading-sign', 'Leading coefficient sign', rightEnd > 0 ? 'positive' : 'negative', [
        ['positive', 'Positive'], ['negative', 'Negative'],
      ]),
      choice('left-end', 'As x → −∞, y →', upOrDown(leftEnd), limits),
      choice('right-end', 'As x → +∞, y →', upOrDown(rightEnd), limits),
    ],
  };
}

export const earlyPolynomialQuestions = { P2: p2Questions, P3: p3Questions, P4: p4Questions };
