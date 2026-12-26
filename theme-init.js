/* Pre-paint theme bootstrap: apply stored visual theme + light/dark
   before first paint so there is no flash of the default skin.
   External file (not inline) to satisfy the CSP script-src 'self'. */
(function () {
  try {
    var raw = window.localStorage.getItem('pdfstudio.settings.v1');
    var settings = raw ? JSON.parse(raw) : {};
    var themes = ['seal', 'swiss', 'workstation', 'warm-paper', 'ios-native', 'ios27'];
    document.documentElement.dataset.visual =
      themes.indexOf(settings.visualTheme) >= 0 ? settings.visualTheme : 'ios-native';
    var dark = settings.theme === 'dark' ||
      (settings.theme !== 'light' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    document.documentElement.lang = settings.language === 'en' ? 'en' : 'zh-Hant-TW';
    document.documentElement.dataset.language = settings.language === 'en' ? 'en' : 'zh-TW';
    document.documentElement.dataset.a11yFont =
      settings.accessibilityFontScale === 'large' || settings.accessibilityFontScale === 'extra-large'
        ? settings.accessibilityFontScale : 'standard';
    document.documentElement.dataset.a11yContrast = settings.accessibilityHighContrast ? 'true' : 'false';
    document.documentElement.dataset.a11yMotion =
      settings.accessibilityMotion === 'reduce' ||
      (settings.accessibilityMotion !== 'full' && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
        ? 'reduce' : 'full';
    document.documentElement.dataset.a11yTransparency =
      settings.accessibilityReduceTransparency ||
      window.matchMedia('(prefers-reduced-transparency: reduce)').matches ? 'reduce' : 'full';
    document.documentElement.dataset.a11yTouch = settings.accessibilityLargeTouchTargets ? 'true' : 'false';
    document.documentElement.dataset.a11yBold = settings.accessibilityBoldText ? 'true' : 'false';
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', dark ? '#000000' : '#f2f2f7');
  } catch (e) { /* storage unavailable: React applies defaults */ }
})();
