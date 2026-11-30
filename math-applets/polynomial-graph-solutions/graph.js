import { drawPolynomialGraph } from '../polynomial-features/graph.js';

export function drawSolutionsGraph(plane, problem) {
  drawPolynomialGraph(plane, problem);
  const coordinates = values => values.map(x => Math.round(x * 100) / 100).join(', ');
  plane.querySelector('desc').append(
    ` The curve turns near x = ${coordinates(problem.turningXs)}.`,
    ` It crosses the x-axis near x = ${coordinates(problem.roots)}.`,
  );
}
