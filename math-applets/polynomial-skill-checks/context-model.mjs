import { checkList, checkPoints, displayValue, evaluate, formatList, localExtrema, minimumDegree } from '../polynomial-context-graphs/model.mjs?v=20261129contextrevisions';
import { shiftedExample, withGraphSolutions } from '../polynomial-graph-solutions/model.mjs?v=20261130p5check';

export const graphSolutionAttempts = [
  shiftedExample({ roots: [-4, 0, 4], end: 1, boundary: 2.5 }, 4.5),
  shiftedExample({ roots: [-6, -2, 1, 5], end: -1, boundary: 6 }, 0),
  shiftedExample({ roots: [-5, -2, 6], complexPair: { real: 3, imaginary: 1 }, end: 1, boundary: 7 }, 0),
  shiftedExample({ roots: [-6, -4, -1, 2, 4, 6], end: 1, boundary: 7 }, 0),
].map(example => ({ ...withGraphSolutions(example), id: `p5-degree-${example.degree}` }));

const profitIntercepts = [1.5, 23, 56, 76, 91, 99];
const groundTime = 0.58506603496203;

export const contextExamples = [
  {
    id: 'market-profit', title: 'Market stall profit',
    scenario: 'A market stall tracks its cumulative profit for 100 days. Negative profit means the stall has spent more than it has earned.',
    xLabel: 'Time (days)', xUnit: 'days', yLabel: 'Profit (dollars)', yUnit: 'dollars',
    ySubject: 'the stall’s cumulative profit',
    xScale: 100, xOffset: 0, yScale: -1e6,
    factors: profitIntercepts.map(day => [day / 100, day === 23 ? 3 : 1]),
    xMax: 100, yMin: -80, yMax: 80, xStep: 10, yStep: 20, labelPoints: true, rounded: true,
    xIntercepts: profitIntercepts, yIntercept: -70, stationaryInflections: [23],
    globalMax: { value: 61.2, times: [5.823264034258683] }, globalMin: { value: -70, times: [0] },
    localMax: [5.823264034258683, 66.61123550329728, 95.95669458754736],
    localMin: [44.75654547922426, 84.28976039567243],
    directionTime: 60, trend: 'increasing', leftEnd: -1, rightEnd: -1,
  },
  {
    id: 'pond-level', title: 'Pond level during a gate test',
    scenario: 'For 6 days, park staff monitor a pond while testing its outlet gate. The graph shows the water level relative to a reference mark. Negative values are below the mark.',
    xLabel: 'Time (days)', xUnit: 'days', yLabel: 'Level relative to mark (cm)', yUnit: 'centimeters',
    ySubject: 'the water level relative to the reference mark',
    xScale: 1, xOffset: -4, coefficients: [-1, 0, 10, 0, -9],
    xMax: 6, yMin: -120, yMax: 40, xStep: 1, yStep: 20, labelPoints: true, rounded: true,
    xIntercepts: [1, 3, 5], yIntercept: -105,
    globalMax: { value: 16, times: [4 - Math.sqrt(5)] }, globalMin: { value: -105, times: [0] },
    localMax: [4 - Math.sqrt(5)], localMin: [4], directionTime: 5, trend: 'increasing', leftEnd: -1, rightEnd: -1,
  },
  {
    id: 'roller-coaster-height', title: 'Roller-coaster height',
    scenario: 'A sensor records the height of a roller-coaster car during a 12-second section of the ride. A height of zero means the car is at ground level.',
    xLabel: 'Time (seconds)', xUnit: 'seconds', yLabel: 'Height (meters)', yUnit: 'meters',
    ySubject: 'the height of the roller-coaster car',
    xScale: 6, xOffset: -1, coefficients: [-960, 0, 1680, 0, -840, 0, 111, 20.410390086229054],
    xMax: 12, yMin: 0, yMax: 45, xStep: 1, yStep: 5, labelPoints: true, rounded: true,
    xIntercepts: [groundTime], yIntercept: 29.4,
    globalMax: { value: 40.8, times: [11.41493396503797] }, globalMin: { value: 0, times: [groundTime] },
    localMax: [2.289240006680091, 7.381575342228791, 11.41493396503797],
    localMin: [groundTime, 4.618424657771209, 9.71075999331991],
    directionTime: 6, trend: 'increasing', leftEnd: 1, rightEnd: -1,
  },
];

const question = (id, label, check, options) => ({ id, label, check, options });
const numeric = (id, label, expected) => question(id, label, value => checkList([value], [expected]));
const choice = (id, label, expected, options) => question(id, label, value => value === expected, options);

function points(id, label, expected) {
  return question(id, label, value => {
    const text = value.trim();
    if (!expected.length) return /^none$/i.test(text);
    if (!/^\([^()]+\)(?:\s*,\s*\([^()]+\))*$/.test(text)) return false;
    const pairs = [...text.matchAll(/\(([^()]+)\)/g)].map(([, pair]) => pair.split(','));
    return checkPoints(pairs, expected);
  });
}

export function contextQuestions(skill, problem) {
  if (skill === 'P5') return {
    note: 'Use the least degree consistent with the graph. Count real and non-real complex zeros separately.',
    final: [
      numeric('turns', 'Number of turns', problem.turningXs.length),
      numeric('degree', 'Degree', problem.degree),
      numeric('real-zeros', 'Number of real zeros', problem.roots.length),
      numeric('complex-zeros', 'Number of non-real complex zeros', problem.nonrealZeros),
    ],
  };
  const { xUnit, yUnit, ySubject, xIntercepts, xMax, globalMin, globalMax } = problem;
  const interceptValues = xIntercepts.map(x => displayValue(problem, x));
  const interceptTimes = formatList(interceptValues);
  if (skill === 'P13') return {
    note: 'Include intercepts at the endpoints of the graph.',
    final: [
      question('x-intercepts', `x-intercept times in ${xUnit}, separated by commas`,
        value => checkList(value.split(','), interceptValues)),
      numeric('y-intercept', `y-intercept in ${yUnit}`, problem.yIntercept),
      choice('x-meaning', 'What do the x-intercepts tell you?', 'target', [
        ['target', `At ${interceptTimes} ${xUnit}, ${ySubject} is 0 ${yUnit}.`],
        ['start', `At time 0 ${xUnit}, ${ySubject} is 0 ${yUnit}.`],
        ['max', `At ${interceptTimes} ${xUnit}, ${ySubject} reaches its greatest value.`],
      ]),
      choice('y-meaning', 'What does the y-intercept tell you?', 'start', [
        ['last', `At ${xMax} ${xUnit}, ${ySubject} is ${problem.yIntercept} ${yUnit}.`],
        ['zero', `From 0 to ${xMax} ${xUnit}, ${ySubject} stays at ${problem.yIntercept} ${yUnit}.`],
        ['start', `At time 0 ${xUnit}, ${ySubject} is ${problem.yIntercept} ${yUnit}.`],
      ]),
    ],
  };
  if (skill === 'P14') {
    const local = localExtrema(problem);
    const coordinates = times => times.map(x => [displayValue(problem, x), displayValue(problem, evaluate(problem, x))]);
    return {
      note: 'Enter ordered pairs such as (2, 5). Separate multiple pairs with commas or enter none. Include endpoints when they qualify as local extrema. List global extrema only in the global boxes.',
      final: [
        points('global-max', 'Global maximum', coordinates(globalMax.times)),
        points('global-min', 'Global minimum', coordinates(globalMin.times)),
        points('local-max', 'Local maxima', coordinates(local.maxima)),
        points('local-min', 'Local minima', coordinates(local.minima)),
        choice('max-meaning', 'What does the global maximum tell you?', 'greatest', [
          ['longest', 'The last time shown in the graph.'],
          ['greatest', `When ${ySubject} reached its greatest value, and what that value was.`],
          ['zero', `When ${ySubject} reached zero.`],
        ]),
        choice('min-meaning', 'What does the global minimum tell you?', 'least', [
          ['least', `When ${ySubject} reached its least value, and what that value was.`],
          ['first', 'The first time shown in the graph.'],
          ['zero', `When ${ySubject} reached zero.`],
        ]),
        choice('trend', `At ${problem.directionTime} ${xUnit}, how is ${ySubject} changing?`, problem.trend, [
          ['increasing', 'Increasing'], ['decreasing', 'Decreasing'],
        ]),
      ],
    };
  }
  if (skill === 'P15') return {
    note: 'Use the part of the graph shown to find the domain and range.',
    final: [
      numeric('domain-min', `Least input (${xUnit})`, 0),
      numeric('domain-max', `Greatest input (${xUnit})`, xMax),
      numeric('range-min', `Least output (${yUnit})`, globalMin.value),
      numeric('range-max', `Greatest output (${yUnit})`, globalMax.value),
      choice('domain-inclusion', 'Which bounds belong to the domain?', 'both', [
        ['neither', 'Neither bound'], ['left', 'Only the lower bound'], ['right', 'Only the upper bound'], ['both', 'Both bounds'],
      ]),
      choice('range-inclusion', 'Which bounds belong to the range?', 'both', [
        ['neither', 'Neither bound'], ['both', 'Both bounds'], ['left', 'Only the lower bound'], ['right', 'Only the upper bound'],
      ]),
      choice('domain-meaning', 'What does the domain describe?', 'time', [
        ['time', 'All the times in the situation.'], ['output', `All the values of ${ySubject}.`],
      ]),
      choice('range-meaning', 'What does the range describe?', 'output', [
        ['time', 'All the times in the situation.'], ['output', `All the values of ${ySubject}.`],
      ]),
    ],
  };
  return {
    note: `For this question, assume the left end goes ${problem.leftEnd > 0 ? 'up' : 'down'} and the right end goes ${problem.rightEnd > 0 ? 'up' : 'down'} beyond the interval shown.`
      + (problem.stationaryInflections ? ` The flat crossing at ${formatList(problem.stationaryInflections)} ${xUnit} is a triple root.` : ''),
    final: [
      numeric('degree', 'What is the least possible degree?', minimumDegree(problem)),
      choice('leading', 'What is the sign of the leading coefficient?', problem.rightEnd > 0 ? 'positive' : 'negative', [
        ['positive', 'Positive'], ['negative', 'Negative'],
      ]),
    ],
  };
}
