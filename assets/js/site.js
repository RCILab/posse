// POSSE project page. A classic script without fetch or modules, so the page also runs from a file or behind a sandboxing proxy.
(function () {
  "use strict";
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  // videos: load and play on click, one at a time; pause when scrolled away
  var vids = $$(".vid video");
  $$(".vid").forEach(function (box) {
    var v = box.querySelector("video"), btn = box.querySelector(".play");
    if (!v || !btn) return;
    btn.addEventListener("click", function () {
      box.classList.add("on");
      v.controls = true;
      var p = v.play();
      if (p && p.catch) p.catch(function () {});
    });
    v.addEventListener("play", function () {
      vids.forEach(function (o) { if (o !== v) o.pause(); });
    });
  });
  if ("IntersectionObserver" in window) {
    var away = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (!e.isIntersecting && !document.fullscreenElement) e.target.pause(); });
    }, { threshold: 0.1 });
    vids.forEach(function (v) { away.observe(v); });
  }

  // gentle reveal
  var rv = $$(".rv");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.05 });
    rv.forEach(function (n) { io.observe(n); });
  } else {
    rv.forEach(function (n) { n.classList.add("in"); });
  }

  // nav: mark the section in view
  var links = $$(".nav-links a"), secs = links.map(function (a) { return document.querySelector(a.getAttribute("href")); });
  function mark() {
    var y = window.scrollY + 140, cur = -1;
    secs.forEach(function (s, i) { if (s && s.offsetTop <= y) cur = i; });
    // the last sections are short: at the bottom of the page the last link wins
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) cur = secs.length - 1;
    links.forEach(function (a, i) { a.classList.toggle("on", i === cur); });
  }
  window.addEventListener("scroll", mark, { passive: true });
  window.addEventListener("resize", mark);
  mark();

  // figures: click to enlarge
  var lb = document.getElementById("lightbox"), lbImg = lb.querySelector("img");
  $$(".fig img").forEach(function (im) {
    im.addEventListener("click", function () { lbImg.src = im.currentSrc || im.src; lbImg.alt = im.alt; lb.classList.add("on"); });
  });
  function shut() { lb.classList.remove("on"); }
  lb.addEventListener("click", shut);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") shut(); });

  // BibTeX copy
  var cp = document.querySelector("#bibtex .copy");
  if (cp) cp.addEventListener("click", function () {
    var code = document.querySelector("#bibtex code"), done = function (t) { cp.textContent = t; setTimeout(function () { cp.textContent = "Copy"; }, 1600); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(code.textContent).then(function () { done("Copied"); }, select);
    } else select();
    function select() {
      var r = document.createRange(); r.selectNodeContents(code);
      var s = window.getSelection(); s.removeAllRanges(); s.addRange(r); done("Selected");
    }
  });
})();
