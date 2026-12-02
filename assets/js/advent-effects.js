(() => {
  'use strict';

  const post = document.querySelector('[data-advent-effects]');
  if (!post || typeof Element.prototype.animate !== 'function') return;

  const wordPattern = /\b(christmas(?:es)?|xmas|merry)\b/gi;
  const excluded = 'a, button, code, pre, kbd, samp, script, style, textarea, svg, summary, label, [contenteditable], [hidden], [aria-hidden="true"]';
  const bowAndCap = `
    <path d="M48 2c-1 6 1 11-1 16m0 0C39 6 24 3 23 11c-1 8 13 12 24 7
      9-13 24-16 24-8 0 7-14 11-24 8-9 6-19 17-31 9m31-9c11 2 18 14 33 8"
      fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M46 19q-5 6 0 10t5-8M39 29q9-2 18 0l2 14q-3 6-7 1-4 7-8 0-4 5-8 0z"
      fill="none" stroke="#aa733c" stroke-width="2"/>
    <path d="M39 30q9-2 18 0l2 13q-4 5-7 0-4 6-8 0-4 5-8 0z" fill="#d6a559"/>
    <path d="M40 33l-1 8m5-9-1 9m5-9v10m4-10 2 8" stroke="#a9743b" stroke-width="1.1" stroke-linecap="round"/>
  `;
  const shapes = [
    `<path d="M47 39C24 39 10 54 9 79c-1 25 15 42 38 44 23 1 40-17 40-39 0-25-16-43-40-45Z" fill="currentColor"/>
     <path d="M16 61q29 11 62-1m-67 9q37 13 72-1m-70 31q36 12 70-1m-64 9q28 10 57 0"
       fill="none" stroke="#ffebcf" stroke-width="2.2" stroke-linecap="round"/>
     <path d="M27 82q7-9 16-1l-7 7 5 9q-12 0-13-10l-9 2zM60 82q2-9 14-9l-2 8 7 6q-12 4-17-4l-5 8z"
       fill="#275c43" stroke="#e9c56d" stroke-width=".8"/>
     <path d="M24 84h.1m31-2h.1m-6 9h.1m21 6h.1m-50-4h.1m20-17h.1m7 31h.1m-15-7h.1m30 3h.1"
       stroke="#fff1d7" stroke-width="2.5" stroke-linecap="round"/>
     <path d="M19 81q-1-7 5-12" fill="none" stroke="#fff1d7" stroke-width="3" opacity=".68"/>`,
    `<path d="M47 38Q37 52 16 78q13 29 31 49 21-24 34-49-23-28-34-40Z" fill="currentColor"/>
     <path d="M47 40 34 78l13 47 17-48Z" fill="#fff0d2" opacity=".34"/>
     <path d="m18 77 16 3 14-3 15 2 15-3M47 44 34 77l13 44m2-76 14 32-14 44"
       fill="none" stroke="#fff0d2" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>
     <path d="m28 71 10-17m31 31-11 19m-29-17 9 18" fill="none" stroke="#fff0d2" stroke-width="2.4" opacity=".5" stroke-linecap="round"/>`,
    `<path d="M47 39C37 45 16 52 14 67c-2 12 11 19 20 22-7 6-6 15 0 21 5 5 10 11 13 18 5-7 9-11 15-18 7-7 6-15-1-21 10-4 22-11 21-23-2-16-23-20-35-27Z" fill="currentColor"/>
     <path d="M45 49C28 53 20 72 34 81m12-31c-9 9-10 22-5 34m11-34c10 12 8 26 1 34m4-34c16 6 24 22 9 31
       M39 93q-9 12 6 27m3-27q-3 10 1 24m7-24q7 9-3 23" fill="none" stroke="#fff1d7" stroke-width="2.2" stroke-linecap="round"/>
     <path d="M28 48q19 5 40 0M29 86q18 6 38 0m-34 6q16 4 29-1" fill="none" stroke="#b88638" stroke-width="2"/>`,
    `<path d="M46 39C23 41 6 56 7 80c1 22 19 38 43 37 25-1 40-16 40-40-1-19-19-39-44-38Z" fill="currentColor"/>
     <path d="M47 50c-19 0-31 12-32 28 0 17 16 28 33 28 20-1 35-13 34-29-1-16-16-27-35-27Z" fill="#f9e9c9"/>
     <path d="M48 54c-16 1-29 11-29 24 0 14 14 24 29 24 19 0 30-12 30-24-1-14-14-24-30-24Z"
       fill="none" stroke="#a77a39" stroke-width="1" stroke-dasharray="1.2 3.4" stroke-linecap="round"/>
     <path d="M49 78q-10-10-19-12m18 12L36 57m13 20 2-20m0 21 14-17M51 79l20-6m-21 8 19 9m-21-8 9 16m-10-16-7 15m6-17-20 8"
       fill="none" stroke="#a13531" stroke-width="2.3" stroke-linecap="round"/>
     <circle cx="48" cy="80" r="3" fill="#a13531"/>`,
    `<path d="M47 36C31 36 24 48 23 65c-1 18-5 30-15 41-3 4 4 8 12 9 17 5 43 4 56 0 10-2 14-6 10-11-12-14-13-27-15-42-2-16-8-25-24-26Z" fill="currentColor"/>
     <path d="M34 47q-7 9-8 24c-2 14-5 22-10 30m38-57q11 7 13 29" fill="none" stroke="#fff4df" stroke-width="3" stroke-linecap="round" opacity=".66"/>
     <path d="M12 104q36 9 70-1m-75 7q37 11 80-1" fill="none" stroke="#a73832" stroke-width="2.8" stroke-linecap="round"/>
     <path d="M42 117q-1 11 7 11 7-2 6-11" fill="#ac782e"/>
     <path d="M21 108q21 3 40 0m-7-58q4 2 5 7" stroke="#fff1ce" fill="none" stroke-width="1.8" stroke-linecap="round"/>`,
    `<path d="M47 35q-9 13-24 28-9 10 5 14-7 9-15 20-5 10 10 12-5 11 11 14 15 5 32 0 12-4 7-13 14-3 10-12L67 77q12-4 6-13C65 55 54 41 47 35Z" fill="currentColor"/>
     <path d="M28 76q22 8 40-1M23 108q24 8 52 0M36 66q8-3 11-13m-23 44q10-2 15-7m23 22q8-1 13-7"
       fill="none" stroke="#84a47d" stroke-width="2.3" stroke-linecap="round"/>
     <path d="M44 60h.1m13 7h.1m-22 7h.1m22 13h.1m-23 8h.1m12 18h.1m24-14h.1m-33 16h.1"
       stroke="#fff0d4" stroke-width="3.8" stroke-linecap="round"/>
     <path d="m47 83-2 3 2 3 3-3-3-3Z" fill="#d5a44a"/>`
  ];
  const palette = ['#a92e2a', '#b77564', '#2b6449', '#b19045', '#e3c79c', '#305942'];
  const between = (min, max) => min + Math.random() * (max - min);
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let layer;

  function makeWordsClickable(root) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (node.parentElement.closest(excluded)) return NodeFilter.FILTER_REJECT;
        wordPattern.lastIndex = 0;
        return wordPattern.test(node.data) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
      }
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);

    for (const node of nodes) {
      const fragment = document.createDocumentFragment();
      let end = 0;
      wordPattern.lastIndex = 0;
      for (const match of node.data.matchAll(wordPattern)) {
        fragment.append(node.data.slice(end, match.index));
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'advent-effect-word';
        button.textContent = match[0];
        button.setAttribute('aria-label', match[0] + ' — play a festive effect');
        fragment.append(button);
        end = match.index + match[0].length;
      }
      fragment.append(node.data.slice(end));
      node.replaceWith(fragment);
    }
  }

  function breakOrnament(ornament, string, color, height, depth, delay, quiet, viewportHeight) {
    const glassCenter = depth - height * .48;
    const available = Math.max(0, viewportHeight * .96 - glassCenter);
    const travel = quiet ? Math.min(available, 76) : available;
    const duration = quiet ? 770 : 1050;
    const sideways = quiet ? 3 : 12;
    const tilt = quiet ? 5 : 37;
    const x = ornament.style.left;
    string.animate([{ transform: 'scaleY(1)' }, { transform: 'scaleY(.82)' }, { transform: 'scaleY(.87)' }], {
      delay, duration: 310, fill: 'forwards', easing: 'ease-out'
    });
    const glass = ornament.querySelector('svg');
    glass.animate([
      { transform: 'translate(0, 0)' },
      { transform: `translate(${sideways}px, ${travel}px) rotate(${tilt}deg)`, opacity: 1, offset: .98 },
      { transform: `translate(${sideways}px, ${travel}px) rotate(${tilt}deg)`, opacity: 0 }
    ], { delay, duration, easing: 'cubic-bezier(.38, .03, .74, .64)', fill: 'forwards' });

    const impact = delay + duration;
    const shardCount = quiet ? 5 : 11;
    for (let index = 0; index < shardCount; index++) {
      const shard = document.createElement('span');
      shard.className = 'advent-effect-shard';
      shard.style.left = `calc(${x} + ${sideways}px)`;
      shard.style.top = (glassCenter + travel) + 'px';
      shard.style.color = index % 3 ? color : '#fff1d7';
      shard.style.width = between(4, 14) + 'px';
      layer.append(shard);
      const spread = (quiet ? between(4, 16) : between(14, 93)) * (index % 2 ? -1 : 1);
      const lift = quiet ? between(3, 9) : between(14, 82);
      const spin = quiet ? 12 : 95;
      const flight = shard.animate([
        { transform: 'translate(0, 0) scale(.5)', opacity: 1 },
        { transform: `translate(${spread * .6}px, ${-lift}px) rotate(${spin}deg)`, opacity: .93, offset: .43 },
        { transform: `translate(${spread}px, ${quiet ? 6 : between(9, 35)}px) rotate(${spin * 2}deg)`, opacity: 0 }
      ], { delay: impact, duration: between(380, 690), fill: 'none', easing: 'ease-out' });
      flight.finished.then(() => shard.remove(), () => shard.remove());
    }
  }

  function showOrnaments() {
    const quiet = reducedMotion.matches;
    if (!layer) {
      layer = document.createElement('div');
      layer.className = 'advent-effects-layer';
      layer.setAttribute('aria-hidden', 'true');
      document.body.append(layer);
    }
    layer.replaceChildren();

    const smallScreen = window.innerWidth < 640;
    const viewportHeight = window.visualViewport?.height || window.innerHeight;
    const count = quiet ? 3 : window.innerWidth < 1000 ? 4 : 6;
    const loose = Math.floor(Math.random() * count);
    const firstShape = Math.floor(Math.random() * shapes.length);
    for (let index = 0; index < count; index++) {
      const ornament = document.createElement('span');
      ornament.className = 'advent-effect-ornament';
      const variant = (firstShape + index) % shapes.length;
      const size = smallScreen ? between(68, 96) : between(105, 145);
      const height = size * 132 / 96;
      ornament.style.color = palette[variant];
      ornament.style.setProperty('--ornament-size', size + 'px');
      ornament.style.setProperty('--ornament-height', height + 'px');
      ornament.style.left = (100 * (index + between(.35, .65)) / count) + '%';
      const string = document.createElement('span');
      string.className = 'advent-effect-string';
      ornament.innerHTML = '<svg viewBox="0 0 96 132" focusable="false">' +
        shapes[variant] + bowAndCap + '</svg>';
      ornament.prepend(string);
      layer.append(ornament);

      const depth = Math.max(height + 26, viewportHeight * between(.24, .53));
      const bounce = quiet ? 6 : Math.min(smallScreen ? 44 : 52, viewportHeight * .065);
      const rest = depth + 'px';
      const sway = between(1.25, 3.5) * (index % 2 ? 1 : -1);
      const pose = (angle) => 'translateX(-50%) rotate(' + angle + 'deg)';
      const frames = quiet ? [
        { height: (depth - 20) + 'px', opacity: 0, easing: 'ease-out' },
        { height: (depth + bounce) + 'px', opacity: 1, offset: .23, easing: 'ease-in-out' },
        { height: (depth - bounce) + 'px', opacity: 1, offset: .32, easing: 'ease-in-out' },
        { height: rest, opacity: 1, offset: .43 },
        { height: rest, opacity: 1, offset: .88 },
        { height: rest, opacity: 0 }
      ] : [
        { height: '0px', transform: pose(0), easing: 'cubic-bezier(.4, 0, .25, 1)' },
        { height: (depth + bounce) + 'px', transform: pose(sway), offset: .24, easing: 'ease-in-out' },
        { height: (depth - bounce * .6) + 'px', transform: pose(-sway * .65), offset: .35, easing: 'ease-in-out' },
        { height: (depth + bounce * .38) + 'px', transform: pose(sway * .55), offset: .46, easing: 'ease-in-out' },
        { height: rest, transform: pose(-sway), offset: .56, easing: 'ease-in-out' },
        { height: rest, transform: pose(sway * .65), offset: .72, easing: 'ease-in-out' },
        { height: rest, transform: pose(-sway * .35), opacity: 1, offset: .87 },
        { height: rest, transform: pose(0), opacity: 0 }
      ];
      const duration = quiet ? 3900 : between(4500, 5400);
      const delay = quiet ? 0 : between(0, 300);
      const animation = ornament.animate(frames, {
        duration,
        delay,
        fill: 'both'
      });
      if (index === loose) {
        breakOrnament(ornament, string, palette[variant], height, depth, delay + duration * .62, quiet, viewportHeight);
      }
      animation.finished.then(() => ornament.remove(), () => ornament.remove());
    }
  }

  post.querySelectorAll(':scope > h1, :scope > .post-kicker, :scope > .post-body').forEach(makeWordsClickable);
  post.addEventListener('click', (event) => {
    const button = event.target.closest('.advent-effect-word');
    if (button) showOrnaments();
  });
})();
