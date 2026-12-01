import test from 'node:test';
import assert from 'node:assert/strict';
import { exampleKey, examples, gradeContext, gradeFactoring, gradeGivenFactor, gradeLong, gradeRationalRoots, gradeRootsToPolynomial, gradeSynthetic, normalizeName, remainingExampleIndices, validName } from './model.mjs';
import { polynomialText } from '../polynomial-long-division/model.mjs';
import { examples as syntheticExamples } from '../polynomial-synthetic-division/model.mjs';
import { continuedTrial } from '../polynomial-rational-roots/algebraic.mjs';
import { fractionText } from '../polynomial-rational-roots/model.mjs';
import { displayValue, evaluate } from '../polynomial-context-graphs/model.mjs';
import { factoredEquation } from './p2-p4-model.mjs';

test('P2 grades graph marks and answers, while P3 and P4 grade applicable answer fields', () => {
  const totals = { P2: [12, 14, 14, 14], P3: [9, 13, 11, 15], P4: [6, 9, 9, 10] };
  const score = (skill, example, answers, total) => assert.deepEqual(gradeContext(skill, example, answers), {
    processCorrect: 0, processTotal: 0, finalCorrect: total, finalTotal: total, score: 1,
  });
  const direction = value => value > 0 ? 'up' : 'down';
  examples.P2.forEach((example, index) => {
    const formula = factoredEquation(example);
    assert.match(formula, /^f\(x\) = /);
    const answers = {
      degree: String(example.degree), 'max-turns': String(example.degree - 1), 'y-intercept': String(example.yIntercept),
      'double-count': String(example.counts.double), 'triple-count': String(example.counts.triple),
      zeros: example.roots.toReversed().join(', '),
      'p2-left-end': direction(example.leftEnd), 'p2-right-end': direction(example.rightEnd),
    };
    example.interiorTurns.forEach(({ y }, index) => { answers[`p2-turn-${index}`] = direction(y); });
    const plots = {
      y: [[0, example.yIntercept]],
      zeros: example.roots.map(root => [root, 0]).reverse(),
    };
    answers['p2-plots'] = JSON.stringify(plots);
    score('P2', example, answers, totals.P2[index]);
    const wrong = { ...plots, zeros: [...plots.zeros, [9, 0]] };
    assert.equal(gradeContext('P2', example, {
      ...answers, 'p2-plots': JSON.stringify(wrong), 'p2-right-end': direction(-example.rightEnd),
      'p2-turn-0': direction(-example.interiorTurns[0].y),
    }).finalCorrect, totals.P2[index] - 3);
  });
  examples.P3.forEach((example, index) => {
    const answers = {
      'domain-all': 'true', 'range-all': example.range ? 'false' : 'true',
      'range-symbol': example.range?.symbol, 'range-boundary': String(example.range?.boundary),
      'zero-count': String(example.roots.length), zeros: example.roots.join(', '),
    };
    for (const scope of ['global', 'local']) {
      answers[`has-${scope}`] = example.extrema[scope].length ? 'yes' : 'no';
      answers[`${scope}-count`] = String(example.extrema[scope].length);
      example.extrema[scope].toReversed().forEach(({ x, y }, position) => {
        answers[`${scope}-extrema-${position}-x`] = String(x + 0.3);
        answers[`${scope}-extrema-${position}-y`] = String(y - 0.3);
      });
    }
    score('P3', example, answers, totals.P3[index]);
    if (example.range) assert.equal(gradeContext('P3', example, { ...answers, 'range-all': 'true' }).finalCorrect, totals.P3[index] - 3);
    const lastLocal = example.extrema.local.at(-1);
    for (const axis of ['x', 'y']) {
      const outsideTolerance = { ...answers, [`local-extrema-0-${axis}`]: String(lastLocal[axis] + 0.301) };
      assert.equal(gradeContext('P3', example, outsideTolerance).finalCorrect, totals.P3[index] - 1);
    }
  });
  examples.P4.forEach((example, index) => {
    const doubles = example.roots.filter(x => example.multiplicities[x] === 2);
    const triples = example.roots.filter(x => example.multiplicities[x] === 3);
    const answers = {
      turns: String(example.degree - 1), degree: String(example.degree),
      'all-single': doubles.length || triples.length ? 'no' : 'yes',
      'has-double': doubles.length ? 'yes' : 'no', 'double-roots': doubles.join(', '),
      'has-triple': triples.length ? 'yes' : 'no', 'triple-roots': triples.join(', '),
      'leading-sign': example.rightEnd > 0 ? 'positive' : 'negative',
      'left-end': direction(example.leftEnd), 'right-end': direction(example.rightEnd),
    };
    score('P4', example, answers, totals.P4[index]);
  });
  const revised = examples.P4.find(example => example.previousId === 'p4-set-4');
  assert.equal(revised.multiplicities[5], 3);
  assert.ok(revised.extrema.local.some(({ x, y, kind }) => x > -1 && x < 5 && y > 2 && kind === 'Max'));
});

test('P5 asks the practice questions for four graphs with two non-real pairs', () => {
  assert.deepEqual(examples.P5.map(({ degree, turningXs, roots, nonrealZeros }) =>
    [degree, turningXs.length, roots.length, nonrealZeros]), [
    [3, 2, 1, 2], [4, 3, 4, 0], [5, 4, 3, 2], [6, 5, 6, 0],
  ]);
  for (const problem of examples.P5) {
    for (const x of problem.roots) assert.ok(problem.evaluate(x - 0.01) * problem.evaluate(x + 0.01) < 0);
    for (const x of problem.turningXs) {
      const y = problem.evaluate(x);
      assert.ok(Math.abs(y) < 10);
      assert.ok((y - problem.evaluate(x - 0.01)) * (y - problem.evaluate(x + 0.01)) > 0);
    }
    const answers = {
      turns: String(problem.turningXs.length), degree: String(problem.degree),
      'real-zeros': String(problem.roots.length), 'complex-zeros': String(problem.nonrealZeros),
    };
    assert.deepEqual(gradeContext('P5', problem, answers), {
      processCorrect: 0, processTotal: 0, finalCorrect: 4, finalTotal: 4, score: 1,
    });
    assert.equal(gradeContext('P5', problem, { ...answers, 'complex-zeros': '' }).score, 0.75);
  }
});

test('P6 provides five readable cubic graphs and shares the P7 grading workflow', () => {
  assert.equal(examples.P6.length, 5);
  assert.equal(examples.P6.filter(example => example.roots.includes(0)).length, 1);
  assert.equal(examples.P6.filter(example => Object.values(example.multiplicities).includes(2)).length, 1);
  const key = [
    [['x+2', 'x', 'x-3'], [2, -2, -12, 0]],
    [['x+4', 'x+1', 'x-2'], [-2, -6, 12, 16]],
    [['x-1', 'x+2'], [3, 9, 0, -12]],
    [['x+3', 'x+1', 'x-1'], [-1, -3, 1, 3]],
    [['x+1', 'x-2', 'x-4'], [2, -10, 4, 16]],
  ];
  examples.P6.forEach((example, index) => {
    const [factors, coefficients] = key[index];
    const { x, y } = example.labeledPoint;
    assert.equal(example.degree, 3);
    assert.ok(Math.abs(y) < example.bounds.yLimit && y !== 0);
    assert.ok(x > example.bounds.xMin && x < example.bounds.xMax);
    assert.equal(coefficients.reduce((value, coefficient) => value * x + coefficient, 0), y);
    const answers = { 'p7-a': String(example.a), 'p7-leading': String(example.a), 'p7-degree': '3' };
    factors.forEach((factor, position) => { answers[`p7-factor-${position}`] = factor; });
    coefficients.forEach((coefficient, position) => { answers[`p7-coefficient-${3 - position}`] = String(coefficient); });
    assert.equal(gradeRootsToPolynomial(example, answers).score, 1);
  });
});

test('P7 grades factors, a, degree, and each standard-form coefficient for five cubic attempts', () => {
  assert.deepEqual(examples.P7.map(example => example.a), [-1, 4, 2, -3, -2]);
  assert.equal(examples.P7.filter(example => example.labeledPoint.x !== 0).length, 3);
  assert.equal(examples.P7.filter(example => example.roots.includes(0)).length, 1);
  assert.equal(examples.P7.filter(example => Object.values(example.multiplicities).includes(2)).length, 1);
  const answers = [
    { factors: ['x-2', 'x', 'x+3'], coefficients: [-1, -1, 6, 0] },
    { factors: ['x-1', 'x+2', 'x-3'], coefficients: [4, -8, -20, 24] },
    { factors: ['x+1', '(x-2)^2'], coefficients: [2, -6, 0, 8] },
    { factors: ['x+2', 'x+1', 'x-2'], coefficients: [-3, -3, 12, 12] },
    { factors: ['x+4', 'x-2', 'x-1'], coefficients: [-2, -2, 20, -16] },
  ];
  examples.P7.forEach((example, index) => {
    const { factors, coefficients } = answers[index];
    const entered = { 'p7-a': String(example.a), 'p7-leading': String(example.a), 'p7-degree': '3' };
    factors.forEach((factor, position) => { entered[`p7-factor-${position}`] = factor; });
    coefficients.forEach((coefficient, position) => { entered[`p7-coefficient-${3 - position}`] = String(coefficient); });
    const { x, y } = example.labeledPoint;
    assert.notEqual(y, 0);
    assert.equal(coefficients.reduce((value, coefficient) => value * x + coefficient, 0), y);
    const result = gradeRootsToPolynomial(example, entered);
    assert.equal(result.score, 1);
    assert.equal(gradeRootsToPolynomial(example, { ...entered, 'p7-coefficient-0': '' }).finalCorrect, 3);
    assert.equal(gradeRootsToPolynomial(example, { ...entered, 'p7-degree': '4' }).processCorrect,
      result.processTotal - 1);
  });
});

test('P8 has four distinct sets with one GCF, grouping, and quadratic form problem each', () => {
  assert.equal(examples.P8.length, 4);
  const problems = examples.P8.flatMap(attempt => attempt.problems);
  assert.equal(new Set(problems.map(problem => problem.dividend.join(','))).size, 12);
  assert.deepEqual(examples.P8[2].problems[1].solutions, ['3', '2i', '-2i']);
  assert.deepEqual(remainingExampleIndices('P8', 'u_1', [
    { skill: 'P8', userId: 'u_1', exampleKey: 'p8-set-3' },
  ]), [0, 1, 3]);
  for (const attempt of examples.P8) {
    const [gcf, grouping, quadraticForm] = attempt.problems;
    assert.deepEqual(gcf.dividend.map(Math.sign).map(Math.abs), [1, 1, 0]);
    assert.equal(grouping.dividend.length, 4);
    assert.ok(grouping.dividend.every(value => value !== 0));
    assert.equal(quadraticForm.dividend.length, 5);
    assert.equal(quadraticForm.dividend[1], 0);
    assert.equal(quadraticForm.dividend[3], 0);
    const answers = {};
    attempt.problems.forEach((problem, index) => {
      answers[`p8-method-${index}`] = ['gcf', 'grouping', 'quadratic-form'][index];
      answers[`p8-factors-${index}`] = problem.factors.map(factor => `(${polynomialText(factor)})`).reverse().join(' * ');
      answers[`p8-roots-${index}`] = [...problem.solutions].reverse().join(', ');
    });
    assert.equal(gradeFactoring(attempt, answers).score, 1);
    assert.equal(gradeFactoring(attempt, {}).score, 0);
  }
  const result = gradeFactoring(examples.P8[0], {
    'p8-factors-0': '5x(x-3)', 'p8-roots-0': 'x=0, x=3',
    'p8-factors-1': '(x^2-9)(x+2)', 'p8-roots-1': '-3, 3, -2',
    'p8-factors-2': '(x-2)(x+2)(x^2+1)', 'p8-roots-2': '2,-2,1i,-1i',
  });
  assert.equal(result.processCorrect, 2);
  assert.equal(result.finalCorrect, 3);
  assert.equal(gradeFactoring(examples.P8[0], {
    'p8-method-0': 'gcf', 'p8-method-1': 'grouping', 'p8-method-2': 'quadratic-form',
    'p8-factors-0': '5x(x-3) = 0',
    'p8-factors-1': '(x+3), (x-3), (x+2)',
    'p8-factors-2': '(x-2)(x+2)(x^2+1) = 0',
  }).processCorrect, 5);
  assert.equal(gradeFactoring(examples.P8[0], {
    'p8-factors-0': '5x, x-3',
    'p8-factors-1': '(x+3)x-3(x+2)',
    'p8-factors-2': '(x-2)(x+2)(x^2+1) = 1',
  }).processCorrect, 0);
});

test('P9 check examples are cubic or quartic divided by a monic linear polynomial', () => {
  assert.equal(examples.P9.length, 5);
  assert.equal(new Set(examples.P9.map(example =>
    `${example.dividend.join(',')}|${example.divisor.join(',')}`)).size, 5);
  for (const example of examples.P9) {
    assert.ok([3, 4].includes(example.dividend.length - 1));
    assert.equal(example.divisor.length, 2);
    assert.equal(example.divisor[0], 1);
  }
});

test('P10 check examples are five cubic or quartic polynomials with no missing terms', () => {
  assert.equal(examples.P10.length, 5);
  assert.equal(new Set(examples.P10.map(example =>
    `${example.dividend.join(',')}|${example.divisor.join(',')}`)).size, 5);
  for (const example of examples.P10) {
    assert.ok([3, 4].includes(example.dividend.length - 1));
    assert.ok(Number.isInteger(example.root));
    assert.equal(example.remainder, 0);
    assert.ok(example.dividend.every(coefficient => coefficient !== 0));
    assert.ok(example.quotient.every(coefficient => coefficient !== 0));
  }
});

test('complete correct work earns one on every division example', () => {
  for (const example of examples.P9) {
    const answers = {
      rounds: example.rounds.map(round => ({
        term: polynomialText(round.term), product: polynomialText(round.product),
        subtraction: polynomialText(round.subtraction), broughtDown: polynomialText(round.broughtDown),
      })),
      quotient: polynomialText(example.quotient), remainder: polynomialText(example.remainder),
      divisor: polynomialText(example.divisor),
    };
    assert.equal(gradeLong(example, answers).score, 1);
    assert.equal(gradeLong(example, { ...answers, divisor: 'x^2' }).finalCorrect, 1);
  }
  for (const example of examples.P10) {
    const answers = {
      coefficients: example.dividend.map(String), root: example.rootText,
      products: example.products.map(String), results: example.results.map(String),
      quotient: polynomialText(example.quotient), remainder: String(example.remainder),
      divisor: polynomialText(example.divisor),
    };
    assert.equal(gradeSynthetic(example, answers).score, 1);
    assert.equal(gradeSynthetic(example, { ...answers, divisor: 'x^2' }).finalCorrect, 1);
  }
});

test('each skill keeps cycling through unused problems for the same student', () => {
  const history = [];
  for (const [skill, bank] of Object.entries(examples)) {
    const indices = bank.map((_, index) => index);
    for (let cycle = 0; cycle < 3; cycle++) {
      const order = cycle === 1 ? [...indices].reverse() : indices;
      for (const [position, index] of order.entries()) {
        assert.deepEqual(remainingExampleIndices(skill, 'u_1', history),
          order.slice(position).toSorted((a, b) => a - b));
        history.push({ skill, userId: 'u_1', exampleKey: exampleKey(bank[index]), synced: false });
      }
      assert.deepEqual(remainingExampleIndices(skill, 'u_1', history), indices);
    }
    assert.deepEqual(remainingExampleIndices(skill, 'u_2', history), indices);
  }
});

test('P13–P16 share three contexts and grade their own question sets', () => {
  const keys = [
    { x: '99, 91, 76, 56, 23, 1.5', y: '-70', maximum: '(5.8, 61.2)', minimum: '(0, -70)', localMax: '(66.6, 42.5), (96, 44.1)', localMin: '(44.8, -39.3), (84.3, -44.1), (100, -42.7)', trend: 'increasing', turns: '5', degree: '8', leading: 'negative' },
    { x: '5, 1, 3', y: '-105', maximum: '(1.8, 16)', minimum: '(0, -105)', localMax: '(6, 15)', localMin: '(4, -9)', trend: 'increasing', turns: '2', degree: '4', leading: 'negative' },
    { x: '0.6', y: '29.4', maximum: '(11.4, 40.8)', minimum: '(0.6, 0)', localMax: '(0, 29.4), (2.3, 31.7), (7.4, 36.8)', localMin: '(4.6, 4.1), (9.7, 9.1), (12, 11.4)', trend: 'increasing', turns: '6', degree: '7', leading: 'negative' },
  ];
  const bank = examples.P13;
  assert.equal(new Set(bank.map(exampleKey)).size, 3);
  for (const skill of ['P14', 'P15', 'P16']) assert.equal(examples[skill], bank);
  const attempted = [{ skill: 'P13', userId: 'u_1', exampleKey: exampleKey(bank[0]) }];
  assert.deepEqual(remainingExampleIndices('P13', 'u_1', attempted), [1, 2]);
  assert.deepEqual(remainingExampleIndices('P14', 'u_1', attempted), [0, 1, 2]);
  bank.forEach((problem, index) => {
    const key = keys[index];
    for (const root of problem.xIntercepts) assert.ok(Math.abs(evaluate(problem, root)) < 1e-8);
    assert.equal(displayValue(problem, evaluate(problem, 0)), Number(key.y));
    const p13 = gradeContext('P13', problem, {
      'x-intercepts': key.x, 'y-intercept': key.y,
      'x-meaning': 'target', 'y-meaning': 'start',
    });
    const p14 = gradeContext('P14', problem, {
      'global-max': key.maximum, 'global-min': key.minimum, 'local-max': key.localMax, 'local-min': key.localMin,
      'max-meaning': 'greatest', 'min-meaning': 'least', trend: key.trend,
    });
    const range = {
      'domain-min': '0', 'domain-max': String(problem.xMax),
      'range-min': String(problem.globalMin.value), 'range-max': String(problem.globalMax.value),
      'domain-inclusion': 'both', 'range-inclusion': 'both', 'domain-meaning': 'time', 'range-meaning': 'output',
    };
    const p15 = gradeContext('P15', problem, range);
    const p16 = gradeContext('P16', problem, { degree: key.degree, leading: key.leading });
    [p13, p14, p15, p16].forEach((grade, index) => {
      const total = [4, 7, 8, 2][index];
      assert.deepEqual(grade, { processCorrect: 0, processTotal: 0, finalCorrect: total, finalTotal: total, score: 1 });
    });
    assert.equal(gradeContext('P15', problem, { ...range, 'domain-inclusion': 'neither' }).score, 7 / 8);
    for (const skill of ['P13', 'P14', 'P15', 'P16']) assert.equal(gradeContext(skill, problem, {}).score, 0);
  });
});

test('profit crosses at a triple root and roller-coaster height touches at a double root', () => {
  const [profit, , coaster] = examples.P13;
  const [triple] = profit.stationaryInflections;
  const [double] = coaster.xIntercepts;
  assert.equal(profit.factors.reduce((degree, [, multiplicity]) => degree + multiplicity, 0), 8);
  assert.equal(coaster.coefficients.length - 1, 7);
  assert.ok(evaluate(profit, triple - 0.1) * evaluate(profit, triple + 0.1) < 0);
  assert.ok(Math.abs(evaluate(profit, triple + 0.1) / evaluate(profit, triple + 0.05) - 8) < 0.1);
  assert.ok(evaluate(coaster, double - 0.01) > 0 && evaluate(coaster, double + 0.01) > 0);
  assert.ok(Math.abs(evaluate(coaster, double + 0.01) / evaluate(coaster, double + 0.005) - 4) < 0.1);
});

test('legacy attempts match their problem even if the bank order or P11 prompt changed', () => {
  for (const skill of ['P9', 'P10', 'P11']) {
    const example = examples[skill][2];
    const polynomial = polynomialText(example.dividend);
    const problem = skill === 'P11' ? `${polynomial} = 0. A factor is given.`
      : `(${polynomial}) ÷ (${polynomialText(example.divisor)})`;
    const history = [{ skill, userId: 'u_1', exampleIndex: 0, problem }];
    assert.deepEqual(remainingExampleIndices(skill, 'u_1', history), [0, 1, 3, 4]);
    history[0].problem = '(x^8 + 9) ÷ (x + 1)';
    assert.deepEqual(remainingExampleIndices(skill, 'u_1', history), [0, 1, 2, 3, 4]);
  }
});

test('P11 has five distinct problems and grades factors and solutions in any order', () => {
  assert.equal(examples.P11.length, 5);
  assert.equal(new Set(examples.P11.map(example => example.dividend.join(','))).size, 5);
  assert.ok(examples.P11.every(example => example.dividend.length === 4));
  assert.deepEqual(examples.P11.map(example => example.solutions), [
    ['-2', '4i', '-4i'],
    ['3', 'sqrt(5)', '-sqrt(5)'],
    ['5', '2i', '-2i'],
    ['2', '-3+sqrt(2)', '-3-sqrt(2)'],
    ['2', '-1', '3/2'],
  ]);
  for (const example of examples.P11) {
    assert.equal(example.remainder, 0);
    const answers = {
      coefficients: example.dividend.map(String), root: example.rootText,
      products: example.products.map(String), results: example.results.map(String),
      factorCount: String(example.factors.length),
      rootCount: String(example.solutions.length),
      factors: example.factors.map(polynomialText).reverse(),
      solutions: example.solutions.slice().reverse(),
      realCount: String(example.realCount), complexCount: String(example.complexCount),
    };
    assert.equal(gradeGivenFactor(example, answers).score, 1);
    const incorrect = gradeGivenFactor(example, {
      ...answers, factors: answers.factors.map(() => answers.factors[0]),
      solutions: [...answers.solutions.slice(1), '99'],
    });
    assert.equal(incorrect.processCorrect, incorrect.processTotal - answers.factors.length + 1);
    assert.equal(incorrect.finalCorrect, 2);
    assert.equal(gradeGivenFactor(example, { ...answers, rootCount: '0' }).processCorrect,
      incorrect.processTotal - 1);
  }
});

test('P11 scores every editable cell of a used second division', () => {
  const example = examples.P11[4];
  const answers = {
    coefficients: example.dividend.map(String), root: example.rootText,
    products: example.products.map(String), results: example.results.map(String),
    factorCount: '3', rootCount: '3', factors: example.factors.map(polynomialText),
    solutions: example.solutions, realCount: '3', complexCount: '0',
  };
  const secondDivision = { root: '-1', products: ['-2', '3'], results: ['2', '-3', '0'] };
  const base = gradeGivenFactor(example, answers);
  const complete = gradeGivenFactor(example, { ...answers, secondDivision });
  assert.equal(complete.processTotal, base.processTotal + 6);
  assert.equal(complete.score, 1);
  assert.equal(gradeGivenFactor(example, { ...answers,
    secondDivision: { ...secondDivision, results: ['2', '', '1'] },
  }).processCorrect, complete.processTotal - 2);
});

test('P12 grades the complete signed candidate list and accepts any valid first rational root', () => {
  assert.equal(examples.P12.length, 5);
  assert.equal(new Set(examples.P12.map(exampleKey)).size, 5);
  assert.deepEqual(examples.P12.map(example => example.dividend.length - 1), [3, 4, 3, 4, 3]);
  assert.deepEqual(examples.P12.map(example => example.solutions), [
    ['4', '-2', '-1'],
    ['5', '2', '-2', '1'],
    ['-3', '2i', '-2i'],
    ['-1', '2', 'sqrt(3)', '-sqrt(3)'],
    ['2', '-1+sqrt(5)', '-1-sqrt(5)'],
  ]);
  for (const example of examples.P12) {
    const candidates = example.candidates.map(fractionText).reverse();
    const roots = example.factors.filter(factor => factor.length === 2)
      .map(([a, b]) => a === 1 ? String(-b) : `${-b}/${a}`);
    for (const root of roots) {
      const division = continuedTrial(example.dividend, root, 0);
      const answers = {
        candidates: candidates.map(candidate => `±${candidate}`).join(', '), candidateSign: 'both',
        coefficients: example.dividend.map(String), root, products: division.products, results: division.results,
        factorCount: String(example.factors.length), rootCount: String(example.solutions.length),
        factors: example.factors.map(polynomialText),
        solutions: example.solutions, realCount: String(example.realCount), complexCount: String(example.complexCount),
      };
      const correct = gradeRationalRoots(example, answers);
      assert.equal(correct.score, 1);
      for (const candidateSign of ['', 'positive', 'negative']) {
        assert.equal(gradeRationalRoots(example, { ...answers, candidateSign }).processCorrect, correct.processTotal - 1);
      }
      for (const sign of ['+-', '+/-', '+−']) {
        assert.equal(gradeRationalRoots(example, { ...answers, candidates: answers.candidates.replaceAll('±', sign) }).score, 1);
      }
      assert.equal(gradeRationalRoots(example, { ...answers, candidates: candidates.join(', ') }).score, 1);
      assert.equal(gradeRationalRoots(example, { ...answers, candidates: candidates.slice(1).join(', ') }).processCorrect,
        correct.processTotal - 1);
      assert.equal(gradeRationalRoots(example, { ...answers,
        candidates: candidates.flatMap(candidate => [candidate, `-${candidate}`]).join(', '),
      }).score, 1);
      const wrongRoot = continuedTrial(example.dividend, '100', 0);
      assert.equal(gradeRationalRoots(example, { ...answers,
        root: '100', products: wrongRoot.products, results: wrongRoot.results,
      }).processCorrect, correct.processTotal - 1);
    }
  }
});

test('long division awards follow-through after an incorrect product', () => {
  const answers = {
    rounds: [
      { term: 'x^2', product: 'x^3+4x^2', subtraction: '-3x^2', broughtDown: '-2x' },
      { term: '-3x', product: '-3x^2-9x', subtraction: '7x', broughtDown: '12' },
      { term: '7', product: '7x+21', subtraction: '-9' },
    ],
    quotient: 'x^2-3x+7', remainder: '-9', divisor: 'x+3',
  };
  const result = gradeLong(examples.P9[0], answers);
  assert.equal(result.processCorrect, result.processTotal - 1);
  assert.equal(result.finalCorrect, 2);
});

test('synthetic division awards follow-through and accepts recovery to correct work', () => {
  const answers = {
    coefficients: ['4', '1', '-11', '6'], root: '1',
    products: ['2', '3', '-8'], results: ['4', '3', '-8', '-2'],
    quotient: '4x^2+3x-8', remainder: '-2', divisor: 'x-1',
  };
  const result = gradeSynthetic(syntheticExamples[0], answers);
  assert.equal(result.processCorrect, result.processTotal - 1);
  assert.equal(result.finalCorrect, 2);
  answers.products[1] = '5';
  answers.results[2] = '-6';
  answers.products[2] = '-6';
  answers.results[3] = '0';
  answers.quotient = '4x^2+5x-6';
  answers.remainder = '0';
  assert.equal(gradeSynthetic(syntheticExamples[0], answers).finalCorrect, 2);
});

test('blank or malformed work does not earn follow-through credit', () => {
  const long = { rounds: [{}, {}, {}], quotient: '', remainder: '' };
  assert.equal(gradeLong(examples.P9[0], long).score, 0);
  const synthetic = { coefficients: [], products: [], results: [], root: '', quotient: '', remainder: '' };
  assert.equal(gradeSynthetic(examples.P10[0], synthetic).score, 0);
  synthetic.root = '1/0';
  synthetic.remainder = '0/0';
  assert.equal(gradeSynthetic(examples.P10[0], synthetic).score, 0);
});

test('names are capitalized and permit common name punctuation', () => {
  assert.equal(normalizeName("  aNA  o'BRIEN-smith "), "Ana O'Brien-Smith");
  assert.ok(validName(normalizeName('élise')));
  assert.equal(validName('=formula'), false);
  assert.equal(validName(''), false);
});
