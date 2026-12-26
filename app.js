(() => {
  'use strict';

  const SVG_NS = 'http://www.w3.org/2000/svg';

  const penEl = document.getElementById('fountainPen');
  const siteHeader = document.getElementById('siteHeader');
  const heroReveal = document.getElementById('heroReveal');
  const pageWrapper = document.getElementById('pageWrapper');
  const inkThreadSvg = document.getElementById('inkThreadSvg');

  const wordPath = document.getElementById('calligraphyWordPath');
  const dotPath = document.getElementById('calligraphyDotPath');
  const underlinePath = document.getElementById('calligraphyUnderlinePath');
  const heroSvg = document.getElementById('heroCalligraphySvg');

  const aboutBodyBlock = document.querySelector('[data-handwrite="about-body"]');
  const aboutPills = document.querySelector('.skill-pills');
  const contactCtaWrap = document.getElementById('contactCtaWrap');
  const eyebrows = Array.from(document.querySelectorAll('.eyebrow'));
  const processSteps = Array.from(document.querySelectorAll('.process-step'));
  const workCards = Array.from(document.querySelectorAll('.work-card'));

  function getPenDimensions() {
    return {
      w: penEl.offsetWidth || 54,
      h: penEl.offsetHeight || 186,
    };
  }

  let introDone = false;
  let timeline = []; // [{ path, svg, len, startDist, endDist, pageY, kind, meta }]
  let scrollAnchors = []; // [{ scrollY, dist }]
  let totalTimelineDist = 0;

  const penState = {
    x: window.innerWidth * 0.35,
    y: window.innerHeight * 0.45,
  };

  // ==================== CURSIVE FONT + UP-DOWN PEN MASK ENGINE ====================
  function wrapLinesToWidth(svg, words, font, fontSize, fontWeight, maxLineW) {
    const temp = document.createElementNS(SVG_NS, 'text');
    temp.setAttribute('font-family', font);
    temp.setAttribute('font-size', `${fontSize}`);
    temp.setAttribute('font-weight', fontWeight);
    temp.style.visibility = 'hidden';
    svg.appendChild(temp);

    const wrapped = [];
    let current = '';

    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      temp.textContent = candidate;
      let w = 0;
      try {
        w = temp.getComputedTextLength();
      } catch (_) {
        w = candidate.length * fontSize * 0.48;
      }
      if (current && w > maxLineW) {
        wrapped.push(current);
        current = word;
      } else {
        current = candidate;
      }
    }
    if (current) wrapped.push(current);
    svg.removeChild(temp);
    return wrapped;
  }

  function buildHandwritingSVGs() {
    const hwSvgs = Array.from(document.querySelectorAll('.hw-svg'));
    const isMobile = window.innerWidth <= 640;
    let maskCounter = 0;

    hwSvgs.forEach((svg) => {
      svg.innerHTML = '';
      const raw = svg.dataset.hwText || '';
      const font = svg.dataset.hwFont || "'Alex Brush', 'Dancing Script', cursive";
      const baseFontSize = Number(svg.dataset.hwSize || 52);
      const baseLineH = Number(svg.dataset.hwLine || 62);
      const color = svg.dataset.hwColor || '#17309e';
      const align = svg.dataset.hwAlign || 'left';
      const isStep = svg.classList.contains('hw-svg--step');
      const isStepDesc = svg.classList.contains('hw-svg--step-desc');
      const isBody = svg.classList.contains('hw-svg--body') || isStepDesc;

      const fontSize = isMobile
        ? isStep ? 34 : isStepDesc ? 20 : isBody ? 21 : 42
        : baseFontSize;
      const lineHeight = isMobile
        ? Math.round(fontSize * 1.38)
        : baseLineH;

      const svgW = isMobile
        ? isStep ? 240 : isStepDesc ? 310 : 370
        : isStep ? 250 : isStepDesc ? 340 : 620;

      const fontWeight = isBody ? '500' : '400';

      let lines;
      if (isMobile && !isStep) {
        const words = raw.replace(/\|/g, ' ').trim().split(/\s+/);
        lines = wrapLinesToWidth(svg, words, font, fontSize, fontWeight, svgW - 14);
      } else {
        lines = raw.split('|');
      }

      const svgH = lines.length * lineHeight + Math.round(fontSize * 0.45);

      svg.setAttribute('viewBox', `0 0 ${svgW} ${svgH}`);
      if (!isStep && !isStepDesc) {
        svg.style.maxWidth = `${svgW}px`;
      }

      const defs = document.createElementNS(SVG_NS, 'defs');
      svg.appendChild(defs);

      lines.forEach((line, li) => {
        const baselineY = li * lineHeight + fontSize + 2;
        const textX = align === 'center' ? svgW * 0.5 : 4;

        const textEl = document.createElementNS(SVG_NS, 'text');
        textEl.setAttribute('x', `${textX}`);
        textEl.setAttribute('y', `${baselineY}`);
        textEl.setAttribute('fill', color);
        textEl.setAttribute('font-family', font);
        textEl.setAttribute('font-size', `${fontSize}`);
        textEl.setAttribute('font-weight', fontWeight);
        if (align === 'center') {
          textEl.setAttribute('text-anchor', 'middle');
        }
        textEl.textContent = line;
        svg.appendChild(textEl);

        // Measure rendered bounding box cleanly
        let bbox = { x: align === 'center' ? svgW * 0.15 : 4, y: baselineY - fontSize * 0.78, width: svgW * 0.7, height: fontSize * 0.9 };
        try {
          const measured = textEl.getBBox();
          if (measured && measured.width > 4) {
            bbox = measured;
          }
        } catch (_) {
          // Use fallback bbox
        }

        // Build realistic up-and-down pen writing wave across [bbox.x, bbox.x + bbox.width]
        const stepX = isBody ? 10 : 13;
        const startX = bbox.x - 4;
        const endX = bbox.x + bbox.width + 6;
        const centerY = bbox.y + bbox.height * 0.52;
        const amp = Math.max(4, bbox.height * 0.22);

        const pts = [{ x: startX, y: centerY }];
        let idx = 0;
        for (let x = startX + stepX * 0.5; x < endX - stepX * 0.3; x += stepX) {
          const dir = idx % 2 === 0 ? -1 : 1;
          pts.push({ x, y: centerY + dir * amp });
          idx++;
        }
        pts.push({ x: endX, y: centerY });

        let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
        for (let i = 1; i < pts.length; i++) {
          const prev = pts[i - 1];
          const curr = pts[i];
          const mx = ((prev.x + curr.x) * 0.5).toFixed(1);
          const my = ((prev.y + curr.y) * 0.5).toFixed(1);
          d += ` Q ${prev.x.toFixed(1)} ${prev.y.toFixed(1)}, ${mx} ${my}`;
        }
        d += ` L ${endX.toFixed(1)} ${centerY.toFixed(1)}`;

        const maskId = `hw-mask-${++maskCounter}`;
        const mask = document.createElementNS(SVG_NS, 'mask');
        mask.setAttribute('id', maskId);
        mask.setAttribute('maskUnits', 'userSpaceOnUse');

        const maskPath = document.createElementNS(SVG_NS, 'path');
        maskPath.setAttribute('d', d);
        maskPath.setAttribute('fill', 'none');
        maskPath.setAttribute('stroke', '#ffffff');
        maskPath.setAttribute('stroke-width', `${Math.max(20, bbox.height * 0.76).toFixed(1)}`);
        maskPath.setAttribute('stroke-linecap', 'round');
        maskPath.setAttribute('stroke-linejoin', 'round');
        maskPath.classList.add('hw-mask-path');

        mask.appendChild(maskPath);
        defs.appendChild(mask);

        textEl.setAttribute('mask', `url(#${maskId})`);
      });
    });
  }

  function setPenTransform(x, y, angleDeg, blurPx = 0) {
    const { w, h } = getPenDimensions();
    const tx = x - w * 0.5;
    const ty = y - h * 0.99;
    penEl.style.opacity = '1';
    penEl.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) rotate(${angleDeg.toFixed(2)}deg)`;
    penEl.style.filter = blurPx > 0.15 ? `blur(${blurPx.toFixed(2)}px)` : 'none';
  }

  function svgPointToViewport(svg, pt) {
    const ctm = svg.getScreenCTM();
    if (!ctm) {
      const r = svg.getBoundingClientRect();
      return { x: r.left + r.width * 0.5, y: r.top + r.height * 0.5 };
    }
    return {
      x: pt.x * ctm.a + pt.y * ctm.c + ctm.e,
      y: pt.x * ctm.b + pt.y * ctm.d + ctm.f,
    };
  }

  function svgPointToPage(svg, pt) {
    const vp = svgPointToViewport(svg, pt);
    const wrapRect = pageWrapper.getBoundingClientRect();
    return {
      x: vp.x - wrapRect.left,
      y: vp.y - wrapRect.top,
    };
  }

  function completeIntroImmediately() {
    wordPath.style.strokeDasharray = `${wordPath.getTotalLength()}`;
    wordPath.style.strokeDashoffset = '0';
    dotPath.style.strokeDasharray = `${dotPath.getTotalLength()}`;
    dotPath.style.strokeDashoffset = '0';
    dotPath.style.fillOpacity = '1';
    underlinePath.style.strokeDasharray = `${underlinePath.getTotalLength()}`;
    underlinePath.style.strokeDashoffset = '0';
    siteHeader.classList.add('is-visible');
    heroReveal.classList.add('is-visible');
    introDone = true;
    buildUnifiedTimeline();
    updateScrollAnimation(true);
  }

  // ==================== 1. INTRO CALLIGRAPHY ANIMATION ====================
  function runIntroAnimation() {
    buildHandwritingSVGs();

    if (window.scrollY > 20) {
      completeIntroImmediately();
      return;
    }

    const wordLen = wordPath.getTotalLength();
    const dotLen = dotPath.getTotalLength();
    const underLen = underlinePath.getTotalLength();

    wordPath.style.strokeDasharray = `${wordLen}`;
    wordPath.style.strokeDashoffset = `${wordLen}`;
    dotPath.style.strokeDasharray = `${dotLen}`;
    dotPath.style.strokeDashoffset = `${dotLen}`;
    dotPath.style.fillOpacity = '0';
    underlinePath.style.strokeDasharray = `${underLen}`;
    underlinePath.style.strokeDashoffset = `${underLen}`;

    const T_WORD = 1150;
    const T_JUMP1 = 1300;
    const T_DOT = 1430;
    const T_JUMP2 = 1580;
    const T_UNDER = 2150;

    const startTime = performance.now();
    let lastPt = null;

    function easeOutCubic(t) {
      return 1 - Math.pow(1 - t, 3);
    }

    function easeInOutQuad(t) {
      return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    }

    function tick(now) {
      if (window.scrollY > 20 && !introDone) {
        completeIntroImmediately();
        return;
      }

      const elapsed = now - startTime;
      let vpPt = null;
      let targetAngle = 28;
      let speedBlur = 0;

      if (elapsed <= T_WORD) {
        const t = Math.min(1, elapsed / T_WORD);
        const drawLen = wordLen * t;
        wordPath.style.strokeDashoffset = `${wordLen - drawLen}`;
        vpPt = svgPointToViewport(heroSvg, wordPath.getPointAtLength(drawLen));
      } else if (elapsed <= T_JUMP1) {
        wordPath.style.strokeDashoffset = '0';
        const t = easeInOutQuad((elapsed - T_WORD) / (T_JUMP1 - T_WORD));
        const pFrom = svgPointToViewport(heroSvg, wordPath.getPointAtLength(wordLen));
        const pTo = svgPointToViewport(heroSvg, dotPath.getPointAtLength(0));
        vpPt = {
          x: pFrom.x + (pTo.x - pFrom.x) * t,
          y: pFrom.y + (pTo.y - pFrom.y) * t - Math.sin(t * Math.PI) * 26,
        };
        speedBlur = Math.sin(t * Math.PI) * 1.1;
      } else if (elapsed <= T_DOT) {
        const t = Math.min(1, (elapsed - T_JUMP1) / (T_DOT - T_JUMP1));
        dotPath.style.strokeDashoffset = `${dotLen * (1 - t)}`;
        dotPath.style.fillOpacity = `${t}`;
        vpPt = svgPointToViewport(heroSvg, dotPath.getPointAtLength(dotLen * t));
      } else if (elapsed <= T_JUMP2) {
        dotPath.style.strokeDashoffset = '0';
        dotPath.style.fillOpacity = '1';
        const t = easeInOutQuad((elapsed - T_DOT) / (T_JUMP2 - T_DOT));
        const pFrom = svgPointToViewport(heroSvg, dotPath.getPointAtLength(dotLen));
        const pTo = svgPointToViewport(heroSvg, underlinePath.getPointAtLength(0));
        vpPt = {
          x: pFrom.x + (pTo.x - pFrom.x) * t,
          y: pFrom.y + (pTo.y - pFrom.y) * t - Math.sin(t * Math.PI) * 18,
        };
        speedBlur = Math.sin(t * Math.PI) * 0.9;
      } else if (elapsed <= T_UNDER) {
        const t = easeOutCubic(Math.min(1, (elapsed - T_JUMP2) / (T_UNDER - T_JUMP2)));
        const drawLen = underLen * t;
        underlinePath.style.strokeDashoffset = `${underLen - drawLen}`;
        vpPt = svgPointToViewport(heroSvg, underlinePath.getPointAtLength(drawLen));
        targetAngle = 22 + (1 - t) * 12;
        speedBlur = Math.sin(t * Math.PI) * 0.85;
      } else {
        completeIntroImmediately();
        return;
      }

      if (vpPt) {
        if (lastPt) {
          const dx = vpPt.x - lastPt.x;
          targetAngle = 26 + Math.max(-14, Math.min(16, dx * 0.35));
        }
        lastPt = vpPt;
        penState.x = vpPt.x;
        penState.y = vpPt.y;
        setPenTransform(vpPt.x, vpPt.y, targetAngle, speedBlur);
      }

      requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
  }

  // ==================== 2. UNIFIED STROKE-BY-STROKE TIMELINE ====================
  function createThreadPath(d) {
    const p = document.createElementNS(SVG_NS, 'path');
    p.setAttribute('d', d);
    p.setAttribute('fill', 'none');
    p.setAttribute('stroke', '#22201d');
    p.setAttribute('stroke-width', '1.35');
    p.setAttribute('stroke-linecap', 'round');
    p.setAttribute('stroke-linejoin', 'round');
    inkThreadSvg.appendChild(p);
    return p;
  }

  function makeConnectorD(pA, pB, withLoop = false) {
    const midX = (pA.x + pB.x) * 0.5;
    const midY = (pA.y + pB.y) * 0.5;
    if (withLoop) {
      return [
        `M ${pA.x.toFixed(1)} ${pA.y.toFixed(1)}`,
        `C ${pA.x + (midX - pA.x) * 0.6} ${pA.y + 45}, ${midX - 40} ${midY - 35}, ${midX} ${midY}`,
        `C ${midX + 24} ${midY - 24}, ${midX - 20} ${midY - 22}, ${pB.x.toFixed(1)} ${pB.y.toFixed(1)}`,
      ].join(' ');
    }
    return `M ${pA.x.toFixed(1)} ${pA.y.toFixed(1)} C ${pA.x} ${(pA.y + midY) * 0.5}, ${pB.x} ${(midY + pB.y) * 0.5}, ${pB.x.toFixed(1)} ${pB.y.toFixed(1)}`;
  }

  function collectDrawablePathsInSection() {
    const ordered = [];

    const pushHwMaskPaths = (svg, meta = null) => {
      if (!svg) return;
      const paths = Array.from(svg.querySelectorAll('.hw-mask-path'));
      paths.forEach((path) => ordered.push({ svg, path, kind: 'text', meta }));
    };

    const pushDiagramPaths = (svg, meta = null) => {
      if (!svg) return;
      const paths = Array.from(svg.querySelectorAll('path'));
      paths.forEach((path) => ordered.push({ svg, path, kind: 'diagram', meta }));
    };

    // 1. About heading + body paragraph
    pushHwMaskPaths(document.querySelector('[data-handwrite="about"] .hw-svg'));
    pushHwMaskPaths(document.querySelector('[data-handwrite="about-body"] .hw-svg'));

    // 2. Process heading
    pushHwMaskPaths(document.querySelector('[data-handwrite="process"] .hw-svg'));

    // 3. Process Steps 1..4 (circle -> title -> description -> sketch diagram)
    processSteps.forEach((step, idx) => {
      pushDiagramPaths(step.querySelector('.step-circle-svg'), { step, loopBefore: idx > 0 });
      pushHwMaskPaths(step.querySelector('.hw-svg--step'), { step });
      pushHwMaskPaths(step.querySelector('.hw-svg--step-desc'), { step });
      pushDiagramPaths(step.querySelector('.step-sketch'), { step });
    });

    // 4. Work heading + 6 card checkmarks
    pushHwMaskPaths(document.querySelector('[data-handwrite="work"] .hw-svg'));
    workCards.forEach((card) => {
      pushDiagramPaths(card.querySelector('.card-tack-svg'), { card });
    });

    // 5. Contact heading + Heart
    pushHwMaskPaths(document.querySelector('[data-handwrite="contact"] .hw-svg'));
    pushDiagramPaths(document.querySelector('.contact-heart'));

    return ordered;
  }

  function buildUnifiedTimeline() {
    const W = pageWrapper.clientWidth;
    const H = pageWrapper.scrollHeight;
    inkThreadSvg.innerHTML = '';
    inkThreadSvg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    inkThreadSvg.style.height = `${H}px`;

    timeline = [];
    totalTimelineDist = 0;

    const underEndPt = underlinePath.getPointAtLength(underlinePath.getTotalLength());
    let prevEndPagePt = svgPointToPage(heroSvg, underEndPt);

    const targets = collectDrawablePathsInSection();

    targets.forEach((item, idx) => {
      const len = item.path.getTotalLength();
      if (len < 0.5) return;

      const startPtPage = svgPointToPage(item.svg, item.path.getPointAtLength(0));
      const endPtPage = svgPointToPage(item.svg, item.path.getPointAtLength(len));

      const distGap = Math.hypot(startPtPage.x - prevEndPagePt.x, startPtPage.y - prevEndPagePt.y);
      if (distGap > 18) {
        const useLoop = Boolean(item.meta && item.meta.loopBefore) || idx === 0;
        const threadPath = createThreadPath(makeConnectorD(prevEndPagePt, startPtPage, useLoop));
        const tLen = threadPath.getTotalLength();
        threadPath.style.strokeDasharray = `${tLen}`;
        threadPath.style.strokeDashoffset = `${tLen}`;

        timeline.push({
          path: threadPath,
          svg: inkThreadSvg,
          len: tLen,
          startDist: totalTimelineDist,
          endDist: totalTimelineDist + tLen,
          pageY: (prevEndPagePt.y + startPtPage.y) * 0.5,
          kind: 'thread',
        });
        totalTimelineDist += tLen;
      }

      item.path.style.strokeDasharray = `${len}`;
      item.path.style.strokeDashoffset = `${len}`;

      timeline.push({
        path: item.path,
        svg: item.svg,
        len,
        startDist: totalTimelineDist,
        endDist: totalTimelineDist + len,
        pageY: startPtPage.y,
        kind: item.kind,
        meta: item.meta,
      });
      totalTimelineDist += len;
      prevEndPagePt = endPtPage;
    });

    computeScrollAnchors();
  }

  // ==================== 3. VIEWPORT-ANCHORED SCROLL-SCRUB ====================
  let currentDist = 0;
  let targetDist = 0;
  let rafScrollId = null;

  function computeScrollAnchors() {
    scrollAnchors = [{ scrollY: 0, dist: 0 }];
    if (!timeline.length) return;

    const vh = window.innerHeight;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
    // Keep the active writing nib comfortably in the lower-middle reading zone (58% down)
    // so text never scrolls off the top or gets hidden behind the header
    const focusFrac = window.innerWidth <= 640 ? 0.60 : 0.54;

    let prevScrollY = 0;
    for (let i = 0; i < timeline.length; i++) {
      const seg = timeline[i];
      const idealY = Math.max(12, Math.min(maxScroll, seg.pageY - vh * focusFrac));
      const minSpan = seg.kind === 'text' ? 24 : seg.kind === 'diagram' ? 18 : 8;
      let sy = Math.max(prevScrollY + minSpan, idealY);

      // Keep anchors strictly <= maxScroll while preserving monotone spacing
      const remaining = (timeline.length - 1 - i) * 6;
      sy = Math.min(sy, Math.max(prevScrollY + 4, maxScroll - remaining));
      prevScrollY = sy;

      scrollAnchors.push({ scrollY: sy, dist: seg.endDist });
    }

    // Guarantee reaching the exact end at maxScroll
    scrollAnchors[scrollAnchors.length - 1].scrollY = maxScroll;
  }

  function distForScrollY(scrollY) {
    if (scrollAnchors.length < 2 || scrollY <= 3) return 0;
    const last = scrollAnchors[scrollAnchors.length - 1];
    if (scrollY >= last.scrollY) return last.dist;

    for (let i = 1; i < scrollAnchors.length; i++) {
      const a = scrollAnchors[i - 1];
      const b = scrollAnchors[i];
      if (b.scrollY >= scrollY) {
        const span = Math.max(0.001, b.scrollY - a.scrollY);
        const t = Math.max(0, Math.min(1, (scrollY - a.scrollY) / span));
        return a.dist + (b.dist - a.dist) * t;
      }
    }
    return last.dist;
  }

  function updateNonStrokeReveals(penPageY) {
    eyebrows.forEach((el) => {
      const top = el.getBoundingClientRect().top + window.scrollY;
      el.classList.toggle('is-visible', penPageY >= top - 45);
    });

    if (aboutPills && aboutBodyBlock) {
      const bodyRect = aboutBodyBlock.getBoundingClientRect();
      const bodyBottom = bodyRect.top + window.scrollY + bodyRect.height;
      aboutPills.classList.toggle('is-visible', penPageY >= bodyBottom - 10);
    }

    workCards.forEach((card) => {
      const top = card.getBoundingClientRect().top + window.scrollY;
      card.style.setProperty('--card-tilt', `${card.dataset.tilt || 0}deg`);
      card.classList.toggle('is-visible', penPageY >= top - 35);
    });

    if (contactCtaWrap) {
      const top = contactCtaWrap.getBoundingClientRect().top + window.scrollY;
      contactCtaWrap.classList.toggle('is-visible', penPageY >= top - 45);
    }
  }

  function updateScrollAnimation(immediate = false) {
    if (!introDone || !timeline.length) return;
    if (!scrollAnchors.length) computeScrollAnchors();

    targetDist = distForScrollY(window.scrollY);

    if (immediate) {
      currentDist = targetDist;
    }

    if (!rafScrollId) {
      rafScrollId = requestAnimationFrame(animateTimelinePen);
    }
  }

  function animateTimelinePen() {
    rafScrollId = null;
    if (!introDone || !timeline.length) return;

    const diff = targetDist - currentDist;
    currentDist += diff * 0.24;

    if (Math.abs(diff) < 0.35) {
      currentDist = targetDist;
    } else {
      rafScrollId = requestAnimationFrame(animateTimelinePen);
    }

    let activeSeg = timeline[0];
    let activeLocalLen = 0;

    for (let i = 0; i < timeline.length; i++) {
      const seg = timeline[i];
      if (currentDist >= seg.endDist) {
        seg.path.style.strokeDashoffset = '0';
        activeSeg = seg;
        activeLocalLen = seg.len;
      } else if (currentDist > seg.startDist) {
        const local = currentDist - seg.startDist;
        seg.path.style.strokeDashoffset = `${seg.len - local}`;
        activeSeg = seg;
        activeLocalLen = local;
      } else {
        seg.path.style.strokeDashoffset = `${seg.len}`;
      }
    }

    const pt = activeSeg.path.getPointAtLength(activeLocalLen);
    const vp = svgPointToViewport(activeSeg.svg, pt);
    const pagePt = svgPointToPage(activeSeg.svg, pt);

    const vx = vp.x - penState.x;
    const angle = 26 + Math.max(-18, Math.min(18, vx * 0.45));
    const speed = Math.hypot(vx, vp.y - penState.y);
    const blur = Math.min(1.2, speed * 0.045);

    penState.x = vp.x;
    penState.y = vp.y;
    setPenTransform(vp.x, vp.y, angle, blur);
    updateNonStrokeReveals(pagePt.y);
  }

  // ==================== 4. HERO FREEHAND DRAWING CANVAS ====================
  function initHeroCanvas() {
    const canvas = document.getElementById('heroDrawCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = canvas.clientWidth * dpr;
      canvas.height = canvas.clientHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.strokeStyle = '#17309e';
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
    }

    resize();
    window.addEventListener('resize', resize);

    let drawing = false;
    canvas.addEventListener('pointerdown', (e) => {
      drawing = true;
      const rect = canvas.getBoundingClientRect();
      ctx.beginPath();
      ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
    });

    window.addEventListener('pointermove', (e) => {
      if (!drawing) return;
      const rect = canvas.getBoundingClientRect();
      ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
      ctx.stroke();
    });

    window.addEventListener('pointerup', () => {
      drawing = false;
    });
  }

  // ==================== INIT ====================
  initHeroCanvas();

  window.addEventListener('scroll', () => updateScrollAnimation(false), { passive: true });
  window.addEventListener('resize', () => {
    if (introDone) {
      buildHandwritingSVGs();
      buildUnifiedTimeline();
      updateScrollAnimation(true);
    }
  });

  const loadFonts = document.fonts && document.fonts.load
    ? Promise.all([
        document.fonts.load('400 56px "Alex Brush"'),
        document.fonts.load('500 24px "Dancing Script"'),
        document.fonts.ready,
      ]).catch(() => {})
    : Promise.resolve();
  const timeout = new Promise((res) => setTimeout(res, 900));

  Promise.race([loadFonts, timeout]).then(runIntroAnimation);

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      if (introDone) {
        buildHandwritingSVGs();
        buildUnifiedTimeline();
        updateScrollAnimation(true);
      }
    });
  }
})();
