(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const entries = [...document.querySelectorAll('.entry')];
  const hash = entry => entry.querySelector('a').hash;
  const byHash = new Map(entries.map(entry => [hash(entry), entry]));
  const track = $('#track');
  const search = $('#search');
  const plot = $('#plot');
  const tip = $('#tip');
  const viewer = $('dialog');
  const film = $('#film');
  const stage = $('#stage');
  const slide = $('#slide');
  const title = entry => entry.querySelector('strong').textContent;
  const date = entry => entry.querySelector('time').textContent;
  const category = entry => entry.querySelector('.category').textContent;
  const scope = $('#timeline');

  // Reserve one target per deck before distributing the remaining space by date.
  // Keep the same positions when filtering so the time axis stays put.
  const timeline = entries.slice().reverse().map(entry => {
    const link = document.createElement('a');
    link.href = hash(entry);
    link.setAttribute('aria-label', [title(entry), category(entry), date(entry)].join(', '));
    link.append(document.createElement('i'));
    link.addEventListener('pointerenter', event => {
      if (event.pointerType !== 'touch') preview(entry, link);
    });
    link.addEventListener('focus', () => preview(entry, link));
    link.addEventListener('pointerleave', hideTip);
    link.addEventListener('blur', hideTip);
    $('#peaks').append(link);
    return {entry, link, time: Date.parse(entry.querySelector('time').dateTime), slides: Number(entry.dataset.slides)};
  });

  function hideTip() { tip.hidden = true; }
  function preview(entry, link) {
    if (viewer.open) return;
    const meta = document.createElement('small');
    meta.textContent = [date(entry), category(entry), entry.dataset.slides + (entry.dataset.slides === '1' ? ' slide' : ' slides')].join(' · ');
    tip.replaceChildren(title(entry), meta);
    const box = link.getBoundingClientRect();
    const frame = $('.scope').getBoundingClientRect();
    tip.hidden = false;
    const left = box.right - frame.left + 7;
    const flip = box.left - frame.left - tip.offsetWidth - 7;
    tip.style.left = Math.max(5, left + tip.offsetWidth < frame.width ? left : flip) + 'px';
    tip.style.top = Math.max(5, box.top - frame.top - tip.offsetHeight / 2) + 'px';
  }

  function draw() {
    hideTip();
    const width = plot.clientWidth;
    if (!width) return;
    const height = plot.clientHeight;
    const baseline = Math.round(height * .61);
    const start = timeline[0].time;
    const end = timeline[timeline.length - 1].time;
    const gap = 18;
    const spare = width - 80 - gap * (timeline.length - 1);
    let grid = '';
    let wave = 'M0 ' + baseline;
    let previousYear;
    const visible = [];
    timeline.forEach(({entry, link, time, slides}, i) => {
      const x = 32 + i * gap + spare * (time - start) / (end - start);
      const year = new Date(time).getUTCFullYear();
      if (year !== previousYear) {
        const boundary = Math.round(x - 16);
        grid += `<line x1="${boundary}" x2="${boundary}" y2="${height - 30}"/>`;
        grid += `<text x="${boundary + 6}" y="${height - 11}">${year}</text>`;
        previousYear = year;
      }
      const amplitude = 12 + (baseline - 35) * Math.sqrt(slides / maxSlides);
      link.style.left = x + 'px';
      link.style.top = baseline - amplitude + 'px';
      link.hidden = entry.hidden;
      if (!link.hidden) visible.push({x, amplitude});
    });
    // Start each damped oscillation at its exact peak and settle before the next.
    visible.forEach(({x, amplitude}, i) => {
      const span = Math.min(110, (visible[i + 1]?.x ?? width + 5) - x - 5);
      wave += ` L${x - 5} ${baseline} L${x} ${baseline - amplitude}`;
      for (let t = 1; t < span; t++) {
        const y = amplitude * Math.exp(-t / 16) * Math.cos(t * .45) * (1 - t / span);
        wave += ` L${(x + t).toFixed(1)} ${(baseline - y).toFixed(1)}`;
      }
      wave += ` L${x + span} ${baseline}`;
    });
    plot.querySelector('svg').innerHTML = grid + `<path d="${wave} H${width}"/>`;
  }
  const maxSlides = Math.max(...timeline.map(point => point.slides));
  scope.hidden = false;
  $('.scroll').addEventListener('scroll', hideTip);
  new ResizeObserver(draw).observe(plot);

  function filterArchive() {
    const terms = search.value.toLowerCase().trim().split(/\s+/);
    let count = 0;
    for (const entry of entries) {
      const text = entry.textContent.toLowerCase();
      entry.hidden = (track.value !== 'all' && entry.dataset.track !== track.value) ||
        !terms.every(term => text.includes(term));
      if (!entry.hidden) count++;
    }
    $('#count').textContent = count;
    $('#empty').hidden = count > 0;
    $('#entries').hidden = count === 0;
    draw();
    const first = $('#peaks a:not([hidden])');
    if (first) $('.scroll').scrollLeft = Math.max(0, first.offsetLeft - 44);
  }
  track.addEventListener('change', filterArchive);
  search.addEventListener('input', filterArchive);
  $('#empty button').addEventListener('click', () => {
    search.value = '';
    track.value = 'all';
    filterArchive();
    search.focus();
  });
  filterArchive();

  let current;
  let index;
  let total;
  let root;
  let motion;
  let transitions;
  const number = n => String(n).padStart(2, '0');
  const imageURL = n => root + 's' + number(n) + '.jpg';
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const play = $('#play');
  const video = stage.querySelector('video');
  let sequence = 0;

  function showStill() {
    slide.src = imageURL(index);
    slide.alt = title(current) + ', slide ' + index;
  }

  function stopClip() {
    sequence++;
    video.onended = video.onplaying = video.onerror = null;
    video.pause();
    video.hidden = true;
    video.removeAttribute('src');
    video.load();
  }

  // Most exports include the incoming transition and every build in one clip.
  // The weather station has separate forward/reverse transitions and simulations.
  function playClip(file, transition = false) {
    stopClip();
    const request = sequence;
    video.src = root + file + '.mp4';
    video.muted = true;
    play.hidden = false;
    play.textContent = 'Pause';
    video.onplaying = () => {
      video.hidden = false;
      // Update the still only once the clip covers the outgoing slide.
      showStill();
      play.textContent = 'Pause';
    };
    video.onended = () => {
      if (transition) {
        video.hidden = true;
        if (motion.has(index)) {
          playClip('s' + number(index));
          return;
        }
      }
      play.hidden = !motion.has(index) && !transitions.has(index);
      play.textContent = 'Replay';
    };
    video.onerror = () => {
      showStill();
      video.hidden = true;
      play.textContent = 'Retry';
      $('#detail').textContent = 'Animation unavailable. Showing the still slide.';
    };
    video.play().catch(() => {
      if (request !== sequence || video.error) return;
      showStill();
      play.textContent = 'Play';
    });
  }
  function startAnimation() {
    if (transitions.has(index)) playClip('t' + number(index), true);
    else if (motion.has(index)) playClip('s' + number(index));
  }
  play.onclick = () => {
    if (video.error || video.ended || !video.hasAttribute('src')) startAnimation();
    else if (video.paused) video.play().catch(() => { play.textContent = 'Play'; });
    else {
      video.pause();
      play.textContent = 'Resume';
    }
  };

  function zoom(active) {
    stage.classList.toggle('zoomed', active);
    $('#zoom').setAttribute('aria-pressed', active);
    $('#zoom').textContent = active ? 'Zoom out' : 'Zoom in';
    stage.scrollTop = 0;
    stage.scrollLeft = 0;
  }
  function go(n) {
    if (n < 1 || n > total) return;
    const previous = index;
    stopClip();
    index = n;
    zoom(false);
    $('#position').textContent = n + ' / ' + total;
    $('#prev').disabled = n === 1;
    $('#next').disabled = n === total;
    film.querySelector('[aria-current]')?.removeAttribute('aria-current');
    const active = film.children[n - 1];
    active.setAttribute('aria-current', 'true');
    film.scrollLeft = active.offsetLeft - (film.clientWidth - active.offsetWidth) / 2;
    play.hidden = !motion.has(n) && !transitions.has(n);
    play.textContent = 'Play';
    if (!reducedMotion.matches) {
      if (previous === n + 1 && transitions.has(previous)) playClip('t' + number(previous) + 'r', true);
      else if (!previous || previous <= n) startAnimation();
      else if (motion.has(n) && transitions.size) playClip('s' + number(n));
    }
    if (!previous || !video.hasAttribute('src')) showStill();
  }
  function show(entry) {
    hideTip();
    current = entry;
    index = 0;
    root = entry.dataset.root || $('#entries').dataset.root + hash(entry).slice(1) + '/';
    motion = new Set(entry.dataset.motion.split(',').filter(Boolean).map(Number));
    transitions = new Set(entry.dataset.transitions.split(',').filter(Boolean).map(Number));
    viewer.classList.toggle('has-animation', motion.size > 0 || transitions.size > 0);
    total = Number(entry.dataset.shown);
    stage.classList.toggle('poster', entry.dataset.poster === 'true');
    $('#deck-title').textContent = title(entry);
    const preview = total < Number(entry.dataset.slides) ? ' · Preview · ' + total + ' of ' + entry.dataset.slides + ' slides' : '';
    $('#detail').textContent = category(entry) + ' · ' + date(entry) + preview;
    film.replaceChildren();
    film.hidden = $('#prev').hidden = $('#next').hidden = total === 1;
    for (let n = 1; n <= total; n++) {
      const button = document.createElement('button');
      const img = new Image();
      img.alt = '';
      img.src = imageURL(n);
      button.setAttribute('aria-label', 'Slide ' + n);
      button.append(img);
      button.addEventListener('click', () => go(n));
      film.append(button);
    }
    if (!viewer.open) viewer.showModal();
    go(1);
  }
  $('#prev').onclick = () => go(index - 1);
  $('#next').onclick = () => go(index + 1);
  $('#zoom').onclick = stage.onclick = () => zoom(!stage.classList.contains('zoomed'));
  viewer.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      go(index + (event.key === 'ArrowRight' ? 1 : -1));
    }
  });
  let touch;
  stage.addEventListener('touchstart', event => {
    touch = event.touches.length === 1 && !stage.classList.contains('zoomed') ? event.touches[0] : null;
  }, {passive: true});
  stage.addEventListener('touchend', event => {
    if (!touch) return;
    const dx = event.changedTouches[0].clientX - touch.clientX;
    const dy = event.changedTouches[0].clientY - touch.clientY;
    touch = null;
    if (Math.abs(dx) > Math.max(45, Math.abs(dy) * 1.5)) {
      event.preventDefault();
      go(index + (dx < 0 ? 1 : -1));
    }
  }, {passive: false});

  // A deck gets one history entry. Direct links also work without a prior visit.
  document.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (!link || !byHash.has(link.hash) || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    history.pushState({presentation: true}, '', link.hash);
    show(byHash.get(link.hash));
  });
  function syncViewer() {
    if (location.hash === '#timeline') scope.open = true;
    const entry = byHash.get(location.hash);
    if (entry) show(entry);
    else if (viewer.open) viewer.close();
  }
  function closeViewer() {
    if (history.state?.presentation) history.back();
    else {
      history.replaceState(null, '', location.pathname + location.search);
      viewer.close();
    }
  }
  $('#close').onclick = closeViewer;
  viewer.addEventListener('cancel', event => {
    event.preventDefault();
    closeViewer();
  });
  viewer.addEventListener('close', () => {
    stopClip();
    hideTip();
  });
  $('a[href="#timeline"]').addEventListener('click', () => { scope.open = true; });
  window.addEventListener('hashchange', syncViewer);
  syncViewer();
})();
