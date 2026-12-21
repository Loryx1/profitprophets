/**
 * Validierung und Versand der Terminanfrage.
 * Zeigt Erfolg nur, wenn der Server mit {"ok": true} antwortet.
 */

type Rule = (el: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement) => string;

const messages: Record<string, Rule> = {
  vorname: (el) => (el.value.trim() ? '' : 'Bitte geben Sie Ihren Vornamen an.'),
  nachname: (el) => (el.value.trim() ? '' : 'Bitte geben Sie Ihren Nachnamen an.'),
  email: (el) => {
    const v = el.value.trim();
    if (!v) return 'Bitte geben Sie Ihre E-Mail-Adresse an, damit wir antworten können.';
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'Diese E-Mail-Adresse sieht unvollständig aus. Beispiel: name@beispiel.de';
  },
  telefon: (el) => {
    const v = el.value.trim();
    if (!v) return '';
    return /^[0-9 +()/-]{6,40}$/.test(v) ? '' : 'Bitte nur Ziffern, Leerzeichen und + ( ) / - verwenden.';
  },
  anliegen: (el) => (el.value ? '' : 'Bitte wählen Sie aus, worum es geht.'),
  wunschtermin: (el) => {
    if (!el.value) return '';
    const d = new Date(el.value + 'T23:59:59');
    return d.getTime() >= Date.now() ? '' : 'Bitte wählen Sie einen Tag in der Zukunft.';
  },
  nachricht: (el) => (el.value.trim().length >= 10 ? '' : 'Bitte schreiben Sie uns ein paar Worte zu Ihrem Anliegen.'),
  datenschutz: (el) => ((el as HTMLInputElement).checked ? '' : 'Bitte bestätigen Sie den Hinweis zum Datenschutz.'),
};

export function initContactForm() {
  const form = document.querySelector<HTMLFormElement>('[data-cform]');
  if (!form) return;

  const status = form.querySelector<HTMLElement>('[data-status]')!;
  const submit = form.querySelector<HTMLButtonElement>('[data-submit]')!;
  const submitLabel = form.querySelector<HTMLElement>('[data-submit-label]')!;
  const ts = form.querySelector<HTMLInputElement>('[data-ts]');
  if (ts) ts.value = String(Math.floor(Date.now() / 1000));

  // Anliegen vorauswählen, z. B. /kontakt/?anliegen=bewerbung von der Karriereseite
  const pre = new URLSearchParams(location.search).get('anliegen');
  const topicSelect = form.querySelector<HTMLSelectElement>('#f-anliegen');
  if (pre && topicSelect && [...topicSelect.options].some((o) => o.value === pre)) topicSelect.value = pre;

  const dateInput = form.querySelector<HTMLInputElement>('#f-datum');
  if (dateInput) dateInput.min = new Date().toISOString().slice(0, 10);

  const fields = () =>
    Array.from(form.elements).filter(
      (el): el is HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement =>
        (el instanceof HTMLInputElement || el instanceof HTMLSelectElement || el instanceof HTMLTextAreaElement) && el.name in messages,
    );

  const check = (el: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement) => {
    const msg = messages[el.name](el);
    const errId = el.getAttribute('aria-describedby')?.split(' ').find((id) => id.endsWith('-err'));
    const err = errId ? document.getElementById(errId) : null;
    if (err) err.textContent = msg;
    if (msg) el.setAttribute('aria-invalid', 'true');
    else el.removeAttribute('aria-invalid');
    return !msg;
  };

  // Erst nach dem ersten Verlassen eines Feldes prüfen, danach live korrigieren
  for (const el of fields()) {
    el.addEventListener('blur', () => {
      if (el.value || el.getAttribute('aria-invalid')) check(el);
    });
    el.addEventListener('input', () => {
      if (el.getAttribute('aria-invalid')) check(el);
    });
    el.addEventListener('change', () => {
      if (el.getAttribute('aria-invalid')) check(el);
    });
  }

  const show = (kind: 'ok' | 'error', title: string, text: string) => {
    status.dataset.kind = kind;
    status.innerHTML = '';
    const strong = document.createElement('strong');
    strong.textContent = title;
    const p = document.createElement('p');
    p.textContent = text;
    status.append(strong, p);
    status.focus({ preventScroll: true });
    status.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };

  let sending = false;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (sending) return;

    const invalid = fields().filter((el) => !check(el));
    if (invalid.length) {
      status.innerHTML = '';
      delete status.dataset.kind;
      invalid[0].focus();
      return;
    }

    sending = true;
    submit.setAttribute('aria-busy', 'true');
    submit.disabled = true;
    submitLabel.textContent = 'Wird gesendet …';

    try {
      const res = await fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' },
      });
      let data: { ok?: boolean; message?: string } | null = null;
      try {
        data = await res.json();
      } catch {
        data = null;
      }

      if (res.ok && data?.ok === true) {
        form.reset();
        if (ts) ts.value = String(Math.floor(Date.now() / 1000));
        show('ok', 'Vielen Dank, Ihre Anfrage ist bei uns angekommen.', 'Wir melden uns in der Regel innerhalb von [Antwortzeit] bei Ihnen.');
      } else if (res.status === 422 && data?.message) {
        show('error', 'Bitte prüfen Sie Ihre Angaben.', data.message);
      } else {
        throw new Error(data?.message || `HTTP ${res.status}`);
      }
    } catch {
      show(
        'error',
        'Ihre Anfrage konnte leider nicht gesendet werden.',
        'Es ist nichts bei uns angekommen. Bitte versuchen Sie es später noch einmal oder rufen Sie uns direkt an. Ihre Eingaben bleiben erhalten.',
      );
    } finally {
      sending = false;
      submit.removeAttribute('aria-busy');
      submit.disabled = false;
      submitLabel.textContent = 'Anfrage senden';
    }
  });
}
