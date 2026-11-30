import { drawGrid, graphLimit, horizontalScale, svgElement, yPixel } from '../absolute-value-features/graph.js';
import { readP2Plots } from './p2-p4-model.mjs?v=20261130p2directions';

const labels = { y: 'Y', zeros: 'X' };
const bound = (value, min, max) => Math.min(max, Math.max(min, value));

export function createP2Plot(plane, mode, saved, clear, status, directions) {
  const shade = svgElement('rect', { y: 20, height: 480, class: 'p2-interval-shade', 'aria-hidden': 'true' });
  const marks = svgElement('g', { 'aria-hidden': 'true' });
  const cursorMark = svgElement('path', { d: 'M -6 0 H 6 M 0 -6 V 6', class: 'p2-cursor' });
  let xMin;
  let xMax;
  let projectX;
  let sections;
  let rootCount;
  let cursor = [0, 0];

  const isPlotting = () => mode.value === 'y' || mode.value === 'zeros';
  const selected = section => section.group.querySelector('input:checked')?.value;
  const orderedMarks = points => [...new Map(points).entries()].sort(([left], [right]) => left - right);

  function drawSections(zeros) {
    for (const section of sections) {
      const value = selected(section);
      if (!value || !zeros.length) continue;
      const sign = value === 'up' ? 1 : -1;
      if (section.index !== undefined) {
        const left = zeros[section.index];
        const right = zeros[section.index + 1];
        if (!right) continue;
        const a = projectX(left[0]);
        const b = projectX(right[0]);
        const height = yPixel(sign * 4.5);
        const span = b - a;
        marks.append(svgElement('path', {
          d: `M ${a} ${yPixel(left[1])} C ${a + span * 0.28} ${height}, ${b - span * 0.28} ${height}, ${b} ${yPixel(right[1])}`,
          class: 'p2-sketch',
        }));
      } else {
        const anchor = section.side === 'right' ? zeros.at(-1) : zeros[0];
        const a = projectX(anchor[0]);
        const b = projectX(section.side === 'right' ? xMax : xMin);
        const startY = yPixel(anchor[1]);
        const endY = yPixel(sign * 9.6);
        marks.append(svgElement('path', {
          d: `M ${a} ${startY} C ${a + (b - a) * 0.45} ${startY}, ${b - (b - a) * 0.18} ${(startY + endY) / 2}, ${b} ${endY}`,
          class: 'p2-sketch', 'marker-end': 'url(#p2-tail-arrow)',
        }));
      }
    }
  }

  function showSectionControls(zeros) {
    shade.setAttribute('width', 0);
    for (const section of sections) {
      const { group, index, side } = section;
      group.hidden = mode.value !== section.name || (index !== undefined && !zeros[index + 1]);
      if (group.hidden) continue;
      const left = index === undefined
        ? side === 'right' ? projectX(zeros.at(-1)?.[0] ?? 0) : 20
        : projectX(zeros[index][0]);
      const right = index === undefined
        ? side === 'right' ? 500 : projectX(zeros[0]?.[0] ?? 0)
        : projectX(zeros[index + 1][0]);
      group.style.setProperty('--choice-x', `${bound((left + right) / 2, 49, 471) / 5.2}%`);
      if (index !== undefined) {
        shade.setAttribute('x', left);
        shade.setAttribute('width', right - left);
      }
    }
  }

  function refresh() {
    const plots = readP2Plots(saved.value);
    const zeros = orderedMarks(plots.zeros);
    marks.replaceChildren();
    drawSections(zeros);
    showSectionControls(zeros);
    for (const [kind, points] of Object.entries(plots)) {
      for (const [x, y] of points) {
        const px = projectX(x);
        const py = yPixel(y);
        marks.append(svgElement('circle', { cx: px, cy: py, r: 4.5, class: 'p2-plot-mark' }));
        marks.append(svgElement('text', {
          x: px + (px > 485 ? -8 : 8), y: py + (py < 35 ? 16 : -8),
          'text-anchor': px > 485 ? 'end' : 'start', class: 'p2-plot-label',
        }, labels[kind]));
      }
    }
    clear.disabled = !isPlotting() || plots[mode.value].length === 0;
    plane.tabIndex = isPlotting() ? 0 : -1;
    plane.classList.toggle('is-plotting', isPlotting());
  }

  function pointAt(x, y) {
    return [Math.round(x), Math.round(y)];
  }

  function moveCursor(point) {
    cursor = point;
    cursorMark.setAttribute('transform', `translate(${projectX(point[0])} ${yPixel(point[1])})`);
  }

  function save(plots, message) {
    saved.value = JSON.stringify(plots);
    saved.dispatchEvent(new Event('input', { bubbles: true }));
    refresh();
    status.textContent = message;
  }

  function select(point) {
    const kind = mode.value;
    const plots = readP2Plots(saved.value);
    const firstY = kind === 'y' && plots.y.length === 0;
    const rootsBefore = orderedMarks(plots.zeros).length;
    const prior = plots[kind].findIndex(([x, y]) => x === point[0] && y === point[1]);
    if (kind === 'y') plots[kind] = [point];
    else if (prior !== -1) plots[kind].splice(prior, 1);
    else if (plots[kind].length < 10) plots[kind].push(point);
    else return;
    const removed = kind === 'zeros' && prior !== -1;
    save(plots, `Point at (${point.join(', ')}) ${removed ? 'removed' : 'recorded'}.`);
    if (firstY && !plots.zeros.length) {
      mode.value = 'zeros';
      refresh();
    } else if (kind === 'zeros' && rootsBefore < rootCount && orderedMarks(plots.zeros).length >= rootCount) {
      const next = sections.find(section => !selected(section));
      if (next) goToSection(next);
    }
  }

  plane.addEventListener('click', event => {
    const matrix = plane.getScreenCTM();
    if (!isPlotting() || !matrix || !projectX) return;
    const pixel = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
    if (pixel.x < 20 || pixel.x > 500 || pixel.y < 20 || pixel.y > 500) return;
    const point = pointAt(xMin + (pixel.x - 20) / 480 * (xMax - xMin), (260 - pixel.y) / 240 * graphLimit);
    moveCursor(point);
    select(point);
  });

  plane.addEventListener('keydown', event => {
    if (!isPlotting()) return;
    const movement = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowDown: [0, -1], ArrowUp: [0, 1] }[event.key];
    if (movement) {
      event.preventDefault();
      moveCursor(pointAt(bound(cursor[0] + movement[0], xMin, xMax),
        bound(cursor[1] + movement[1], -graphLimit, graphLimit)));
      status.textContent = `Cursor at (${cursor.join(', ')}).`;
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      select(cursor);
    }
  });

  mode.addEventListener('change', () => {
    moveCursor(pointAt(...cursor));
    refresh();
    status.textContent = '';
  });
  clear.addEventListener('click', () => {
    const plots = readP2Plots(saved.value);
    plots[mode.value] = [];
    save(plots, 'Marks for this step cleared.');
  });
  function goToSection(section) {
    mode.value = section?.name ?? 'review';
    refresh();
    const input = section?.group.hidden ? null : section?.group.querySelector('input');
    (input ?? mode).focus({ preventScroll: true });
  }

  directions.addEventListener('change', event => {
    const position = sections.findIndex(section => section.name === event.target.name);
    const next = sections.slice(position + 1).find(section => !selected(section));
    goToSection(next);
  });

  function directionOptions(name, title, { index, side } = {}) {
    const group = document.createElement('fieldset');
    group.className = index === undefined ? 'p2-end-choice' : 'p2-turn-choice';
    const legend = document.createElement('legend');
    legend.textContent = title;
    group.append(legend);
    const choices = index === undefined ? ['↑ Up', '↓ Down'] : ['Above', 'Below'];
    for (const [position, value] of ['up', 'down'].entries()) {
      const label = document.createElement('label');
      label.className = `p2-choice-${value}`;
      const input = document.createElement('input');
      input.type = 'radio';
      input.name = name;
      input.value = value;
      label.append(input, choices[position]);
      group.append(label);
    }
    return { name, title, group, index, side };
  }

  return {
    render(problem) {
      xMin = Math.min(0, problem.roots[0]) - 2;
      xMax = Math.max(0, problem.roots.at(-1)) + 2;
      projectX = horizontalScale(xMin, xMax);
      rootCount = problem.roots.length;
      saved.value = '';
      status.textContent = '';
      sections = [
        directionOptions('p2-right-end', 'Right end', { side: 'right' }),
        directionOptions('p2-left-end', 'Left end', { side: 'left' }),
        ...problem.interiorTurns.map((_, index) => directionOptions(`p2-turn-${index}`,
          `Between x-intercepts ${index + 1} and ${index + 2}`, { index })),
      ];
      mode.replaceChildren(
        new Option('Y · y-intercept', 'y'), new Option('X · x-intercepts', 'zeros'),
        ...sections.map(({ name, title }) => new Option(title, name)),
        new Option('Review graph', 'review'),
      );
      mode.value = 'y';
      directions.replaceChildren(...sections.map(({ group }) => group));
      plane.setAttribute('viewBox', '0 0 520 520');
      plane.setAttribute('tabindex', '0');
      plane.setAttribute('aria-describedby', 'p2-plot-help p2-plot-status');
      plane.classList.add('p2-plot');
      plane.replaceChildren(
        svgElement('title', { id: 'graph-title' }, 'Coordinate plane for plotting the polynomial'),
        svgElement('desc', { id: 'graph-description' }, `The x-axis runs from ${xMin} to ${xMax}. The y-axis runs from ${-graphLimit} to ${graphLimit}.`),
      );
      drawGrid(plane, { xMin, xMax, xStep: 1 });
      const defs = svgElement('defs', {});
      const arrow = svgElement('marker', {
        id: 'p2-tail-arrow', viewBox: '0 0 10 10', refX: 9, refY: 5,
        markerWidth: 4, markerHeight: 4, orient: 'auto',
      });
      arrow.append(svgElement('path', { d: 'M 0 0 L 10 5 L 0 10 L 3 5 Z', class: 'p2-arrow' }));
      defs.append(arrow);
      plane.append(defs, shade, marks, cursorMark);
      moveCursor([0, 0]);
      refresh();
    },
    refresh,
  };
}
