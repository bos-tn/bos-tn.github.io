/* Click-through viewer for a slide deck exported as images and short videos.
   Markup: figure.deck > .deck-window > .deck-stage > .deck-slide
   Per slide:
     data-title       name shown in the counter and the go-to list
     data-transition  morph | fade | push | cut (used when no clip applies)
     data-in          clip of PowerPoint's own transition into this slide (exported from PowerPoint)
     data-back        the same clip reversed, played when stepping back out of this slide */
(function () {
  'use strict';
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function init(deck) {
    var stage = deck.querySelector('.deck-stage');
    var slides = Array.prototype.slice.call(stage.querySelectorAll('.deck-slide'));
    if (!slides.length) return;
    var bar = deck.querySelector('.deck-bar');
    var btnPrev = bar.querySelector('[data-act="prev"]');
    var btnNext = bar.querySelector('[data-act="next"]');
    var btnFull = bar.querySelector('[data-act="full"]');
    var count = bar.querySelector('.count');
    var jump = bar.querySelector('select');
    var cur = -1;
    var clips = {};
    var busy = null;

    deck.classList.add('on');

    slides.forEach(function (s, i) {
      var o = document.createElement('option');
      o.value = i;
      o.textContent = (i + 1) + '. ' + (s.dataset.title || 'Slide');
      jump.appendChild(o);
    });

    function clip(url) {
      if (!url) return null;
      if (!clips[url]) {
        var v = document.createElement('video');
        v.className = 'deck-tx';
        v.muted = true;
        v.playsInline = true;
        v.setAttribute('playsinline', '');
        v.setAttribute('aria-hidden', 'true');
        v.preload = 'auto';
        v.src = url;
        stage.appendChild(v);
        clips[url] = v;
      }
      return clips[url];
    }

    function load(s) {
      if (!s) return;
      var img = s.querySelector('img');
      if (img) img.loading = 'eager';
      var v = s.querySelector('video');
      if (v && v.preload !== 'auto') v.preload = 'auto';
    }

    function warm(i) {
      [i - 1, i, i + 1, i + 2].forEach(function (k) { load(slides[k]); });
      if (reduced) return;
      if (slides[i + 1]) clip(slides[i + 1].dataset.in);
      if (slides[i]) clip(slides[i].dataset.back);
    }

    function setCurrent(i) {
      slides.forEach(function (s, k) {
        if (k !== i) {
          s.classList.remove('is-current');
          var v = s.querySelector('video');
          if (v) v.pause();
        }
      });
      var to = slides[i];
      to.classList.add('is-current');
      var tv = to.querySelector('video');
      if (tv) {
        try { tv.currentTime = 0; } catch (e) { /* not loaded yet */ }
        var p = tv.play();
        if (p && p.catch) p.catch(function () { /* autoplay blocked; poster stays */ });
      }
    }

    function finishBusy() {
      if (!busy) return;
      var b = busy;
      busy = null;
      clearTimeout(b.timer);
      b.v.onended = null;
      b.v.pause();
      b.v.classList.remove('is-playing');
      if (!b.switched) setCurrent(b.target);
    }

    // Play a transition clip over the stage. The clip's first frame is the old slide,
    // so the old slide stays up until the clip is drawing. Then the new slide is
    // switched in underneath, and the clip ends on it.
    function playClip(v, target, fallback) {
      var b = { v: v, target: target, switched: false, timer: 0 };
      busy = b;
      var started = false;
      function begin() {
        if (started || busy !== b) return;
        started = true;
        v.classList.add('is-playing');
        b.switched = true;
        setCurrent(target);
      }
      v.onended = function () { if (busy === b) finishBusy(); };
      try { v.currentTime = 0; } catch (e) { /* ignore */ }
      if (v.requestVideoFrameCallback) v.requestVideoFrameCallback(begin);
      else v.addEventListener('playing', begin, { once: true });
      var p = v.play();
      if (p && p.catch) p.catch(function () { if (busy === b) { busy = null; clearTimeout(b.timer); fallback(); } });
      // If the clip has not started drawing in 1.2 s, fall back.
      b.timer = setTimeout(function () {
        if (busy === b && !started) { busy = null; v.pause(); fallback(); }
      }, 1200);
    }

    function show(i, animate) {
      i = Math.max(0, Math.min(slides.length - 1, i));
      finishBusy();
      if (i === cur) return;
      var from = cur >= 0 ? slides[cur] : null;
      var to = slides[i];
      var one = i === cur + 1 ? 1 : (i === cur - 1 ? -1 : 0);
      var dir = i > cur ? 1 : -1;
      var kind = ((dir > 0 ? to : from) || to).dataset.transition || 'cut';
      var clipUrl = one === 1 ? to.dataset.in : (one === -1 && from ? from.dataset.back : null);

      cur = i;
      count.textContent = 'Slide ' + (i + 1) + ' of ' + slides.length + ': ' + (to.dataset.title || '');
      jump.value = String(i);
      btnPrev.disabled = i === 0;
      btnNext.disabled = i === slides.length - 1;
      warm(i);

      function emulate() {
        setCurrent(i);
        if (!from || !animate || reduced || kind === 'cut' || !to.animate) return;
        from.classList.add('is-leaving');
        var done = function () { from.classList.remove('is-leaving'); };
        if (kind === 'push') {
          to.animate([{ transform: 'translateY(' + (dir * 100) + '%)' }, { transform: 'none' }],
            { duration: 700, easing: 'ease-in-out' });
          from.animate([{ transform: 'none' }, { transform: 'translateY(' + (-dir * 100) + '%)' }],
            { duration: 700, easing: 'ease-in-out' }).onfinish = done;
        } else {
          to.animate([{ opacity: 0 }, { opacity: 1 }],
            { duration: kind === 'morph' ? 1000 : 700, easing: 'ease-in-out' }).onfinish = done;
        }
      }

      if (from && animate && !reduced && clipUrl) playClip(clip(clipUrl), i, emulate);
      else emulate();
    }

    function step(d) { show(cur + d, true); }

    btnPrev.addEventListener('click', function () { step(-1); });
    btnNext.addEventListener('click', function () { step(1); });
    jump.addEventListener('change', function () { show(parseInt(jump.value, 10), true); });

    // Click like a slide show: left third goes back, the rest goes forward.
    var swiped = false;
    stage.addEventListener('click', function (e) {
      if (swiped) { swiped = false; return; }
      var r = stage.getBoundingClientRect();
      step(e.clientX - r.left < r.width / 3 ? -1 : 1);
    });

    stage.addEventListener('keydown', function (e) {
      var k = e.key;
      if (k === 'ArrowRight' || k === 'PageDown' || k === ' ' || k === 'Enter' || k === 'ArrowDown') { step(1); }
      else if (k === 'ArrowLeft' || k === 'PageUp' || k === 'Backspace' || k === 'ArrowUp') { step(-1); }
      else if (k === 'Home') { show(0, true); }
      else if (k === 'End') { show(slides.length - 1, true); }
      else return;
      e.preventDefault();
    });

    // Swipe on touch screens.
    var x0 = null;
    stage.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') x0 = e.clientX; });
    stage.addEventListener('pointerup', function (e) {
      if (x0 === null) return;
      var dx = e.clientX - x0;
      x0 = null;
      if (Math.abs(dx) > 40) { swiped = true; step(dx < 0 ? 1 : -1); }
    });

    if (deck.requestFullscreen && document.fullscreenEnabled) {
      btnFull.addEventListener('click', function () {
        if (document.fullscreenElement === deck) document.exitFullscreen();
        else deck.requestFullscreen().then(function () { stage.focus(); }).catch(function () {});
      });
      document.addEventListener('fullscreenchange', function () {
        btnFull.textContent = document.fullscreenElement === deck ? 'Exit full screen' : 'Full screen';
      });
    } else {
      btnFull.hidden = true;
    }

    show(0, false);
  }

  function start() {
    Array.prototype.forEach.call(document.querySelectorAll('figure.deck'), init);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
