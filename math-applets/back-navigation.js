import './site-tracker.js?v=20261126school1';
import { startPracticeTracking } from './practice-tracker.mjs';
import { addNearbyApplets, findCurrentApplet, normalizePath } from './skill-navigation.js?v=p1checkplaceholder';

function addFeedbackFooter(main, current) {
  const footer = document.createElement('footer');
  footer.className = 'applet-feedback-footer';
  const prompt = document.createElement('span');
  prompt.textContent = 'Found a correction, error, or mistake? Email me: ';
  const email = document.createElement('a');
  email.textContent = 'mwernke@ccs.k12.in.us';
  const examplePicker = main.querySelector('.card-head select, .picker-label select');
  const updateEmail = () => {
    const appletLabel = current ? `${current.applet.code}: ${current.applet.title}` : document.title;
    const example = examplePicker?.selectedOptions[0]?.textContent.trim() || 'Not selected';
    const subject = `Applet feedback: ${appletLabel}`;
    const body = [
      `Applet: ${appletLabel}`,
      `Example: ${example}`,
      `Page: ${location.href}`,
      '',
      'Please describe the correction, error, or mistake:',
    ].join('\n');
    email.href = `mailto:mwernke@ccs.k12.in.us?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };
  updateEmail();
  email.addEventListener('click', updateEmail);
  examplePicker?.addEventListener('change', updateEmail);
  footer.append(prompt, email);
  main.append(footer);
}

const sharedStyles = document.createElement('link');
sharedStyles.rel = 'stylesheet';
sharedStyles.href = new URL('./site-chrome.css?v=p1checkplaceholder', import.meta.url).href;
document.head.append(sharedStyles);

const current = findCurrentApplet();
if (current) startPracticeTracking(current.applet.code);
const topbar = document.querySelector('.topbar');
if (topbar && !topbar.querySelector('.site-applet-nav')) {
  if (current) addNearbyApplets(topbar, current.unit, current.appletIndex);
}

const main = document.querySelector('main');
if (main && !main.querySelector('.applet-feedback-footer')) addFeedbackFooter(main, current);

const backLink = document.querySelector('a.back');
if (backLink) {
  const repositoryHome = new URL('../../main-site/', location.href);
  const publishedHome = new URL('../../', location.href);
  const homePaths = new Set([
    normalizePath(repositoryHome.pathname),
    normalizePath(publishedHome.pathname),
  ]);

  try {
    const referrer = new URL(document.referrer);
    if (referrer.origin === location.origin
      && homePaths.has(normalizePath(referrer.pathname))
      && history.length > 1) {
      backLink.addEventListener('click', event => {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        history.back();
      });
    }
  } catch {
    // Keep the regular homepage link when the applet was opened directly.
  }

  fetch(repositoryHome, { method: 'HEAD' })
    .then(response => {
      if (response.ok) backLink.href = repositoryHome.href;
    })
    .catch(() => {});
}
