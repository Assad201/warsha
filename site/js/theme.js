/*
 * Runs before the page is painted, so that a saved dark theme does not flash white.
 * It is a separate file because the security policy of the page refuses inline scripts.
 */
(function () {
  function read(name) {
    try {
      return JSON.parse(localStorage.getItem(name));
    } catch (error) {
      return null; // private mode, or something else wrote here
    }
  }
  var root = document.documentElement;
  var theme = read('warsha.theme');
  if (theme === 'light' || theme === 'dark') root.dataset.theme = theme;
  if (read('warsha.lang') === 'en') {
    root.lang = 'en';
    root.dir = 'ltr';
  }
})();
