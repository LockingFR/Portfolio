const form = document.querySelector('[data-inquiry]');

if (form instanceof HTMLFormElement) {
  const submit = form.querySelector('button[type="submit"]');
  const status = form.querySelector('[data-status]');
  const service = form.querySelector('#service');
  const english = form.dataset.language === 'en';
  const widget = form.querySelector('.cf-turnstile');

  if (service instanceof HTMLSelectElement && form.hasAttribute('data-quote')) {
    const params = new URLSearchParams(location.search);
    const oldWebPlans = ['maquette-pro', 'maquette-standard', 'maquette-starter', 'site-essentiel', 'site-sur-mesure', 'site-vitrine'];
    const requested = params.get('service') ?? (oldWebPlans.includes(params.get('type')) ? 'web' : '');
    if (Array.from(service.options).some((option) => option.value === requested)) {
      service.value = requested;
    }
  }

  const annotate = (message, isError) => {
    status.textContent = message;
    status.toggleAttribute('data-error', isError);
    status.focus();
  };

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (submit.disabled) return;
    const body = new URLSearchParams(new FormData(form));
    if (widget && !body.get('cf-turnstile-response')) {
      annotate(english ? 'Wait for the spam check to finish and try again.' : 'Attendez la fin de la vérification anti-spam, puis réessayez.', true);
      return;
    }
    status.textContent = english ? 'Sending…' : 'Envoi en cours…';
    status.removeAttribute('data-error');
    submit.disabled = true;
    try {
      const response = await fetch(form.action, {
        method: 'POST',
        headers: { accept: 'application/json' },
        body,
        signal: AbortSignal.timeout(17_000),
      });
      const result = await response.json();
      if (response.ok) form.reset();
      annotate(result.message, !response.ok);
    } catch {
      annotate(english ? 'Sending could not be confirmed. Please try again shortly.' : 'L’envoi n’a pas pu être confirmé. Réessayez dans quelques instants.', true);
    } finally {
      if (widget && window.turnstile) window.turnstile.reset();
      submit.disabled = false;
    }
  });
}
