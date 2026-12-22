(function () {
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var header = document.getElementById("header");
  var sticky = document.getElementById("stickyCta");
  var hero = document.querySelector(".hero");
  var heroImg = document.getElementById("heroImg");
  var ticking = false;

  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      var y = window.scrollY || window.pageYOffset;
      if (header) header.classList.toggle("is-stuck", y > 40);
      if (sticky && hero) sticky.classList.toggle("on", y > hero.offsetHeight * 0.7);
      checkCounters();
      if (!reduce && heroImg && y < window.innerHeight * 1.2) {
        var shift = Math.min(y * 0.16, 90);
        heroImg.style.transform = "translate3d(0," + shift.toFixed(1) + "px,0) scale(1.06)";
      }
      ticking = false;
    });
  }

  var items = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -12% 0px", threshold: 0.12 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add("in"); });
  }

  var counters = document.querySelectorAll("[data-count]");
  /* the number is correct from first paint; the count-up below is only decoration */
  counters.forEach(function (el) { el.textContent = el.getAttribute("data-count"); });
  function runCounter(el) {
    var target = parseInt(el.getAttribute("data-count"), 10) || 0;
    if (reduce) { el.textContent = String(target); return; }
    var start = performance.now(), dur = 1400;
    function step(now) {
      var p = Math.min((now - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = String(Math.round(target * eased));
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var pending = Array.prototype.slice.call(counters);
  function runOnce(el) {
    var i = pending.indexOf(el);
    if (i > -1) { pending.splice(i, 1); runCounter(el); }
  }
  if ("IntersectionObserver" in window) {
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { runOnce(e.target); co.unobserve(e.target); }
      });
    }, { threshold: 0.35 });
    counters.forEach(function (el) { co.observe(el); });
  } else {
    counters.forEach(runCounter);
    pending = [];
  }
  /* fallback: a fast scroll that jumps past a counter still lands on the number */
  function checkCounters() {
    if (!pending.length) return;
    var vh = window.innerHeight;
    pending.slice().forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < vh * 0.92) runOnce(el);
    });
  }

  var form = document.querySelector("form[data-mailto]");
  if (form) {
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var firstBad = null;
      Array.prototype.forEach.call(form.elements, function (el) {
        if (!el.name || el.tagName === "BUTTON") return;
        el.style.borderColor = "";
        if (el.required && el.value.trim().length < 2 && !firstBad) firstBad = el;
        if (el.type === "tel" && el.value.replace(/\D/g, "").length < 7 && !firstBad) firstBad = el;
      });
      if (firstBad) { firstBad.focus(); firstBad.style.borderColor = "#C05F2C"; return; }

      var lines = [];
      Array.prototype.forEach.call(form.elements, function (el) {
        if (!el.name || el.tagName === "BUTTON" || el.tagName === "FIELDSET") return;
        var label = form.querySelector('label[for="' + el.id + '"]');
        var name = label ? label.textContent.trim() : el.name;
        lines.push(name + ": " + el.value.trim());
      });
      var subject = form.getAttribute("data-subject") || "Website enquiry";
      var url = "mailto:" + form.getAttribute("data-mailto") +
        "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(lines.join("\n"));
      window.location.href = url;
      var btn = form.querySelector("button");
      if (btn) btn.textContent = "Opening your email app…";
    });
  }

  var yr = document.getElementById("yr");
  if (yr) yr.textContent = String(new Date().getFullYear());

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();
  if (heroImg && !reduce) heroImg.style.transform = "translate3d(0,0,0) scale(1.06)";
})();
