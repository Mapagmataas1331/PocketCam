/* PocketCam site. No dependencies; nothing runs while the tab is hidden. */
(function () {
  "use strict";
  var root = document.documentElement;
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* theme: same cookie as the other ma.cyou sites */
  function readTheme() {
    var m = ("; " + document.cookie).split("; ma.theme=");
    try { if (m.length > 1) return JSON.parse(decodeURIComponent(m[1].split(";")[0])) || {}; } catch (e) {}
    try { return JSON.parse(localStorage.getItem("ma.theme") || "{}") || {}; } catch (e) { return {}; }
  }
  function writeTheme(mode) {
    var s = readTheme(); s.mode = mode;
    var v = JSON.stringify(s);
    try { localStorage.setItem("ma.theme", v); } catch (e) {}
    var host = location.hostname, attrs = ["Path=/", "Max-Age=" + 400 * 86400, "SameSite=Lax"];
    if (host === "ma.cyou" || /\.ma\.cyou$/.test(host)) attrs.push("Domain=ma.cyou");
    if (location.protocol === "https:") attrs.push("Secure");
    document.cookie = "ma.theme=" + encodeURIComponent(v) + "; " + attrs.join("; ");
  }
  var themeBtn = $("#theme");
  function themeLabel() {
    var next = root.classList.contains("dark") ? "light" : "dark";
    themeBtn.setAttribute("aria-label", "Switch to " + next + " theme");
    themeBtn.title = "Switch to " + next + " theme";
  }
  themeBtn.addEventListener("click", function () {
    var dark = !root.classList.contains("dark");
    root.classList.toggle("dark", dark);
    writeTheme(dark ? "dark" : "light");
    themeLabel();
  });
  themeLabel();

  /* reveal on scroll */
  var reveals = $$(".reveal");
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    reveals.forEach(function (el, i) { el.style.transitionDelay = (i % 3) * 60 + "ms"; io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("in"); });
  }

  /* open a FAQ item when a link points straight at it (e.g. #faq-smartscreen) */
  function openFromHash() {
    var el = location.hash && document.getElementById(location.hash.slice(1));
    if (el && el.tagName === "DETAILS") el.open = true;
  }
  window.addEventListener("hashchange", openFromHash);
  openFromHash();

  /* latest release tag, straight from GitHub (the link works without it) */
  fetch("https://api.github.com/repos/Mapagmataas1331/PocketCam/releases/latest")
    .then(function (r) { return r.ok ? r.json() : Promise.reject(); })
    .then(function (d) {
      if (d && d.tag_name) {
        var el = $("#ver");
        el.textContent = d.tag_name + " \u2014 latest release";
        if (d.html_url) el.href = d.html_url;
      }
    })
    .catch(function () {});
})();
