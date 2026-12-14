(function () {
  var key = "jl-theme";
  var root = document.documentElement;
  var saved = localStorage.getItem(key);
  if (saved === "dark" || saved === "light") root.setAttribute("data-theme", saved);
  else if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
    root.setAttribute("data-theme", "dark");
  }
  function label() {
    return root.getAttribute("data-theme") === "dark" ? "Light mode" : "Dark mode";
  }
  document.addEventListener("DOMContentLoaded", function () {
    var btn = document.querySelector("[data-theme-toggle]");
    if (!btn) return;
    btn.textContent = label();
    btn.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      localStorage.setItem(key, next);
      btn.textContent = label();
    });
  });
})();
