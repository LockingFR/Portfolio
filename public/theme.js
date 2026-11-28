(() => {
  const root = document.documentElement;
  const preference = window.matchMedia('(prefers-color-scheme: light)');
  let selection;

  try {
    selection = localStorage.getItem('nv-theme');
  } catch {
    // Le thème reste utilisable si le navigateur bloque le stockage.
  }

  const apply = () => {
    const light = selection ? selection === 'light' : preference.matches;
    root.dataset.theme = light ? 'light' : 'dark';
    const button = document.querySelector('[data-theme-toggle]');
    if (button) {
      button.setAttribute('aria-pressed', String(light));
      button.title = light ? button.dataset.darkLabel : button.dataset.lightLabel;
    }
  };
  apply();
  preference.addEventListener('change', apply);

  document.addEventListener('DOMContentLoaded', () => {
    const button = document.querySelector('[data-theme-toggle]');
    if (!button) return;
    button.hidden = false;
    apply();
    button.addEventListener('click', () => {
      selection = root.dataset.theme === 'light' ? 'dark' : 'light';
      apply();
      try {
        localStorage.setItem('nv-theme', selection);
      } catch {
        // Le thème choisi s'applique aussi sans persistance.
      }
    });
  });
})();
