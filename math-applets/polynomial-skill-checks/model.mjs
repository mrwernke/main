import { createExample as createLongDivisionExample, examples as longExamples, polynomialText } from '../polynomial-long-division/model.mjs?v=20261126p9check2';
import { createExample as createSyntheticExample } from '../polynomial-synthetic-division/model.mjs';
import { checkAlgebraic, continuedTrial, isZero } from '../polynomial-rational-roots/algebraic.mjs?v=20261125c';
import { checkList, makeExample as makeRationalRootsExample } from '../polynomial-rational-roots/model.mjs?v=20261129p12';
import { parsePolynomialCoefficients } from '../polynomial-utils.mjs';
import { parseRationalNumber } from '../quadratic-convert/model.mjs';
import { contextExamples, contextQuestions, graphSolutionAttempts } from './context-model.mjs?v=20261130graphanswers';
import { earlyPolynomialAttempts, earlyPolynomialQuestions } from './p2-p4-model.mjs?v=20261130p2directions';
import { checkFactoringAttempt, factoringAttempts } from './p8-model.mjs?v=20261129p8group3';
import { checkRootsToPolynomial, graphToPolynomialAttempts, rootsToPolynomialAttempts } from './p7-model.mjs?v=20261130p6check';

const p9CheckExamples = [
  ...longExamples.filter(example =>
    [3, 4].includes(example.dividend.length - 1)
    && example.divisor.length === 2
    && example.divisor[0] === 1),
  createLongDivisionExample([1, -1, -5, 1], [1, 1]),
  createLongDivisionExample([1, -1, -5, 11, -14], [1, -2]),
  createLongDivisionExample([1, 1, -2, 11, -1], [1, 3]),
];

const p10CheckExamples = [
  createSyntheticExample([1, -2, -1, 2], [1, -1]),
  createSyntheticExample([1, -3, -6, 8], [1, 2]),
  createSyntheticExample([1, -1, -7, 1, 6], [1, 1]),
  createSyntheticExample([1, -2, -9, 2, 8], [1, -4]),
  createSyntheticExample([1, 2, -7, -8, 12], [1, 3]),
];

const p11CheckExamples = [
  [[1, 2], [[1, 0, 16]], ['-2', '4i', '-4i'], -1, 'factor'],
  [[1, -3], [[1, 0, -5]], ['3', 'sqrt(5)', '-sqrt(5)'], 5, 'x-intercept'],
  [[1, -5], [[1, 0, 4]], ['5', '2i', '-2i'], -1, 'x-intercept'],
  [[1, -2], [[1, 6, 7]], ['2', '-3+sqrt(2)', '-3-sqrt(2)'], 2, 'factor'],
  [[1, -2], [[1, 1], [2, -3]], ['2', '-1', '3/2'], 0, 'factor'],
].map(([divisor, remainingFactors, solutions, basis, given]) => {
  const factors = [divisor, ...remainingFactors];
  const dividend = factors.reduce((left, right) => {
    const product = Array(left.length + right.length - 1).fill(0);
    left.forEach((a, i) => right.forEach((b, j) => { product[i + j] += a * b; }));
    return product;
  }, [1]);
  const complexCount = solutions.filter(solution => solution.includes('i')).length;
  return {
    ...createSyntheticExample(dividend, divisor), factors, solutions, basis, given,
    complexCount, realCount: solutions.length - complexCount,
  };
});

const p12CheckExamples = [
  makeRationalRootsExample([[1, -4], [1, 2], [1, 1]], ['4', '-2', '-1']),
  makeRationalRootsExample([[1, -5], [1, -2], [1, 2], [1, -1]], ['5', '2', '-2', '1']),
  makeRationalRootsExample([[1, 3], [1, 0, 4]], ['-3', '2i', '-2i']),
  makeRationalRootsExample([[1, 1], [1, -2], [1, 0, -3]], ['-1', '2', 'sqrt(3)', '-sqrt(3)']),
  makeRationalRootsExample([[1, -2], [1, 2, -4]], ['2', '-1+sqrt(5)', '-1-sqrt(5)']),
];

export const examples = {
  ...earlyPolynomialAttempts,
  P5: graphSolutionAttempts, P6: graphToPolynomialAttempts, P7: rootsToPolynomialAttempts, P8: factoringAttempts,
  P9: p9CheckExamples, P10: p10CheckExamples, P11: p11CheckExamples, P12: p12CheckExamples,
  P13: contextExamples, P14: contextExamples, P15: contextExamples, P16: contextExamples,
};

export function exampleKey(example) {
  return example.id ?? `${example.dividend.join(',')}|${example.divisor?.join(',') ?? ''}`;
}

export function remainingExampleIndices(skill, userId, attempts) {
  const history = attempts.filter(attempt => attempt.skill === skill && attempt.userId === userId);
  const bank = examples[skill];
  const matchesAttempt = bank.map((example, index) => {
    const key = exampleKey(example);
    if (example.id) return attempt => attempt.exampleKey === key
      || (example.previousId && attempt.exampleKey === example.previousId);
    const dividend = polynomialText(example.dividend);
    const division = example.divisor && `(${dividend}) ÷ (${polynomialText(example.divisor)})`;
    return attempt => {
      if (attempt.exampleKey) return attempt.exampleKey === key;
      if (!attempt.problem) return attempt.exampleIndex === index;
      if (attempt.problem === division) return true;
      return (skill === 'P11' || skill === 'P12') && attempt.problem.replace(/^Find all roots of /, '')
        .startsWith(`${dividend} = 0.`);
    };
  });
  const used = new Set();
  for (const attempt of history) {
    const index = matchesAttempt.findIndex(matches => matches(attempt));
    if (index < 0) continue;
    used.add(index);
    if (used.size === bank.length) used.clear();
  }
  return bank.flatMap((_, index) => used.has(index) ? [] : [index]);
}

const close = (a, b) => Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) < 1e-8;
const same = (a, b) => Boolean(a && b && a.length === b.length && a.every((value, i) => close(value, b[i])));
const number = value => {
  const parsed = parseRationalNumber(String(value ?? ''));
  return parsed === null ? null : parsed.value;
};
const poly = (value, length) => parsePolynomialCoefficients(value ?? '', length);
const matches = (actual, correct, follow) => same(actual, correct) || same(actual, follow);
const numberMatches = (actual, correct, follow) => close(actual, correct) || close(actual, follow);

function score(process, final) {
  const processCorrect = process.filter(Boolean).length;
  const finalCorrect = final.filter(Boolean).length;
  return {
    processCorrect, processTotal: process.length,
    finalCorrect, finalTotal: final.length,
    score: process.length
      ? 0.5 * processCorrect / process.length + 0.5 * finalCorrect / final.length
      : finalCorrect / final.length,
  };
}

export function gradeContext(skill, example, answers) {
  const { final } = graphCheckQuestions(skill, example);
  return score([], final.flatMap(({ id, check, grade, when }) => {
    const visible = questionApplies(when, name => answers[name]);
    if (grade) return grade(answers, visible);
    return check ? [visible && check(answers[id] ?? '')] : [];
  }));
}

export function graphCheckQuestions(skill, example) {
  return Object.hasOwn(earlyPolynomialQuestions, skill)
    ? earlyPolynomialQuestions[skill](example)
    : contextQuestions(skill, example);
}

export function questionApplies(when, readAnswer) {
  return !when || when.every((value, index) => index % 2 === 0 || readAnswer(when[index - 1]) === value);
}

export function gradeFactoring(example, answers) {
  const { process, final } = checkFactoringAttempt(example, answers);
  return score(process, final);
}

export function gradeRootsToPolynomial(example, answers) {
  const { process, final } = checkRootsToPolynomial(example, answers);
  return score(process, final);
}

export function gradeLong(example, answers) {
  const length = example.dividend.length;
  const process = [];
  let current = example.dividend.map((value, index) => index < example.divisor.length ? value : 0);
  const terms = [];
  let lastSubtraction = null;
  example.rounds.forEach((round, index) => {
    const entered = answers.rounds[index] || {};
    const term = poly(entered.term, length);
    const termIndex = round.term.findIndex(value => value !== 0);
    const followTerm = current && current.map((_, position) =>
      position === termIndex ? current[index] / example.divisor[0] : 0);
    process.push(matches(term, round.term, followTerm));
    const usableTerm = term && term.every((value, position) => position === termIndex || close(value, 0));
    terms.push(usableTerm ? term : null);

    const product = poly(entered.product, length);
    const followProduct = usableTerm ? Array(length).fill(0) : null;
    if (followProduct) {
      example.divisor.forEach((value, offset) => {
        followProduct[index + offset] = term[termIndex] * value;
      });
    }
    process.push(matches(product, round.product, followProduct));

    const subtraction = poly(entered.subtraction, length);
    const followSubtraction = current && product && current.map((value, position) => value - product[position]);
    process.push(matches(subtraction, round.subtraction, followSubtraction));
    lastSubtraction = subtraction;
    if (round.bringsDown) {
      const brought = poly(entered.broughtDown, length);
      process.push(matches(brought, round.broughtDown, null));
      current = subtraction && brought && subtraction.map((value, position) => value + brought[position]);
    }
  });
  const followQuotient = terms.every(Boolean)
    ? terms.reduce((sum, term) => sum.map((value, index) => value + term[index]), Array(length).fill(0))
    : null;
  return score(process, [
    matches(poly(answers.quotient, length), example.quotient, followQuotient),
    matches(poly(answers.remainder, length), example.remainder, lastSubtraction)
      && same(poly(answers.divisor, example.divisor.length), example.divisor),
  ]);
}

function checkSyntheticWork(example, answers) {
  const coefficients = example.dividend.map((_, index) => number(answers.coefficients[index]));
  const root = number(answers.root);
  const products = example.products.map((_, index) => number(answers.products[index]));
  const results = example.results.map((_, index) => number(answers.results[index]));
  const process = [
    ...coefficients.map((value, index) => numberMatches(value, example.dividend[index], null)),
    numberMatches(root, example.root, null),
    numberMatches(results[0], example.results[0], coefficients[0]),
  ];
  products.forEach((value, index) => {
    const followProduct = root !== null && results[index] !== null ? root * results[index] : null;
    const followResult = coefficients[index + 1] !== null && value !== null ? coefficients[index + 1] + value : null;
    process.push(numberMatches(value, example.products[index], followProduct));
    process.push(numberMatches(results[index + 1], example.results[index + 1], followResult));
  });
  const followQuotient = results.slice(0, -1).every(value => value !== null)
    ? results.slice(0, -1).map(value => value / example.divisor[0]) : null;
  return { process, divisionAnswers: [
    matches(poly(answers.quotient, example.quotient.length), example.quotient, followQuotient),
    numberMatches(number(answers.remainder), example.remainder, results.at(-1))
      && same(poly(answers.divisor, example.divisor.length), example.divisor),
  ] };
}

export function gradeSynthetic(example, answers) {
  const { process, divisionAnswers } = checkSyntheticWork(example, answers);
  return score(process, divisionAnswers);
}

function checkContinuedDivision(example, initialResults, second) {
  if (!second) return [];
  const basis = example.basis;
  const expected = example.quotient && continuedTrial(example.quotient, second.root, basis);
  const carried = continuedTrial(initialResults.slice(0, -1), second.root, basis);
  const matchesEntry = (value, correct, follow) => checkAlgebraic(value, correct, basis)
    || checkAlgebraic(value, follow, basis);
  return [
    [expected, carried].some(trial => trial && isZero(trial.remainder)),
    ...second.products.map((value, index) => matchesEntry(value, expected?.products[index], carried?.products[index])),
    ...second.results.map((value, index) => matchesEntry(value,
      index === 0 ? example.dividend[0] : expected?.results[index],
      index === 0 ? initialResults[0] : carried?.results[index])),
  ];
}

export function gradeGivenFactor(example, answers) {
  const { process } = checkSyntheticWork(example, answers);
  return gradeFactorAndSolve(example, answers, process);
}

function checkCandidateList(text, candidates) {
  if (checkList(text, candidates)) return true;
  const entries = text.split(',').flatMap(entry => {
    const combined = /^(?:±|\+\/?\s*[-−])\s*(.+)$/.exec(entry.trim());
    return combined ? [combined[1], `-${combined[1]}`] : [entry];
  }).map(number);
  const expected = candidates.flatMap(({ numerator, denominator }) => [numerator / denominator, -numerator / denominator]);
  return entries.length === expected.length && expected.every(candidate =>
    entries.filter(value => close(value, candidate)).length === 1);
}

export function gradeRationalRoots(example, answers) {
  const root = number(answers.root);
  const rationalRoot = root === null ? null : continuedTrial(example.dividend, answers.root, 0);
  const division = createSyntheticExample(example.dividend, [1, -(root ?? number(example.solutions[0]))]);
  const { process } = checkSyntheticWork(division, answers);
  process[example.dividend.length] = Boolean(rationalRoot && isZero(rationalRoot.remainder));
  return gradeFactorAndSolve({ ...example, quotient: rationalRoot?.results.slice(0, -1) }, answers, [
    answers.candidateSign === 'both' && checkCandidateList(answers.candidates, example.candidates), ...process,
  ]);
}

function gradeFactorAndSolve(example, answers, process) {
  const continued = checkContinuedDivision(example, answers.results, answers.secondDivision);
  const unusedFactors = new Set(example.factors);
  for (const value of answers.factors) {
    const match = [...unusedFactors].find(factor => same(poly(value, factor.length), factor));
    if (match) unusedFactors.delete(match);
  }
  const unusedSolutions = new Set(example.solutions);
  for (const value of answers.solutions) {
    const match = [...unusedSolutions].find(solution => checkAlgebraic(value, solution, example.basis));
    if (match) unusedSolutions.delete(match);
  }
  const factorCountCorrect = number(answers.factorCount) === example.factors.length;
  const rootCountCorrect = number(answers.rootCount) === example.solutions.length;
  const factorCredits = example.factors.map((_, index) => index < example.factors.length - unusedFactors.size);
  const allSolutions = answers.solutions.length === example.solutions.length && unusedSolutions.size === 0;
  return score([...process, ...continued, factorCountCorrect, ...factorCredits, rootCountCorrect], [
    allSolutions,
    numberMatches(number(answers.realCount), example.realCount, null),
    numberMatches(number(answers.complexCount), example.complexCount, null),
  ]);
}

export function normalizeName(value) {
  return value.trim().replace(/\s+/g, ' ').toLocaleLowerCase()
    .replace(/(^|[\s'’-])(\p{L})/gu, (_, separator, letter) => separator + letter.toLocaleUpperCase());
}

export function validName(value) {
  return value.length > 0 && value.length <= 60 && /^\p{L}+(?:[ '\u2019-]\p{L}+)*$/u.test(value);
}
