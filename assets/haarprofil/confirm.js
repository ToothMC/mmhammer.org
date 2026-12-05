// Bestätigungsseite für den Double-Opt-in. Bestätigt beim Öffnen automatisch –
// ein Klick auf den Link in der Mail genügt.
//
// Die Bestätigung schickt erst dieses Skript per POST. Mail-Scanner, die Links
// vorab nur abrufen (GET), lösen deshalb nichts aus.

const $ = (s) => document.querySelector(s);
const token = new URLSearchParams(location.search).get('t') || '';

// Token aus der Adresszeile entfernen (Verlauf, Screenshots).
if (token) history.replaceState(null, '', location.pathname);

function show(name) {
  document.querySelectorAll('[data-screen]').forEach((s) => { s.hidden = s.dataset.screen !== name; });
  document.querySelector(`[data-screen="${name}"] h1`)?.focus();
}

async function confirm() {
  const st = $('[data-status]');
  const retry = $('[data-retry]');
  st.className = 'hp-status';
  st.textContent = '';
  retry.hidden = true;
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
    st.className = 'hp-status err';
    st.textContent = 'Das hat gerade nicht geklappt. Bitte versuche es in ein paar Minuten noch einmal.';
    retry.hidden = false;
  }
}

if (!/^[0-9a-f-]{36}$/i.test(token)) {
  show('error');
} else {
  $('[data-retry]').addEventListener('click', confirm);
  confirm();
}
