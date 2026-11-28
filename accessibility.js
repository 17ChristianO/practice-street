(function () {
  const root = document.documentElement;
  const body = document.body;
  const toggle = document.getElementById('a11y-toggle');
  const panel = document.getElementById('a11y-panel');
  const contrastBox = document.getElementById('high-contrast');
  const navBox = document.getElementById('simple-nav');

  const MIN = 80, MAX = 160, STEP = 10;
  let settings = { size: 100, contrast: false, simpleNav: false };

  // Load saved settings
  try {
    const saved = JSON.parse(sessionStorage.getItem('a11y-settings'));
    if (saved) settings = { ...settings, ...saved };
  } catch (e) {}

  function apply() {
    // The app's base size lives in --scale (see css/styles.css), so scale that instead of overriding it
    root.style.setProperty('--scale', settings.size / 100);
    body.classList.toggle('high-contrast', settings.contrast);
    body.classList.toggle('simple-nav', settings.simpleNav);
    contrastBox.checked = settings.contrast;
    navBox.checked = settings.simpleNav;
    try {
      sessionStorage.setItem('a11y-settings', JSON.stringify(settings));
    } catch (e) {}
  }

  toggle.addEventListener('click', () => {
    const open = panel.hidden;
    panel.hidden = !open;
    toggle.setAttribute('aria-expanded', open);
  });

  document.getElementById('text-larger').addEventListener('click', () => {
    settings.size = Math.min(MAX, settings.size + STEP);
    apply();
  });
  document.getElementById('text-smaller').addEventListener('click', () => {
    settings.size = Math.max(MIN, settings.size - STEP);
    apply();
  });
  document.getElementById('text-reset').addEventListener('click', () => {
    settings.size = 100;
    apply();
  });

  contrastBox.addEventListener('change', () => {
    settings.contrast = contrastBox.checked;
    apply();
  });
  navBox.addEventListener('change', () => {
    settings.simpleNav = navBox.checked;
    apply();
  });

  document.getElementById('a11y-reset').addEventListener('click', () => {
    settings = { size: 100, contrast: false, simpleNav: false };
    apply();
  });

  // Close the panel with Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !panel.hidden) {
      panel.hidden = true;
      toggle.setAttribute('aria-expanded', 'false');
      toggle.focus();
    }
  });

  apply();
})();