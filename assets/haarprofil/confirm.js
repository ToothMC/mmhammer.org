// Bestätigungsseite für den Double-Opt-in. Bestätigt erst auf Klick (POST),
// damit Mail-Scanner, die Links vorab öffnen, nichts auslösen.

const $ = (s) => document.querySelector(s);
const token = new URLSearchParams(location.search).get('t') || '';

// Token aus der Adresszeile entfernen (Verlauf, Screenshots).
if (token) history.replaceState(null, '', location.pathname);

function show(name) {
  document.querySelectorAll('[data-screen]').forEach((s) => { s.hidden = s.dataset.screen !== name; });
  document.querySelector(`[data-screen="${name}"] h1`)?.focus();
}

if (!/^[0-9a-f-]{36}$/i.test(token)) {
  show('error');
} else {
  $('[data-confirm]').addEventListener('click', async (e) => {
    const btn = e.currentTarget;
    btn.disabled = true;
    btn.textContent = 'Einen Moment …';
    try {
      const res = await fetch('/api/haarprofil/confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token }),
      });
      if (res.ok) return show('ok');
      if (res.status === 410 || res.status === 400) return show('error');
      throw new Error();
    } catch {
      const st = $('[data-status]');
      st.className = 'hp-status err';
      st.textContent = 'Das hat gerade nicht geklappt. Bitte versuche es in ein paar Minuten noch einmal.';
      btn.disabled = false;
      btn.textContent = 'Ja, bestätigen';
    }
  });
}
