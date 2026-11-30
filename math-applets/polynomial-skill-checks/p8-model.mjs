import { parsePolynomialCoefficients } from '../polynomial-utils.mjs';
import { checkSolutions, makeExample } from '../polynomial-rational-roots/model.mjs?v=20261129p12';

export const factoringMethods = [
  ['gcf', 'GCF'],
  ['grouping', 'Grouping'],
  ['quadratic-form', 'Special quadratic form'],
];

export const factoringAttempts = [
  [
    makeExample([[5, 0], [1, -3]], ['0', '3']),
    makeExample([[1, 3], [1, -3], [1, 2]], ['-3', '3', '-2']),
    makeExample([[1, -2], [1, 2], [1, 0, 1]], ['2', '-2', 'i', '-i']),
  ],
  [
    makeExample([[4, 0], [1, 2]], ['0', '-2']),
    makeExample([[1, -4], [1, 4], [1, -1]], ['4', '-4', '1']),
    makeExample([[1, -3], [1, 3], [1, 0, 4]], ['3', '-3', '2i', '-2i']),
  ],
  [
    makeExample([[6, 0], [1, -5]], ['0', '5']),
    makeExample([[1, -3], [1, 0, 4]], ['3', '2i', '-2i']),
    makeExample([[1, -1], [1, 1], [1, -3], [1, 3]], ['1', '-1', '3', '-3']),
  ],
  [
    makeExample([[3, 0], [1, 4]], ['0', '-4']),
    makeExample([[1, -5], [1, 5], [1, -2]], ['5', '-5', '2']),
    makeExample([[1, -4], [1, 4], [1, 0, 9]], ['4', '-4', '3i', '-3i']),
  ],
].map((problems, index) => {
  const id = `p8-set-${index + 1}`;
  return index === 2 ? { id: `${id}-v2`, previousId: id, problems } : { id, problems };
});

function checkFactoredForm(text, problem) {
  const expression = text.replace(/[\s*·×]/g, '').replaceAll('−', '-');
  const product = expression.replace(/=0$/, '');
  const tokens = product.match(/\([^()]+\)|[^()]+/g);
  if (!tokens || tokens.join('') !== product || product.includes(',')) return false;
  const remaining = [...problem.factors];
  let leading = 1;
  for (const token of tokens) {
    const grouped = token.startsWith('(');
    if (!grouped && !/^(?:[+-]|[+-]?(?:\d+(?:\/\d+|\.\d+)?x?|x))$/i.test(token)) return false;
    const factorText = grouped ? token.slice(1, -1) : token;
    const coefficients = parsePolynomialCoefficients(factorText === '-' || factorText === '+' ? `${factorText}1` : factorText, 3);
    const first = coefficients?.findIndex(value => value !== 0) ?? -1;
    if (first === -1) return false;
    const factor = coefficients.slice(first);
    leading *= factor[0];
    if (factor.length === 1) continue;
    const index = remaining.findIndex(expected => expected.length === factor.length
      && expected.every((value, position) => value * factor[0] === factor[position] * expected[0]));
    if (index === -1) return false;
    remaining.splice(index, 1);
  }
  return remaining.length === 0 && leading === problem.dividend[0];
}

export function checkFactoringAttempt(attempt, answers) {
  const process = [];
  const final = [];
  attempt.problems.forEach((problem, index) => {
    process.push(answers[`p8-method-${index}`] === factoringMethods[index][0]);
    process.push(checkFactoredForm(answers[`p8-factors-${index}`] ?? '', problem));
    const roots = (answers[`p8-roots-${index}`] ?? '').split(',')
      .map(value => value.trim().replace(/^x\s*=\s*/i, ''));
    final.push(roots.length === problem.solutions.length
      && checkSolutions(roots, problem.solutions, problem.basis).every(Boolean));
  });
  return { process, final };
}
