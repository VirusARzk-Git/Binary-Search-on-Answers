(() => {
  const slides = Array.from(document.querySelectorAll('.slide'));
  const totalSlides = slides.length;
  let currentIndex = 0;

  const prevBtn = document.getElementById('prev-btn');
  const nextBtn = document.getElementById('next-btn');
  const slideCounter = document.getElementById('slide-counter');
  const progressDots = document.getElementById('progress-dots');
  const drawer = document.getElementById('slide-drawer');
  const drawerList = document.getElementById('drawer-list');
  const slideMenuBtn = document.getElementById('slide-menu-btn');
  const closeDrawerBtn = document.getElementById('close-drawer-btn');
  const fullscreenBtn = document.getElementById('fullscreen-btn');
  const restartBtn = document.getElementById('restart-btn');

  // Build progress dots & drawer outline
  slides.forEach((slide, idx) => {
    const title = slide.dataset.title || `Slide ${idx + 1}`;

    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'dot-btn';
    dot.title = `${idx + 1}. ${title}`;
    dot.setAttribute('aria-label', `Go to slide ${idx + 1}: ${title}`);
    dot.addEventListener('click', () => goToSlide(idx));
    progressDots.appendChild(dot);

    const li = document.createElement('li');
    const itemBtn = document.createElement('button');
    itemBtn.type = 'button';
    itemBtn.className = 'drawer-item';
    itemBtn.innerHTML = `<span class="drawer-num">${String(idx + 1).padStart(2, '0')}</span><span>${title}</span>`;
    itemBtn.addEventListener('click', () => {
      goToSlide(idx);
      drawer.classList.add('hidden');
    });
    li.appendChild(itemBtn);
    drawerList.appendChild(li);
  });

  const dotButtons = Array.from(progressDots.querySelectorAll('.dot-btn'));
  const drawerButtons = Array.from(drawerList.querySelectorAll('.drawer-item'));

  // Slide 3 line-by-line reveal state
  const s3Steps = Array.from(document.querySelectorAll('#s3-timeline .reveal-step'));
  let s3Revealed = 0;

  function renderS3Reveal() {
    s3Steps.forEach((el, idx) => {
      el.classList.toggle('is-visible', idx < s3Revealed);
      el.classList.toggle('is-current', idx === s3Revealed - 1);
    });
  }

  // Generic per-slide reveal groups (Slides 5 & 6)
  const revealGroupState = new Map();
  const s5RangeBadge = document.getElementById('s5-range-badge');
  const s5RangeStates = ['[?, ?]', '[1, ?]', '[1, 11]'];

  function renderSlideRevealGroup(slideEl) {
    const group = slideEl.querySelector('[data-reveal-group]');
    if (!group) return;
    const items = Array.from(group.querySelectorAll('.slide-reveal-item'));
    const count = revealGroupState.get(slideEl) ?? 0;
    items.forEach((el, idx) => {
      el.classList.toggle('is-visible', idx < count);
      el.classList.toggle('is-current', idx === count - 1);
    });

    if (s5RangeBadge && group.contains(s5RangeBadge)) {
      const stateIdx = Math.max(0, Math.min(s5RangeStates.length - 1, count - items.length));
      const nextText = s5RangeStates[stateIdx];
      if (s5RangeBadge.textContent !== nextText) {
        s5RangeBadge.textContent = nextText;
        s5RangeBadge.classList.remove('pop');
        void s5RangeBadge.offsetWidth;
        s5RangeBadge.classList.add('pop');
      }
    }
  }

  // Slide 6 stepped reveal state
  const s6Card = document.getElementById('s6-card');
  const s6Intro = document.getElementById('s6-intro');
  const s6LinearBlock = document.getElementById('s6-linear-block');
  const s6LinearComp = document.getElementById('s6-linear-comp');
  const s6Tle1 = document.getElementById('s6-tle-1');
  const s6Tle2 = document.getElementById('s6-tle-2');
  const s6CanWeDoBetter = document.getElementById('s6-can-we-do-better');
  const s6MaxSteps = 6;
  let s6Revealed = 0;

  function renderS6Reveal() {
    if (!s6Card) return;
    s6Intro?.classList.toggle('is-visible', s6Revealed >= 1);
    s6LinearBlock?.classList.toggle('is-visible', s6Revealed >= 2);
    if (s6LinearComp) {
      const nextText = s6Revealed >= 3 ? 'O(max(bowls) × n)' : 'O(???)';
      if (s6LinearComp.textContent !== nextText) {
        s6LinearComp.textContent = nextText;
        s6LinearComp.classList.remove('pop');
        void s6LinearComp.offsetWidth;
        s6LinearComp.classList.add('pop');
      }
    }
    s6Tle1?.classList.toggle('is-visible', s6Revealed >= 4);
    s6Tle2?.classList.toggle('is-visible', s6Revealed >= 5);
    s6CanWeDoBetter?.classList.toggle('is-visible', s6Revealed >= 6);
  }

  // Shared range-halving stepper for Slide 8 (full narration) & Slide 9 (concise ?? -> calculation)
  function createRangeStepper({ cardId, varsId, lineId, narrationId, bowls, limit, threshold, concise, yellowOnly }) {
    const card = document.getElementById(cardId);
    const varsEl = document.getElementById(varsId);
    const lineEl = document.getElementById(lineId);
    const narrationEl = document.getElementById(narrationId);
    const maxK = Math.max(...bowls);

    const steps = [];
    let low = 1;
    let high = maxK;

    steps.push({
      low, high, mid: null, mins: null,
      lines: [
        concise
          ? { cls: '', html: `<code>bowls = [${bowls.join(', ')}]</code>, <code>m = ${limit}</code> &nbsp;|&nbsp; range: <code>[1, ${maxK}]</code>` }
          : { cls: '', html: `We want the slowest speed in <code>[1, ${maxK}]</code> so Simran finishes <code>[${bowls.join(', ')}]</code> within <strong>${limit} minutes</strong>.` }
      ]
    });

    while (low < high) {
      const mid = Math.floor((low + high) / 2);
      const perBowl = bowls.map((b) => Math.ceil(b / mid));
      const mins = perBowl.reduce((sum, x) => sum + x, 0);
      const ok = mins <= limit;
      const nextLow = ok ? low : mid + 1;
      const nextHigh = ok ? mid : high;

      if (concise) {
        const line1Ask = {
          cls: 'mid-line',
          html: `<code>mid = ??</code>`
        };
        const line1Ans = {
          cls: 'mid-line',
          html: `<code>mid = (${low} + ${high}) // 2 = <strong>${mid}</strong></code>`
        };
        const line2Ask = {
          cls: 'question-line',
          html: `<code>time(${mid}) = ??</code>`
        };
        const line2Ans = {
          cls: ok ? 'time-good' : 'time-bad',
          html: `<code>time(${mid}) = ${perBowl.join(' + ')} = <strong>${mins}</strong></code> &nbsp;(${ok ? `&le; ${limit} &mdash; Possible` : `&gt; ${limit} &mdash; Not possible`})`
        };
        const line3Ask = {
          cls: 'question-line',
          html: `<code>new range = [??, ??]</code>`
        };
        const line3Ans = {
          cls: ok ? 'time-good' : 'time-bad',
          html: ok
            ? `<code>high = mid = ${nextHigh}</code> &nbsp;&rarr;&nbsp; <code>[${nextLow}, ${nextHigh}]</code>`
            : `<code>low = mid + 1 = ${nextLow}</code> &nbsp;&rarr;&nbsp; <code>[${nextLow}, ${nextHigh}]</code>`
        };

        steps.push({ low, high, mid: null, midAsk: true, mins: null, lines: [line1Ask] });
        steps.push({ low, high, mid, mins: null, lines: [line1Ans] });
        steps.push({ low, high, mid, mins: null, minsAsk: true, lines: [line1Ans, line2Ask] });
        steps.push({ low, high, mid, mins, lines: [line1Ans, line2Ans] });
        steps.push({ low, high, mid, mins, lines: [line1Ans, line2Ans, line3Ask] });
        steps.push({ low: nextLow, high: nextHigh, mid: null, mins, lines: [line1Ans, line2Ans, line3Ans] });
      } else {
        const line1 = {
          cls: 'mid-line',
          html: `<strong>Let&rsquo;s find the middle speed:</strong> <code>mid = (${low} + ${high}) // 2 = ${mid}</code>`
        };
        const line2 = {
          cls: ok ? 'time-good' : 'time-bad',
          html: `<strong>Time taken if Simran eats at this speed:</strong> <strong>${mins} minutes</strong> &mdash; compared to <strong>${limit} minutes</strong> (${ok ? `&le; ${limit}, finishes in time!` : `&gt; ${limit}, too slow!`})`
        };
        const line3 = {
          cls: 'question-line',
          html: ok
            ? `Speed <code>${mid}</code> works in ${mins} mins (&le; ${limit}). What will be our new range?`
            : `Speed <code>${mid}</code> takes ${mins} mins (&gt; ${limit}). What will be our new range?`
        };
        const line4 = {
          cls: ok ? 'time-good' : 'time-bad',
          html: ok
            ? `Keep <code>${mid}</code> as a possible answer and cross out everything faster (&gt; ${mid}): set <code>high = mid = ${nextHigh}</code>.`
            : `Speed <code>${mid}</code> and everything slower (&le; ${mid}) won&rsquo;t work &mdash; cross them out and set <code>low = mid + 1 = ${nextLow}</code>.`
        };
        steps.push({ low, high, mid, mins: null, lines: [line1] });
        steps.push({ low, high, mid, mins, lines: [line1, line2] });
        steps.push({ low, high, mid, mins, lines: [line1, line2, line3] });
        steps.push({ low: nextLow, high: nextHigh, mid: null, mins, lines: [line1, line2, line3, line4] });
      }

      low = nextLow;
      high = nextHigh;
    }

    if (concise) {
      steps.push({
        low, high, mid: null, mins: null,
        lines: [
          { cls: 'now-what-line', html: `<code>low == high == ${low}</code> &nbsp;&rarr;&nbsp; k = ??` }
        ]
      });
      steps.push({
        low, high, mid: null, mins: null, done: true,
        lines: [
          { cls: 'answer-line', html: `<code>low == high == ${low}</code> &nbsp;&rarr;&nbsp; k = ${low}` }
        ]
      });
    } else {
      steps.push({
        low, high, mid: null, mins: null, converged: true,
        lines: [
          { cls: '', html: `<code>low</code> and <code>high</code> are now the same: <code>low = ${low}</code>, <code>high = ${high}</code>!` },
          { cls: 'now-what-line', html: `Now what?` }
        ]
      });
      steps.push({
        low, high, mid: null, mins: null, converged: true, done: true,
        lines: [
          { cls: '', html: `<code>low</code> and <code>high</code> are now the same: <code>low = ${low}</code>, <code>high = ${high}</code>!` },
          { cls: 'now-what-line', html: `Now what?` },
          { cls: 'answer-line', html: `You found the answer! Simran&rsquo;s minimum speed is k = ${low} gulab jaamuns/min.` }
        ]
      });
    }

    let revealed = 0;

    function render() {
      if (!card) return;
      const st = steps[revealed];

      if (varsEl) {
        const midDisplay = st.midAsk ? '??' : (st.mid ?? '—');
        const timeDisplay = st.minsAsk ? `?? / ${limit} mins` : (st.mins !== null ? `${st.mins} / ${limit} mins` : '—');
        varsEl.innerHTML = `
          <span class="s8-var-pill low">low = ${st.low}</span>
          <span class="s8-var-pill high">high = ${st.high}</span>
          <span class="s8-var-pill ${st.mid !== null ? 'mid' : ''}">mid = ${midDisplay}</span>
          <span class="s8-var-pill">time = ${timeDisplay}</span>
        `;
      }

      if (lineEl) {
        lineEl.innerHTML = '';
        for (let v = 1; v <= maxK; v++) {
          const cell = document.createElement('div');
          const zoneClass = yellowOnly ? 'zone-yellow' : (v < threshold ? 'zone-bad' : 'zone-good');
          cell.className = `mini-cell ${maxK > 15 ? 'compact ' : ''}${zoneClass}`;
          if (v < st.low || v > st.high) cell.classList.add('crossed');
          if (st.mid === v) cell.classList.add('is-mid');
          if (st.done && v === st.low) cell.classList.add('is-answer');

          const ptrs = [];
          if (st.low === v) ptrs.push('L');
          if (st.mid === v) ptrs.push('M');
          if (st.high === v) ptrs.push('H');

          cell.innerHTML = `<span class="mini-v">${v}</span><span class="mini-ptr">${ptrs.join('/')}</span>`;
          lineEl.appendChild(cell);
        }
      }

      if (narrationEl) {
        narrationEl.innerHTML = '';
        st.lines.forEach((item, idx) => {
          const div = document.createElement('div');
          div.className = `s8-line ${item.cls}`;
          if (idx < st.lines.length - 1) div.style.animation = 'none';
          div.innerHTML = item.html;
          narrationEl.appendChild(div);
        });
      }
    }

    return {
      selector: `#${cardId}`,
      reset(atEnd) {
        revealed = atEnd ? steps.length - 1 : 0;
        render();
      },
      step(dir) {
        if (dir > 0 && revealed < steps.length - 1) {
          revealed++;
          render();
          return true;
        }
        if (dir < 0 && revealed > 0) {
          revealed--;
          render();
          return true;
        }
        return false;
      },
      render
    };
  }

  const s8Stepper = createRangeStepper({
    cardId: 's8-card', varsId: 's8-vars', lineId: 's8-mini-line', narrationId: 's8-narration',
    bowls: [3, 6, 7, 11], limit: 8, threshold: 4, concise: false, yellowOnly: false
  });

  const s9Stepper = createRangeStepper({
    cardId: 's9-card', varsId: 's9-vars', lineId: 's9-mini-line', narrationId: 's9-narration',
    bowls: [30, 11, 23, 4, 20], limit: 6, threshold: 23, concise: true, yellowOnly: true
  });

  function goToSlide(nextIdx) {
    if (nextIdx < 0 || nextIdx >= totalSlides || nextIdx === currentIndex) return;

    const prevSlide = slides[currentIndex];
    const nextSlide = slides[nextIdx];
    const goingForward = nextIdx > currentIndex;

    prevSlide.classList.remove('active');
    prevSlide.classList.toggle('exit-left', goingForward);

    nextSlide.classList.remove('exit-left');
    nextSlide.classList.add('active');

    currentIndex = nextIdx;

    if (nextSlide.querySelector('#s3-timeline')) {
      s3Revealed = goingForward ? 0 : s3Steps.length;
      renderS3Reveal();
    }
    if (nextSlide.querySelector('#sim-bowls-grid')) {
      simRevealed = goingForward ? 0 : simMaxSteps;
      renderSimReveal();
    }
    if (nextSlide.querySelector('#s5-calc-card')) {
      s5CalcRevealed = goingForward ? 0 : s5CalcMaxSteps;
      renderS5CalcReveal();
    }
    if (nextSlide.querySelector('#s6-card')) {
      s6Revealed = goingForward ? 0 : s6MaxSteps;
      renderS6Reveal();
    }
    if (nextSlide.querySelector(s8Stepper.selector)) s8Stepper.reset(!goingForward);
    if (nextSlide.querySelector(s9Stepper.selector)) s9Stepper.reset(!goingForward);
    if (nextSlide.querySelector('#s10-card')) {
      s10Revealed = goingForward ? 0 : s10MaxSteps;
      renderS10Reveal();
    }
    const group = nextSlide.querySelector('[data-reveal-group]');
    if (group) {
      const len = group.querySelectorAll('.slide-reveal-item').length + Number(group.dataset.extraSteps || 0);
      revealGroupState.set(nextSlide, goingForward ? 0 : len);
      renderSlideRevealGroup(nextSlide);
    }

    syncNavUI();
    window.history.replaceState(null, '', `#slide-${currentIndex + 1}`);
  }

  function advanceDeck(dir) {
    const activeSlide = slides[currentIndex];
    if (activeSlide.querySelector('#s3-timeline')) {
      if (dir > 0 && s3Revealed < s3Steps.length) {
        s3Revealed++;
        renderS3Reveal();
        return;
      }
      if (dir < 0 && s3Revealed > 0) {
        s3Revealed--;
        renderS3Reveal();
        return;
      }
    }
    if (activeSlide.querySelector('#sim-bowls-grid')) {
      if (dir > 0 && simRevealed < simMaxSteps) {
        simRevealed++;
        renderSimReveal();
        return;
      }
      if (dir < 0 && simRevealed > 0) {
        simRevealed--;
        renderSimReveal();
        return;
      }
    }
    if (activeSlide.querySelector('#s5-calc-card')) {
      if (dir > 0 && s5CalcRevealed < s5CalcMaxSteps) {
        s5CalcRevealed++;
        renderS5CalcReveal();
        return;
      }
      if (dir < 0 && s5CalcRevealed > 0) {
        s5CalcRevealed--;
        renderS5CalcReveal();
        return;
      }
    }
    if (activeSlide.querySelector('#s6-card')) {
      if (dir > 0 && s6Revealed < s6MaxSteps) {
        s6Revealed++;
        renderS6Reveal();
        return;
      }
      if (dir < 0 && s6Revealed > 0) {
        s6Revealed--;
        renderS6Reveal();
        return;
      }
    }
    if (activeSlide.querySelector(s8Stepper.selector) && s8Stepper.step(dir)) return;
    if (activeSlide.querySelector(s9Stepper.selector) && s9Stepper.step(dir)) return;
    if (activeSlide.querySelector('#s10-card')) {
      if (dir > 0 && s10Revealed < s10MaxSteps) {
        s10Revealed++;
        renderS10Reveal();
        return;
      }
      if (dir < 0 && s10Revealed > 0) {
        s10Revealed--;
        renderS10Reveal();
        return;
      }
    }
    const group = activeSlide.querySelector('[data-reveal-group]');
    if (group) {
      const len = group.querySelectorAll('.slide-reveal-item').length + Number(group.dataset.extraSteps || 0);
      const count = revealGroupState.get(activeSlide) ?? 0;
      if (dir > 0 && count < len) {
        revealGroupState.set(activeSlide, count + 1);
        renderSlideRevealGroup(activeSlide);
        return;
      }
      if (dir < 0 && count > 0) {
        revealGroupState.set(activeSlide, count - 1);
        renderSlideRevealGroup(activeSlide);
        return;
      }
    }
    goToSlide(currentIndex + dir);
  }

  function syncNavUI() {
    slideCounter.textContent = `${currentIndex + 1} / ${totalSlides}`;
    prevBtn.disabled = currentIndex === 0;
    nextBtn.disabled = currentIndex === totalSlides - 1;

    dotButtons.forEach((btn, i) => btn.classList.toggle('active', i === currentIndex));
    drawerButtons.forEach((btn, i) => btn.classList.toggle('active', i === currentIndex));
  }

  prevBtn.addEventListener('click', () => advanceDeck(-1));
  nextBtn.addEventListener('click', () => advanceDeck(1));
  if (restartBtn) restartBtn.addEventListener('click', () => goToSlide(0));

  slideMenuBtn.addEventListener('click', () => drawer.classList.toggle('hidden'));
  closeDrawerBtn.addEventListener('click', () => drawer.classList.add('hidden'));

  fullscreenBtn.addEventListener('click', () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  });

  // Primary Keyboard Navigation: Left & Right Arrow Keys
  document.addEventListener('keydown', (e) => {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || document.activeElement?.isContentEditable) {
      return;
    }

    if (e.key === 'ArrowRight') {
      e.preventDefault();
      advanceDeck(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      advanceDeck(-1);
    } else if (e.key === 'Escape') {
      drawer.classList.add('hidden');
    } else if (e.key === 'g' || e.key === 'G') {
      drawer.classList.toggle('hidden');
    } else if (e.key === 'f' || e.key === 'F') {
      fullscreenBtn.click();
    }
  });

  // Touch swipe support
  let touchStartX = null;
  document.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0]?.clientX ?? null;
  }, { passive: true });
  document.addEventListener('touchend', (e) => {
    if (touchStartX === null) return;
    const dx = (e.changedTouches[0]?.clientX ?? touchStartX) - touchStartX;
    if (Math.abs(dx) > 55) {
      advanceDeck(dx < 0 ? 1 : -1);
    }
    touchStartX = null;
  }, {passive: true });

  // =========================================================
  // SLIDE 4: INTERACTIVE SPEED K SIMULATOR (2 MODES, LINE-BY-LINE)
  // =========================================================
  const simBowls = [3, 6, 7, 11];
  const simLimit = 8;
  let simK = 3;
  let simMode = 'minutes'; // 'minutes' | 'bowls'
  let simRevealed = 0;
  let simStepCount = 0;
  let simMaxSteps = 0;
  let simBowlBadges = [];

  const simModeToggle = document.getElementById('sim-mode-toggle');
  const simModeBtns = Array.from(document.querySelectorAll('#sim-mode-toggle .mode-opt'));
  const simRevealAllBtn = document.getElementById('sim-reveal-all');
  const kMinusBtn = document.getElementById('k-minus');
  const kPlusBtn = document.getElementById('k-plus');
  const kValueEl = document.getElementById('k-value');
  const simVerdictEl = document.getElementById('sim-verdict');
  const simBowlsGrid = document.getElementById('sim-bowls-grid');
  const simSummaryEl = document.getElementById('sim-summary');

  function calcTotalMinutes(bowls, k) {
    return bowls.reduce((sum, b) => sum + Math.ceil(b / k), 0);
  }

  function renderSimReveal() {
    const stepEls = simBowlsGrid.querySelectorAll('.sim-step-item');
    stepEls.forEach((el, idx) => {
      el.classList.toggle('is-visible', idx < simRevealed);
      el.classList.toggle('is-current', idx === simRevealed - 1);
    });

    simBowlBadges.forEach(({ badge, endStep, minsNeeded }) => {
      const done = simRevealed >= endStep;
      badge.textContent = done ? `${minsNeeded} min${minsNeeded > 1 ? 's' : ''}` : '? mins';
      badge.classList.toggle('pending', !done);
    });

    simSummaryEl.classList.toggle('is-visible', simRevealed >= simStepCount + 1);
    simVerdictEl.classList.toggle('is-visible', simRevealed >= simStepCount + 2);
    if (simRevealAllBtn) {
      simRevealAllBtn.textContent = simRevealed >= simMaxSteps ? 'Reset' : 'Reveal All';
    }
  }

  function renderSimulator() {
    const maxBowl = Math.max(...simBowls);
    simK = Math.max(1, Math.min(simK, maxBowl));
    kValueEl.textContent = simK;
    kMinusBtn.disabled = simK <= 1;
    kPlusBtn.disabled = simK >= maxBowl;

    const perBowlMins = simBowls.map((b) => Math.ceil(b / simK));
    const totalMins = perBowlMins.reduce((a, b) => a + b, 0);
    const isValid = totalMins <= simLimit;

    simVerdictEl.className = `verdict-banner reveal-sim ${isValid ? 'good' : 'bad'}`;
    simVerdictEl.innerHTML = isValid
      ? `<span>&#10004; <strong>Works!</strong> At <code>k = ${simK}</code> jaamuns/min, Simran finishes in <strong>${totalMins} minutes</strong> (&le; ${simLimit} min limit).</span><span>Can she go even slower?</span>`
      : `<span>&#10008; <strong>Too Slow!</strong> At <code>k = ${simK}</code> jaamuns/min, Simran needs <strong>${totalMins} minutes</strong> (&gt; ${simLimit} min limit).</span><span>She needs a faster speed!</span>`;

    simBowlsGrid.innerHTML = '';
    simBowlBadges = [];
    let runningMinute = 1;
    let stepCursor = 0;

    simBowls.forEach((bowlCount, idx) => {
      const minsNeeded = perBowlMins[idx];
      const card = document.createElement('div');
      card.className = 'bowl-card';

      const head = document.createElement('div');
      head.className = 'bowl-card-head';
      head.innerHTML = `<span class="bowl-title">Bowl ${idx + 1} (${bowlCount} gulab jaamuns)</span><span class="bowl-mins-badge pending">? mins</span>`;
      const badge = head.querySelector('.bowl-mins-badge');
      card.appendChild(head);

      if (simMode === 'minutes') {
        const chunks = document.createElement('div');
        chunks.className = 'minute-chunks';

        let remaining = bowlCount;
        const maxRowsToShow = 5;
        for (let m = 0; m < Math.min(minsNeeded, maxRowsToShow); m++) {
          const eaten = Math.min(simK, remaining);
          remaining -= eaten;

          const row = document.createElement('div');
          row.className = 'minute-row reveal-sim sim-step-item';
          row.innerHTML = `<span class="min-tag">Minute ${runningMinute + m}</span><span class="count-pill">${eaten}</span>`;
          chunks.appendChild(row);
          stepCursor++;
        }

        if (minsNeeded > maxRowsToShow) {
          const extraMins = minsNeeded - maxRowsToShow;
          const extra = document.createElement('div');
          extra.className = 'minute-row reveal-sim sim-step-item';
          extra.innerHTML = `<span class="min-tag">&hellip;</span><span class="count-pill">+${extraMins} min${extraMins > 1 ? 's' : ''}</span>`;
          chunks.appendChild(extra);
          stepCursor++;
        }

        card.appendChild(chunks);
      } else {
        const chunks = document.createElement('div');
        chunks.className = 'minute-chunks';

        const decVal = Number((bowlCount / simK).toFixed(2));
        const divRow = document.createElement('div');
        divRow.className = 'minute-row mode2-step reveal-sim sim-step-item';
        divRow.innerHTML = `<span class="min-tag">${bowlCount} / ${simK}</span><span class="count-pill">= ${decVal}</span>`;
        chunks.appendChild(divRow);
        stepCursor++;

        const ceilRow = document.createElement('div');
        ceilRow.className = 'minute-row mode2-step mode2-ceil reveal-sim sim-step-item';
        ceilRow.innerHTML = `<span class="min-tag">&rarr;</span><span class="count-pill ceil-pill">${minsNeeded} min${minsNeeded > 1 ? 's' : ''}</span>`;
        chunks.appendChild(ceilRow);
        stepCursor++;

        card.appendChild(chunks);
      }

      simBowlBadges.push({ badge, endStep: stepCursor, minsNeeded });
      runningMinute += minsNeeded;
      simBowlsGrid.appendChild(card);
    });

    const parts = perBowlMins.join(' + ');
    simSummaryEl.className = 'sim-footer-summary reveal-sim';
    simSummaryEl.textContent = `Total Minutes: ${parts} = ${totalMins} minutes (Limit: ${simLimit} mins)`;

    simStepCount = stepCursor;
    simMaxSteps = simStepCount + 2;
    simRevealed = 0;
    renderSimReveal();
  }

  simModeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextMode = btn.dataset.mode;
      if (nextMode !== simMode) {
        simMode = nextMode;
        simModeBtns.forEach((b) => b.classList.toggle('active', b === btn));
        simModeToggle.classList.toggle('is-bowls', simMode === 'bowls');
        renderSimulator();
      }
      btn.blur();
    });
  });

  if (simRevealAllBtn) {
    simRevealAllBtn.addEventListener('click', () => {
      simRevealed = simRevealed >= simMaxSteps ? 0 : simMaxSteps;
      renderSimReveal();
      simRevealAllBtn.blur();
    });
  }

  kMinusBtn.addEventListener('click', () => { simK--; renderSimulator(); kMinusBtn.blur(); });
  kPlusBtn.addEventListener('click', () => { simK++; renderSimulator(); kPlusBtn.blur(); });
  renderSimulator();

  // =========================================================
  // SLIDE 7: MONOTONICITY CHART
  // =========================================================
  const monoChartEl = document.getElementById('monotonic-chart');
  const monoBowls = [3, 6, 7, 11];
  const monoLimit = 8;
  const maxMonoK = 11;
  const monoData = [];
  for (let k = 1; k <= maxMonoK; k++) {
    monoData.push({ k, mins: calcTotalMinutes(monoBowls, k) });
  }
  const maxMinsVal = monoData[0].mins; // 27

  monoData.forEach(({ k, mins }, idx) => {
    const col = document.createElement('div');
    col.className = 'bar-col';

    const stateClass = k === 4 ? 'best' : mins <= monoLimit ? 'good' : 'bad';
    const heightPct = Math.max(12, Math.round((mins / maxMinsVal) * 100));

    col.innerHTML = `
      <span class="bar-val">${mins}m</span>
      <div class="bar-fill ${stateClass}" style="height: ${heightPct}%; animation-delay: ${idx * 45}ms" title="k=${k}: ${mins} minutes"></div>
      <span class="bar-label">k=${k}</span>
      <span class="bar-status ${stateClass}">${mins <= monoLimit ? (k === 4 ? 'BEST' : 'OK') : 'NO'}</span>
    `;
    monoChartEl.appendChild(col);
  });

  // =========================================================
  // SLIDE 10: STEP-BY-STEP PYTHON CODE & ANIMATED COMPLEXITY
  // =========================================================
  const s10Card = document.getElementById('s10-card');
  const codeLinesEl = document.getElementById('code-lines');
  const s10TimeCard = document.getElementById('s10-time-card');
  const s10TimeVal = document.getElementById('s10-time-val');
  const s10Tc1 = document.getElementById('s10-tc-1');
  const s10Tc2 = document.getElementById('s10-tc-2');
  const s10SpaceCard = document.getElementById('s10-space-card');

  const s10MaxSteps = 22;
  let s10Revealed = 0;

  function buildPythonLines(step) {
    if (step === 0) {
      return [{ html: '<span class="code-placeholder"># Let\'s build the solution line by line...</span>', fresh: true }];
    }

    const lines = [];
    const add = (html, sinceStep, changedOnStep = []) => {
      if (step >= sinceStep) {
        lines.push({ html, fresh: step === sinceStep || changedOnStep.includes(step) });
      }
    };

    // 1. Function signature
    add('def min_eating_speed(bowls, m):', 1);

    // 2 & 3. low, high as ? then values together
    if (step === 2) {
      add('    low = <span class="code-q">?</span>', 2);
      add('    high = <span class="code-q">?</span>', 2);
    } else if (step >= 3) {
      add('    low = 1', 3);
      add('    high = max(bowls)', 3);
    }

    // 4 & 5. while ?? then while low < high:
    if (step === 4) {
      add('', 4);
      add('    while <span class="code-q">??</span>:', 4);
    } else if (step >= 5) {
      add('', 5);
      add('    while low &lt; high:', 5);
    }

    // 6 & 7. mid = ? then mid = (low + high) // 2
    if (step === 6) {
      add('        mid = <span class="code-q">?</span>', 6);
    } else if (step >= 7) {
      add('        mid = (low + high) // 2', 7);
    }

    // 8. time_taken = 0
    add('        time_taken = 0', 8);

    // 9 & 10. loop and time_taken += ?? then ceil
    if (step >= 9) {
      add('        for b in bowls:', 9);
      if (step === 9) {
        add('            time_taken += <span class="code-q">??</span>', 9);
      } else {
        add('            time_taken += math.ceil(b / mid)', 10);
      }
    }

    // 11, 12, 13. if time_taken <= m, comment on condition line, high = mid
    if (step >= 11) {
      add('', 11);
      const ifComment = step >= 12 ? '  <span class="code-comment"># possible! try slower</span>' : '';
      add(`        if time_taken &lt;= m:${ifComment}`, 11, [12]);
      add('            high = mid', 13);
    }

    // 14, 15, 16. else, comment on else line, low = mid + 1
    if (step >= 14) {
      const elseComment = step >= 15 ? '  <span class="code-comment"># too slow! need faster</span>' : '';
      add(`        else:${elseComment}`, 14, [15]);
      add('            low = mid + 1', 16);
    }

    // 17. return ans
    add('', 17);
    add('    return low  <span class="code-comment"># ans</span>', 17);

    return lines;
  }

  function renderS10Reveal() {
    if (!s10Card) return;

    if (codeLinesEl) {
      const lines = buildPythonLines(s10Revealed);
      codeLinesEl.innerHTML = '';
      lines.forEach((line) => {
        const div = document.createElement('div');
        div.className = `code-line${line.fresh ? ' is-new' : ''}`;
        div.innerHTML = line.html === '' ? '&nbsp;' : line.html;
        codeLinesEl.appendChild(div);
      });
    }

    s10TimeCard?.classList.toggle('is-visible', s10Revealed >= 18);
    s10Tc1?.classList.toggle('is-visible', s10Revealed >= 19);
    s10Tc2?.classList.toggle('is-visible', s10Revealed >= 20);
    if (s10TimeVal) {
      const nextText = s10Revealed >= 21 ? 'O(n log(max(bowls)))' : 'O(???)';
      if (s10TimeVal.textContent !== nextText) {
        s10TimeVal.textContent = nextText;
        s10TimeVal.classList.remove('pop');
        void s10TimeVal.offsetWidth;
        s10TimeVal.classList.add('pop');
      }
    }
    s10SpaceCard?.classList.toggle('is-visible', s10Revealed >= 22);
  }

  // =========================================================
  // SLIDE 5: TIME TAKEN AT SPEED K (STEP-BY-STEP)
  // =========================================================
  const s5CalcCard = document.getElementById('s5-calc-card');
  const s5cStep1 = document.getElementById('s5c-step-1');
  const s5cBowlFormula = document.getElementById('s5c-bowl-formula');
  const s5cStep2 = document.getElementById('s5c-step-2');
  const s5cStep3 = document.getElementById('s5c-step-3');
  const s5cCostVal = document.getElementById('s5c-cost-val');
  const s5cCostNote = document.getElementById('s5c-cost-note');
  const s5CalcMaxSteps = 5;
  let s5CalcRevealed = 0;

  function renderS5CalcReveal() {
    if (!s5CalcCard) return;
    s5cStep1?.classList.toggle('is-visible', s5CalcRevealed >= 1);
    if (s5cBowlFormula) {
      const nextText = s5CalcRevealed >= 2 ? 'ceil(b / k)' : '??';
      if (s5cBowlFormula.textContent !== nextText) {
        s5cBowlFormula.textContent = nextText;
        s5cBowlFormula.classList.remove('pop');
        void s5cBowlFormula.offsetWidth;
        s5cBowlFormula.classList.add('pop');
      }
    }
    s5cStep2?.classList.toggle('is-visible', s5CalcRevealed >= 3);
    s5cStep3?.classList.toggle('is-visible', s5CalcRevealed >= 4);
    if (s5cCostVal) {
      const nextCost = s5CalcRevealed >= 5 ? 'O(n)' : 'O(??)';
      if (s5cCostVal.textContent !== nextCost) {
        s5cCostVal.textContent = nextCost;
        s5cCostVal.classList.remove('pop');
        void s5cCostVal.offsetWidth;
        s5cCostVal.classList.add('pop');
      }
    }
    s5cCostNote?.classList.toggle('is-visible', s5CalcRevealed >= 5);
  }

  // =========================================================
  // SLIDE 12: QUIZ REVEAL TOGGLES
  // =========================================================
  document.querySelectorAll('.reveal-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = document.getElementById(btn.dataset.target);
      const isHidden = target.classList.toggle('hidden');
      btn.textContent = isHidden ? 'Reveal Answer' : 'Hide Answer';
    });
  });

  // Restore slide from URL hash and render all initial views after all state is initialized
  const hashMatch = window.location.hash.match(/^#slide-(\d+)$/);
  if (hashMatch) {
    const target = Number(hashMatch[1]) - 1;
    if (target >= 0 && target < totalSlides) {
      slides[0].classList.remove('active');
      slides[target].classList.add('active');
      currentIndex = target;
    }
  }
  renderS3Reveal();
  renderS5CalcReveal();
  renderS6Reveal();
  s8Stepper.render();
  s9Stepper.render();
  renderS10Reveal();
  slides.forEach((s) => renderSlideRevealGroup(s));
  syncNavUI();
})();
