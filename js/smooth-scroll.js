(function () {
  "use strict";

  var lenis = null;
  var tickerCallback = null;
  var observer = null;
  var motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  function initSmoothScroll() {
    if (motionQuery.matches || typeof window.Lenis !== "function") {
      return;
    }

    if (lenis) {
      return;
    }

    lenis = new window.Lenis({
      lerp: 0.085,
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.5
    });

    if (window.gsap && window.gsap.ticker) {
      tickerCallback = function (time) {
        if (lenis) {
          lenis.raf(time * 1000);
        }
      };
      window.gsap.ticker.add(tickerCallback);
      window.gsap.ticker.lagSmoothing(0);
    } else {
      var raf = function (time) {
        if (!lenis) return;
        lenis.raf(time);
        requestAnimationFrame(raf);
      };
      requestAnimationFrame(raf);
    }

    // Pause page scrolling while the drawing canvas toolbar is open
    observer = new MutationObserver(function () {
      if (!lenis) return;
      var drawingToolbar = document.querySelector('[role="toolbar"][aria-label="Drawing"]');
      if (drawingToolbar) {
        lenis.stop();
      } else {
        lenis.start();
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }

  function destroySmoothScroll() {
    if (observer) {
      observer.disconnect();
      observer = null;
    }
    if (tickerCallback && window.gsap && window.gsap.ticker) {
      window.gsap.ticker.remove(tickerCallback);
      tickerCallback = null;
    }
    if (lenis) {
      lenis.destroy();
      lenis = null;
    }
  }

  // Smooth anchor navigation (e.g. "say hi" -> #contact)
  document.addEventListener("click", function (event) {
    var link = event.target && event.target.closest ? event.target.closest('a[href^="#"]') : null;
    if (!link || !lenis || motionQuery.matches) return;

    var hash = link.getAttribute("href");
    if (!hash || hash === "#") return;

    var target = document.querySelector(hash);
    if (!target) return;

    event.preventDefault();
    lenis.scrollTo(target, { offset: -24, duration: 1.1 });
    if (history.pushState) {
      history.pushState(null, "", hash);
    }
  });

  if (motionQuery.addEventListener) {
    motionQuery.addEventListener("change", function (event) {
      if (event.matches) {
        destroySmoothScroll();
      } else {
        initSmoothScroll();
      }
    });
  }

  if (document.readyState === "complete") {
    initSmoothScroll();
  } else {
    window.addEventListener("load", initSmoothScroll);
  }
})();
