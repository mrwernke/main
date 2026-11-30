import { createCubicExample, expandCubic, parseFactor, parseValue } from '../polynomial-from-graph/model.mjs?v=20261120p7';

export const graphToPolynomialAttempts = [
  { a: 2, roots: [-2, 0, 3], pointX: 1 },
  { a: -2, roots: [-4, -1, 2], pointX: 1 },
  { a: 3, roots: [-2, 1], multiplicities: { '-2': 2 }, pointX: -1, yLimit: 16 },
  { a: -1, roots: [-3, -1, 1], pointX: 0, yLimit: 16 },
  { a: 2, roots: [-1, 2, 4], pointX: 3, yLimit: 24 },
].map((configuration, index) => ({
  ...createCubicExample(configuration), id: `p6-set-${index + 1}`, term: 'zero',
}));

export const rootsToPolynomialAttempts = [
  { a: -1, roots: [-3, 0, 2], pointX: 1 },
  { a: 4, roots: [-2, 1, 3], pointX: 2 },
  { a: 2, roots: [-1, 2], multiplicities: { 2: 2 }, pointX: 1 },
  { a: -3, roots: [-2, -1, 2], pointX: 0 },
  { a: -2, roots: [-4, 1, 2], pointX: 0 },
].map((configuration, index) => ({
  ...createCubicExample(configuration), id: `p7-set-${index + 1}`, term: 'zero',
}));

export function factorSlots(example) {
  return example.roots.map(root => ({ root, multiplicity: example.multiplicities[root] ?? 1 }))
    .sort((first, second) => first.multiplicity - second.multiplicity);
}

export function checkRootsToPolynomial(example, answers) {
  const factors = factorSlots(example);
  const expected = factors.map(({ root, multiplicity }) => ({ linear: 1, constant: -root, multiplicity }));
  const unused = [...factors];
  const factored = factors.map(({ multiplicity }, index) => {
    const factor = parseFactor(answers[`p7-factor-${index}`] ?? '');
    if (!factor || factor.linear !== 1 || (factor.multiplicity !== 1 && factor.multiplicity !== multiplicity)) return false;
    const match = unused.findIndex(option => option.root === factor.root && option.multiplicity === multiplicity);
    if (match === -1) return false;
    unused.splice(match, 1);
    return true;
  });
  const { standard } = expandCubic(expected, example.a);
  const degree = standard.length - 1;
  const number = name => parseValue(answers[name] ?? '');
  return {
    process: [...factored, number('p7-a') === example.a, number('p7-leading') === example.a,
      number('p7-degree') === degree],
    final: standard.map((coefficient, index) => number(`p7-coefficient-${degree - index}`) === coefficient),
  };
}
