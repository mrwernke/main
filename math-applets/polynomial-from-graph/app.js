import { drawCubicGraph } from './graph.js?v=20261130p6check';
import { examples } from './model.mjs?v=20261120p7';
import { mountPolynomialPractice } from './workflow.js?v=20261120p7';

const graph = document.querySelector('#plane');
mountPolynomialPractice({ examples, renderExample: example => drawCubicGraph(graph, example) });
