// Apply the stored preference before first paint. Storage may be disabled.
(function() {
  try {
    var theme = localStorage.getItem('theme');
    if (theme === 'dark') document.documentElement.setAttribute('data-theme', theme);
  } catch (_) {
    // Keep the document's default theme.
  }
})();
