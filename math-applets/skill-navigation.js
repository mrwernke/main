// Source of truth for the nearby-applet links in every applet header.
// Register practice applets here in unit order.
const unitApplets = [
  {
    name: 'Unit 2: Functions & Transformations',
    applets: [
      { code: 'FT3', title: 'Domain & Range', path: '/math-applets/domain-range-helper/' },
      { code: 'FT4A', title: 'Function Transformations', path: '/math-applets/function-transformations/' },
      { code: 'FT9', title: 'Absolute Value Graphing', path: '/math-applets/absolute-value-graphing/' },
      { code: 'FT10', title: 'Absolute Value Features', path: '/math-applets/absolute-value-features/' },
      { code: 'FT12', title: 'Absolute Value Transformations', path: '/math-applets/absolute-value-transformations/' },
      { code: 'FT13', title: 'Absolute Value Equations', path: '/math-applets/absolute-value-equations/' },
    ],
  },
  {
    name: 'Unit 3: Quadratic Functions',
    applets: [
      { code: 'Q1', title: 'Quadratic Graphing: Standard Form', path: '/math-applets/quadratic-graphing/', form: 'standard' },
      { code: 'Q2', title: 'Quadratic Graphing: Factored Form', path: '/math-applets/quadratic-graphing/', form: 'factored' },
      { code: 'Q3', title: 'Quadratic Graphing: Vertex Form', path: '/math-applets/quadratic-graphing/', form: 'vertex' },
      { code: 'Q4', title: 'Quadratic Features', path: '/math-applets/quadratic-features/' },
      { code: 'Q5', title: 'Quadratic Transformations', path: '/math-applets/quadratic-transformations/' },
      { code: 'Q6', title: 'Quadratic from a Graph', path: '/math-applets/quadratic-from-graph/' },
      { code: 'Q7', title: 'Quadratic Conversion', path: '/math-applets/quadratic-convert/' },
      { code: 'Q8', title: 'Sketch from a Story', path: '/math-applets/quadratic-story-sketch/' },
      { code: 'Q9', title: 'Quadratic Extrema', path: '/math-applets/quadratic-extrema/' },
      { code: 'Q10', title: 'Quadratic Solutions in Context', path: '/math-applets/quadratic-real-world-solutions/' },
      { code: 'Q11', title: 'Solutions from a Graph', path: '/math-applets/quadratic-graph-solutions/' },
      { code: 'Q12', title: 'Discriminant', path: '/math-applets/quadratic-discriminant/' },
      { code: 'Q13', title: 'Choose a Solving Method', path: '/math-applets/quadratic-method-choice/' },
      { code: 'Q14', title: 'Quadratic Formula', path: '/math-applets/quadratic-formula/' },
      { code: 'Q15', title: 'Factoring', path: '/math-applets/quadratic-factoring/' },
      { code: 'Q16', title: 'Square Root Method', path: '/math-applets/quadratic-square-root/' },
      { code: 'Q17', title: 'Complete the Square', path: '/math-applets/quadratic-completing-square/' },
      { code: 'Q18', title: 'Quadratic Modeling', path: '/math-applets/quadratic-modeling/?v=20261019a' },
      { code: 'Q19', title: 'Solving Systems', path: '/math-applets/quadratic-systems/' },
    ],
  },
  {
    name: 'Unit 4: Polynomial Functions',
    checks: true,
    applets: [
      { code: 'P1', title: 'Graph a Polynomial in Standard Form', path: '/math-applets/polynomial-standard-graphing/', checkPlaceholder: true },
      { code: 'P2', title: 'Graph a Polynomial in Factored Form', path: '/math-applets/polynomial-factored-graphing/' },
      { code: 'P3', title: 'Polynomial Function Characteristics', path: '/math-applets/polynomial-features/' },
      { code: 'P4', title: 'Polynomial Degree and End Behavior', path: '/math-applets/polynomial-degree-end-behavior/' },
      { code: 'P5', title: 'Solutions from a Polynomial Graph', path: '/math-applets/polynomial-graph-solutions/' },
      { code: 'P6', title: 'Write a Polynomial from a Graph', path: '/math-applets/polynomial-from-graph/' },
      { code: 'P7', title: 'Write a Polynomial from Its Roots', path: '/math-applets/polynomial-from-roots/' },
      { code: 'P8', title: 'Factor and Solve Polynomial Equations', path: '/math-applets/polynomial-factoring/' },
      { code: 'P9', title: 'Polynomial Long Division', path: '/math-applets/polynomial-long-division/' },
      { code: 'P10', title: 'Polynomial Synthetic Division', path: '/math-applets/polynomial-synthetic-division/' },
      { code: 'P11', title: 'Factor and Solve Given a Factor or Zero', path: '/math-applets/polynomial-given-factor/' },
      { code: 'P12', title: 'Solve with Rational Root Theorem', path: '/math-applets/polynomial-rational-roots/' },
      { code: 'P13–P16', title: 'Polynomial Graphs in Context', path: '/math-applets/polynomial-context-graphs/', checkCodes: ['P13', 'P14', 'P15', 'P16'] },
    ],
  },
];

export const normalizePath = path => path.replace(/index\.html$/, '').replace(/\/?$/, '/');
const appletsPathIndex = location.pathname.indexOf('/math-applets/');
const sitePrefix = appletsPathIndex >= 0 ? location.pathname.slice(0, appletsPathIndex) : '';

function appletUrl(applet) {
  const url = new URL(`${sitePrefix}${applet.path}`, location.origin);
  if (applet.form) url.searchParams.set('form', applet.form);
  return url;
}

function currentAppletIndex(applets) {
  const currentPath = normalizePath(location.pathname);
  const currentForm = new URLSearchParams(location.search).get('form') || 'standard';
  return applets.findIndex(applet => {
    if (normalizePath(appletUrl(applet).pathname) !== currentPath) return false;
    return !applet.form || applet.form === currentForm;
  });
}

export function findCurrentApplet() {
  for (const unit of unitApplets) {
    const index = currentAppletIndex(unit.applets);
    if (index >= 0) return { unit, appletIndex: index, applet: unit.applets[index] };
  }
  return null;
}

function unitChecks(unit) {
  if (!unit.checks) return [];
  return unit.applets.flatMap(applet => (applet.checkCodes ?? [applet.code]).map(code => ({
    code, title: applet.title, practiceCode: applet.code,
    path: applet.checkPlaceholder ? null : `/math-applets/polynomial-skill-checks/?skill=${code}`,
  })));
}

export function nearbySkillRows(unit, appletIndex, checkCode) {
  const applet = unit.applets[appletIndex];
  const practice = unit.applets.slice(Math.max(0, appletIndex - 2), appletIndex + 3);
  const checks = unitChecks(unit);
  const checkIndex = checkCode ? checks.findIndex(check => check.code === checkCode)
    : checks.findIndex(check => check.practiceCode === applet.code);
  const count = checkCode ? 1 : (applet.checkCodes?.length ?? 1);
  const first = checkIndex === -1 ? 0 : Math.max(0, checkIndex - 2);
  const last = checkIndex === -1 ? 2 : checkIndex + count + 2;
  return [
    { label: 'Practice', links: practice, currentCode: checkCode ? null : applet.code },
    { label: 'Checks', links: checks.slice(first, last), currentCode: checkCode },
  ].filter(({ links }) => links.length);
}

export function addNearbyApplets(topbar, unit, appletIndex, checkCode) {
  const nav = document.createElement('nav');
  nav.className = 'site-applet-nav';
  nav.setAttribute('aria-label', `Nearby skills in ${unit.name}`);
  for (const { label, links, currentCode } of nearbySkillRows(unit, appletIndex, checkCode)) {
    const row = document.createElement('div');
    row.className = 'site-applet-nav-row';
    const heading = document.createElement('span');
    heading.className = 'site-applet-nav-label';
    heading.textContent = label;
    const list = document.createElement('ol');
    list.className = 'site-applet-nav-list';
    list.setAttribute('aria-label', label);
    for (const applet of links) {
      const current = applet.code === currentCode;
      const item = document.createElement('li');
      const control = document.createElement(current || !applet.path ? 'span' : 'a');
      control.className = current ? 'site-applet-nav-current' : applet.path ? 'site-applet-nav-link' : 'site-applet-nav-placeholder';
      control.textContent = applet.code;
      control.title = `${applet.code}: ${applet.title}`;
      control.setAttribute('aria-label', `${label}, ${control.title}`);
      if (current) control.setAttribute('aria-current', 'page');
      else if (applet.path) control.href = appletUrl(applet).href;
      else control.setAttribute('aria-label', `${applet.code} check unavailable`);
      item.append(control);
      list.append(item);
    }
    row.append(heading, list);
    nav.append(row);
  }
  topbar.append(nav);
}

export function addNearbyCheckNavigation(topbar, skill) {
  for (const unit of unitApplets) {
    const check = unitChecks(unit).find(item => item.code === skill && item.path);
    if (!check) continue;
    const index = unit.applets.findIndex(applet => applet.code === check.practiceCode);
    addNearbyApplets(topbar, unit, index, skill);
    return check.title;
  }
}
