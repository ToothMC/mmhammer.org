// Haarprofil – Fragebogen im Browser. Bis zum Absenden wird nichts gespeichert
// oder gesendet; die Antworten leben nur in dieser Seite.

import { questions } from './questions.js';
import { profileOf } from './scoring.js';
import { describe } from './profiles.js';
import { serviceText, marketingText } from './consent.js';

const $ = (sel, root = document) => root.querySelector(sel);
const answers = {};
let index = 0;
let advanceTimer = null;

const source = (() => {
  const v = new URLSearchParams(location.search).get('via') || '';
  return /^[a-z0-9_-]{1,40}$/i.test(v) ? v : 'web';
})();

function show(name) {
  document.querySelectorAll('[data-screen]').forEach((s) => { s.hidden = s.dataset.screen !== name; });
  const screen = $(`[data-screen="${name}"]`);
  const h = $('h1', screen);
  if (h) h.focus({ preventScroll: true });
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function selected(q) {
  const a = answers[q.id];
  return q.multiple ? (a ?? []) : a ? [a] : [];
}

function renderQuestion() {
  clearTimeout(advanceTimer);
  const q = questions[index];
  $('[data-q-text]').textContent = q.text;
  const hint = $('[data-q-hint]');
  hint.textContent = q.hint ?? '';
  hint.hidden = !q.hint;
  $('[data-step]').textContent = `Frage ${index + 1} von ${questions.length}`;
  $('[data-progress-bar]').style.width = `${(index / questions.length) * 100}%`;

  const wrap = $('[data-options]');
  wrap.replaceChildren();
  wrap.classList.toggle('hp-options--multi', !!q.multiple);
  const sel = selected(q);
  for (const o of q.options) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'hp-option';
    b.dataset.value = o.value;
    b.setAttribute('aria-pressed', String(sel.includes(o.value)));
    b.innerHTML = '<span class="hp-mark" aria-hidden="true"></span>';
    b.append(document.createTextNode(o.label));
    b.addEventListener('click', () => choose(q, o.value));
    wrap.append(b);
  }
  updateNext(q);
}

function updateNext(q) {
  const next = $('[data-action="next"]');
  next.hidden = !q.multiple;
  next.disabled = selected(q).length === 0;
  if (q.maxChoices) {
    const full = selected(q).length >= q.maxChoices;
    document.querySelectorAll('.hp-option').forEach((b) => {
      b.disabled = full && b.getAttribute('aria-pressed') !== 'true';
    });
  }
}

function choose(q, value) {
  if (!q.multiple) {
    answers[q.id] = value;
    document.querySelectorAll('.hp-option').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.value === value)));
    advanceTimer = setTimeout(next, 260);
    return;
  }
  let cur = new Set(answers[q.id] ?? []);
  if (cur.has(value)) cur.delete(value);
  else if (q.exclusive && value === q.exclusive) cur = new Set([value]);
  else {
    if (q.exclusive) cur.delete(q.exclusive);
    if (!q.maxChoices || cur.size < q.maxChoices) cur.add(value);
  }
  answers[q.id] = [...cur];
  document.querySelectorAll('.hp-option').forEach((b) => b.setAttribute('aria-pressed', String(cur.has(b.dataset.value))));
  updateNext(q);
}

function next() {
  if (selected(questions[index]).length === 0) return;
  if (index < questions.length - 1) {
    index += 1;
    renderQuestion();
    $('[data-q-text]').focus({ preventScroll: true });
  } else {
    renderResult();
    show('result');
  }
}

function back() {
  if (index === 0) return show('start');
  index -= 1;
  renderQuestion();
  $('[data-q-text]').focus({ preventScroll: true });
}

function renderResult() {
  const d = describe(profileOf(answers)); // nur Vorschau – der Server rechnet erneut
  $('[data-result-title]').textContent = d.title;
  $('[data-result-text]').textContent = d.text;
  const list = $('[data-result-addons]');
  list.replaceChildren(...d.addons.map((t) => Object.assign(document.createElement('li'), { textContent: t })));
  list.hidden = d.addons.length === 0;
}

const ERRORS = {
  email: 'Bitte prüfe deine E-Mail-Adresse.',
  rate: 'Für diese Adresse oder dieses Netz gab es gerade sehr viele Anfragen. Bitte versuche es später noch einmal.',
  mail: 'Deine Antworten sind angekommen, aber die Mail konnte gerade nicht verschickt werden. Bitte versuche es in ein paar Minuten erneut.',
};

async function submit(e) {
  e.preventDefault();
  const form = e.currentTarget;
  const status = $('[data-status]');
  status.className = 'hp-status';
  status.textContent = '';
  if (!form.checkValidity()) { form.reportValidity(); return; }

  const fd = new FormData(form);
  const marketing = $('[data-marketing]').checked;
  const body = {
    email: String(fd.get('email') || '').trim(),
    firstName: String(fd.get('firstName') || '').trim(),
    website: String(fd.get('website') || ''),
    answers,
    marketing,
    serviceText,
    ...(marketing ? { marketingText } : {}),
    source,
  };

  const btn = $('[data-submit]');
  btn.disabled = true;
  btn.textContent = 'Wird gesendet …';
  try {
    const res = await fetch('/api/haarprofil/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(ERRORS[data.error] || 'Das hat leider nicht geklappt. Bitte versuche es in ein paar Minuten erneut.');
    $('[data-done-doi]').hidden = !data.confirmSent;
    show('done');
  } catch (err) {
    status.className = 'hp-status err';
    status.textContent = err.message;
  } finally {
    btn.disabled = false;
    btn.textContent = 'Auswertung zusenden';
  }
}

function init() {
  $('[data-year]').textContent = new Date().getFullYear();
  $('[data-nav-toggle]').addEventListener('click', () => $('.nav-links').classList.toggle('open'));
  $('[data-service-text]').textContent = serviceText;
  $('[data-marketing-text]').textContent = marketingText;

  $('[data-action="begin"]').addEventListener('click', () => { index = 0; renderQuestion(); show('question'); });
  $('[data-action="next"]').addEventListener('click', next);
  $('[data-action="back"]').addEventListener('click', back);
  $('[data-action="restart"]').addEventListener('click', () => { index = 0; renderQuestion(); show('question'); });
  $('[data-form]').addEventListener('submit', submit);
}

init();
