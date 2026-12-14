(function () {
  "use strict";

  var tabs = Array.prototype.slice.call(document.querySelectorAll(".tab"));
  var panels = Array.prototype.slice.call(document.querySelectorAll(".panel"));
  var prevBtn = document.getElementById("prev");
  var nextBtn = document.getElementById("next");
  var progressNow = document.getElementById("progressNow");
  var dots = Array.prototype.slice.call(document.querySelectorAll(".dot"));

  var current = 0;
  var total = panels.length;
  var switchTimer = null;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function pad(n) {
    return (n < 10 ? "0" : "") + n;
  }

  function showPanel(index, options) {
    var opts = options || {};
    var target = Math.max(0, Math.min(total - 1, index));
    if (target === current && !opts.force) return;

    if (switchTimer) {
      window.clearTimeout(switchTimer);
      switchTimer = null;
    }

    var outgoing = panels[current];
    var incoming = panels[target];

    function swap() {
      // hide every panel except the one that is coming in, so fast
      // repeated clicks can never leave two panels on screen
      panels.forEach(function (panel) {
        panel.classList.remove("is-leaving");
        if (panel !== incoming) panel.setAttribute("hidden", "");
      });
      incoming.removeAttribute("hidden");
      incoming.scrollTop = 0;

      if (!reduceMotion) {
        incoming.classList.add("is-leaving");
        // force reflow so the transition runs from the offset state
        void incoming.offsetWidth;
        incoming.classList.remove("is-leaving");
      }

      incoming.focus({ preventScroll: true });
    }

    current = target;

    if (opts.animate && !reduceMotion) {
      outgoing.classList.add("is-leaving");
      switchTimer = window.setTimeout(swap, 180);
    } else {
      swap();
    }

    tabs.forEach(function (tab, i) {
      var selected = i === current;
      tab.setAttribute("aria-selected", selected ? "true" : "false");
      tab.tabIndex = selected ? 0 : -1;
      tab.classList.toggle("is-active", selected);
    });

    dots.forEach(function (dot, i) {
      dot.classList.toggle("is-active", i === current);
    });

    progressNow.textContent = pad(current + 1);
    prevBtn.disabled = current === 0;
    nextBtn.disabled = current === total - 1;

    if (opts.updateHash) {
      history.replaceState(null, "", "#" + tabs[current].id.replace("tab-", "initiative-"));
    }
  }

  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      var index = Number(tab.dataset.index);
      showPanel(index, { animate: true, updateHash: true });
    });
  });

  prevBtn.addEventListener("click", function () {
    showPanel(current - 1, { animate: true, updateHash: true });
  });

  nextBtn.addEventListener("click", function () {
    showPanel(current + 1, { animate: true, updateHash: true });
  });

  document.querySelector(".tabs").addEventListener("keydown", function (event) {
    var key = event.key;
    var next = null;

    if (key === "ArrowRight") next = (current + 1) % total;
    else if (key === "ArrowLeft") next = (current - 1 + total) % total;
    else if (key === "Home") next = 0;
    else if (key === "End") next = total - 1;

    if (next === null) return;
    event.preventDefault();
    showPanel(next, { animate: true, updateHash: true });
    tabs[current].focus();
  });

  // keep the active tab visible in the horizontally scrollable strip
  function keepTabInView() {
    var tab = tabs[current];
    if (!tab) return;
    tab.scrollIntoView({ block: "nearest", inline: "nearest", behavior: reduceMotion ? "auto" : "smooth" });
  }

  tabs.forEach(function (tab) {
    tab.addEventListener("click", keepTabInView);
  });

  // Deep link: #initiative-2 opens the second manifesto
  var match = /^#initiative-([1-4])$/.exec(window.location.hash || "");
  if (match) {
    showPanel(Number(match[1]) - 1, { force: true });
  } else {
    showPanel(0, { force: true });
  }
})();
