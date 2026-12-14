/* Math 3.0: the light and dark themes.
   Light is the default for every reader. A saved choice of dark wins. This
   file loads in <head> without defer, so the theme is set before the first
   paint and the page does not flash. */
(function () {
  "use strict";
  var KEY = "math3-theme";
  var root = document.documentElement;
  var PAPER = { light: "#ffffff", dark: "#141518" };

  function saved() {
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  }

  function apply(theme) {
    root.setAttribute("data-theme", theme);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", PAPER[theme]);
    var button = document.querySelector(".theme-switch");
    if (button) {
      var dark = theme === "dark";
      button.setAttribute("aria-pressed", dark ? "true" : "false");
    }
  }

  root.classList.add("js");
  apply(saved() === "dark" ? "dark" : "light");

  document.addEventListener("DOMContentLoaded", function () {
    var button = document.querySelector(".theme-switch");
    if (!button) return;
    button.hidden = false;
    apply(root.getAttribute("data-theme"));
    button.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      apply(next);
      try { localStorage.setItem(KEY, next); } catch (e) { /* private mode: keep it for this page */ }
    });
  });
})();
