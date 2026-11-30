import { drawCurve, svgElement } from '../absolute-value-features/graph.js';
import { displayValue, evaluate, formatList } from './model.mjs?v=20261129contextrevisions';

export function drawContextGraph(plane, p, labelTimes = [0, ...p.localMax, ...p.localMin, ...p.xIntercepts, p.xMax]) {
  const left = 100;
  const right = 615;
  const top = 30;
  const bottom = 360;
  const projectX = x => left + x / p.xMax * (right - left);
  const projectY = y => bottom - (y - p.yMin) / (p.yMax - p.yMin) * (bottom - top);
  const turns = [...p.localMax, ...p.localMin].sort((a, b) => a - b);
  const points = formatList(turns.map(x => `(${displayValue(p, x)}, ${displayValue(p, evaluate(p, x))})`));
  plane.replaceChildren(
    svgElement('title', { id: 'graph-title' }, `${p.title}: ${p.yLabel} versus ${p.xLabel}`),
    svgElement('desc', { id: 'graph-description' }, `The graph starts at (0, ${p.yIntercept}) and ends at (${p.xMax}, ${displayValue(p, evaluate(p, p.xMax))}). It changes direction at ${points}.${p.rounded ? ' Coordinates are rounded to the nearest tenth.' : ''}`),
  );
  let grid = '';
  for (let x = 0; x <= p.xMax; x += p.xStep) {
    const px = projectX(x);
    grid += `M ${px} ${top} V ${bottom} `;
    plane.append(svgElement('text', { x: px, y: bottom + 22, 'text-anchor': 'middle', class: 'tick' }, String(x)));
  }
  for (let y = p.yMin; y <= p.yMax; y += p.yStep) {
    const py = projectY(y);
    grid += `M ${left} ${py} H ${right} `;
    plane.append(svgElement('text', { x: left - 8, y: py + 5, 'text-anchor': 'end', class: 'tick' }, String(y)));
  }
  plane.append(
    svgElement('path', { d: grid, class: 'grid' }),
    svgElement('path', { d: `M ${left} ${top} V ${bottom} M ${left} ${projectY(0)} H ${right}`, class: 'axes' }),
    svgElement('text', { x: (left + right) / 2, y: 425, 'text-anchor': 'middle', class: 'axis-label' }, p.xLabel),
    svgElement('text', { x: 19, y: (top + bottom) / 2, transform: `rotate(-90 19 ${(top + bottom) / 2})`, 'text-anchor': 'middle', class: 'axis-label' }, p.yLabel),
  );
  drawCurve(plane, x => evaluate(p, x), 0, p.xMax, { projectX, projectY });
  [0, p.xMax].forEach(x => plane.append(svgElement('circle', {
    cx: projectX(x), cy: projectY(evaluate(p, x)), r: 5, class: 'endpoint',
  })));
  if (p.labelPoints) {
    [...new Set(labelTimes)].sort((a, b) => a - b).forEach(x => {
      const y = evaluate(p, x);
      const px = projectX(x);
      const py = projectY(y);
      const alignRight = x >= p.xMax * 0.8;
      const [dx, dy, anchor] = p.pointLabelOffsets?.[displayValue(p, x)]
        ?? [alignRight ? -7 : 7, py < top + 20 ? 16 : -8, alignRight ? 'end' : 'start'];
      plane.append(
        svgElement('circle', { cx: px, cy: py, r: 4, class: 'marked-point' }),
        svgElement('text', {
          x: px + dx, y: py + dy, 'text-anchor': anchor,
          class: 'point-label',
        }, `(${displayValue(p, x)}, ${displayValue(p, y)})`),
      );
    });
  }
}
