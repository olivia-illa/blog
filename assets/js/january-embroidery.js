(() => {
  const outline = document.getElementById('january-thread');
  const svg = outline?.ownerSVGElement;
  const fallback = svg?.querySelector(':scope > .calendar-thread-stitches');
  if (!fallback) return;

  const fibers = [];
  const highlights = [];
  const length = outline.getTotalLength();
  const point = (x, y) => `${x.toFixed(1)} ${y.toFixed(1)}`;

  // Lay each stitch across the local direction of the hand-lettered stroke.
  for (let distance = 1, index = 0; distance < length - 1; index += 1) {
    const center = outline.getPointAtLength(distance);
    const before = outline.getPointAtLength(distance - .8);
    const after = outline.getPointAtLength(distance + .8);
    const dx = after.x - before.x;
    const dy = after.y - before.y;
    const span = Math.hypot(dx, dy);
    if (span > .3 && span < 2) {
      const tangentX = dx / span;
      const tangentY = dy / span;
      const reach = 3.75 + .38 * Math.sin(index * 2.7);
      const slant = .75 + .33 * Math.sin(index * .6);
      const x = -tangentY * reach + tangentX * slant;
      const y = tangentX * reach + tangentY * slant;
      const start = point(center.x - x, center.y - y);
      const end = point(center.x + x, center.y + y);
      const bend = point(center.x + tangentX * .6, center.y + tangentY * .6);
      const thread = `M${start}Q${bend} ${end}`;
      (index % 5 === 1 ? highlights : fibers).push(thread);
    }
    distance += 1.55 + .22 * Math.sin(index * 1.8);
  }

  if (!fibers.length) return;
  for (const [name, threads] of [
    ['calendar-satin-threads', fibers],
    ['calendar-satin-highlight', highlights],
  ]) {
    const path = document.createElementNS(svg.namespaceURI, 'path');
    path.setAttribute('class', name);
    path.setAttribute('d', threads.join(''));
    fallback.before(path);
  }
  fallback.remove();
})();

(() => {
  const calendar = document.querySelector('.calendar-january .calendar-scroll');
  const thread = calendar?.querySelector('.calendar-weekday-path');
  if (!thread) return;

  const header = calendar.querySelector('.calendar-table thead');
  const labels = [...header.querySelectorAll('.calendar-january-lettering')];

  // Each word enters at (0, 28) and exits at (75, 28), without lifting the thread.
  const strokes = [
    // SUN
    'C5 34 18 33 20 25 C22 18 5 21 8 11 C10 2 26 3 23 9 C21 12 18 9 20 7 C26 12 21 32 32 31 C40 30 42 15 44 7 C42 17 39 28 43 30 Q47 33 51 28 L54 8 C58 11 61 27 65 31 L70 8 Q67 30 75 28',
    // MON
    'C4 23 5 12 8 7 Q12 8 12 24 C15 20 19 4 23 7 L20 29 Q23 34 29 26 C30 15 38 4 45 7 C56 11 47 34 36 31 C25 29 34 9 43 9 Q48 10 47 16 C58 10 51 26 51 29 L56 8 C60 11 64 28 67 31 L72 8 Q69 29 75 28',
    // TUE
    'C4 27 13 26 16 10 C17 3 3 4 2 8 C2 11 11 7 16 7 Q26 7 29 7 C24 10 23 29 30 31 C39 34 44 17 46 8 C44 18 41 28 45 31 Q49 33 53 27 L58 8 Q65 5 72 8 L58 8 L55 19 Q59 17 68 18 L55 19 L53 30 Q62 33 75 28',
    // WED
    'C4 27 5 13 6 7 L9 29 Q13 35 16 23 L21 13 L21 29 Q26 38 32 9 C31 30 34 32 38 28 L42 8 Q49 5 55 8 L42 8 L40 19 L51 18 L40 19 L38 30 Q46 33 53 28 L58 8 C73 3 75 14 70 24 Q65 34 53 29 Q64 33 75 28',
    // THU
    'Q10 34 16 12 C20 2 6 5 4 8 C3 11 10 7 16 7 Q24 6 28 8 C28 15 24 27 24 31 L30 8 L27 19 Q34 16 42 19 L44 8 L39 30 Q43 34 48 28 C52 22 54 9 57 7 C55 18 50 29 57 31 C64 34 69 20 72 8 Q67 29 75 28',
    // FRI
    'Q7 35 10 26 L15 8 Q22 5 29 8 L15 8 L12 19 Q19 17 24 18 L12 19 L10 30 Q19 33 28 28 L33 8 C43 3 53 8 49 14 C46 20 39 19 30 19 C36 19 40 25 44 31 Q50 35 56 28 L63 8 L56 8 Q63 5 71 8 L63 8 L56 30 Q62 28 69 31 Q72 32 75 28',
    // SAT
    'C5 34 18 32 19 25 C21 18 5 20 8 11 C11 2 25 4 22 10 Q19 12 19 8 C26 12 21 28 25 31 C29 26 35 9 42 6 L46 31 L44 21 Q37 22 31 22 C43 20 49 19 53 24 Q58 34 63 14 C67 3 54 4 52 8 C51 12 58 7 64 7 Q69 6 74 8 C66 10 66 31 75 28',
  ];

  // Horizontal progress and vertical offsets for each loose piece of thread.
  const joins = [
    'C12 3 39 16 51 8 C65 -4 42 -22 36 -11 C31 -1 77 10 100 0',
    'C25 -2 33 -10 49 -7 C59 -5 50 5 44 2 C37 -2 78 -2 100 0',
    'C20 4 31 19 66 14 C86 9 69 -10 52 -7 C37 -4 54 15 72 8 Q86 2 100 0',
    'C23 -7 61 -9 70 -1 C73 6 53 12 56 4 C60 -2 91 -4 100 0',
    'C18 1 30 -23 47 -20 C65 -19 55 5 42 3 C38 -1 54 -13 67 -8 Q84 4 100 0',
    'C20 9 42 11 48 2 C51 -5 39 -10 38 -2 C37 8 69 12 78 4 Q88 -4 100 0',
    'C15 -5 39 -19 48 -9 C60 4 40 17 27 8 C19 0 48 -7 64 -5 Q87 0 100 0',
  ];

  function drawThread() {
    if (matchMedia('(max-width: 600px)').matches) {
      header.classList.remove('calendar-weekdays-threaded');
      return;
    }
    const bounds = calendar.getBoundingClientRect();
    if (!bounds.width || labels.length !== strokes.length) return;

    const words = labels.map(label => {
      const { left, top, width, height } = label.getBoundingClientRect();
      const scale = Math.min(width / 75, height / 36);
      return { x: left - bounds.left, y: top - bounds.top + (height - 36 * scale) / 2, scale };
    });
    if (words.some(word => !word.scale)) return;

    const first = words[0];
    const startY = first.y + 28 * first.scale;
    const path = [`M1 ${startY + 4} Q${first.x * .4} ${startY - 7} ${first.x} ${startY}`];

    words.forEach(({ x, y, scale }, index) => {
      path.push(strokes[index].replace(/(\d+) (\d+)/g, (_, px, py) =>
        `${(x + Number(px) * scale).toFixed(2)} ${(y + Number(py) * scale).toFixed(2)}`));

      const right = x + 75 * scale;
      const endY = y + 28 * scale;
      const next = words[index + 1];
      const gap = (next?.x ?? bounds.width - 2) - right;
      const nextY = next ? next.y + 28 * next.scale : endY - 3;
      const slack = Math.min(1, Math.abs(gap) / 32);

      path.push(joins[index].replace(/(\d+) (-?\d+)/g, (_, px, py) => {
        const progress = Number(px) / 100;
        const joinX = right + gap * progress;
        const joinY = endY + (nextY - endY) * progress + Number(py) * slack;
        return `${joinX.toFixed(2)} ${joinY.toFixed(2)}`;
      }));
    });

    thread.setAttribute('d', path.join(' '));
    header.classList.add('calendar-weekdays-threaded');
  }

  drawThread();
  new ResizeObserver(drawThread).observe(header);
})();

(() => {
  const calendar = document.querySelector('.calendar-january .calendar-scroll');
  const thread = calendar?.querySelector('.calendar-date-path');
  const columnThread = calendar?.querySelector('.calendar-column-threads');
  if (!thread || !columnThread) return;

  const body = calendar.querySelector('.calendar-table tbody');
  const labels = [...body.querySelectorAll('.calendar-day time > .calendar-january-lettering')];
  const cells = labels.map(label => label.closest('td'));

  // Each digit is laid from (0, 29) to (25, 29) without lifting the thread.
  const digits = [
    'Q4 32 8 32 C18 36 27 13 19 5 C9 -1 0 18 4 28 Q6 35 14 30 Q20 28 25 29',
    'Q5 33 10 30 L17 5 Q13 10 7 12 Q13 11 17 5 L10 30 Q18 27 25 29',
    'Q3 30 7 27 C15 19 24 13 20 7 C16 0 4 5 5 12 Q6 16 11 12 C7 20 5 24 3 31 Q11 25 18 31 Q22 33 25 29',
    'Q6 25 7 29 C15 38 27 23 18 19 Q15 18 12 19 C25 14 25 4 17 4 C10 3 5 7 8 10 C11 14 20 14 19 18 C24 22 16 33 25 29',
    'Q5 31 12 27 L20 13 Q18 22 16 33 L20 13 L16 22 L4 22 L15 4 Q12 17 4 22 Q16 24 22 21 Q19 29 25 29',
    'Q4 23 7 29 C13 37 25 27 20 20 Q17 15 7 17 L11 5 Q17 6 23 4 Q17 9 11 5 L7 17 C25 15 24 26 19 30 Q21 34 25 29',
    'Q2 30 7 32 C16 37 24 29 20 22 C17 15 8 17 7 23 C5 27 1 22 6 13 C12 2 23 1 21 8 Q19 12 16 10 C11 9 5 16 5 24 Q7 34 15 32 Q21 30 25 29',
    'Q4 32 9 31 C9 22 18 12 22 5 Q18 8 12 5 C5 1 1 10 7 11 Q9 11 9 8 Q16 9 22 5 C15 14 11 23 9 31 Q16 27 25 29',
    'Q5 32 11 33 C24 36 25 24 14 19 C2 14 9 4 16 4 C27 1 24 13 14 19 C1 25 2 33 11 33 Q19 33 25 29',
    'Q5 27 6 31 C12 38 24 26 23 14 C23 4 14 1 8 7 C0 13 5 24 14 20 Q20 18 17 13 C24 13 22 28 15 32 Q19 34 25 29',
  ];

  function drawDates() {
    if (matchMedia('(max-width: 600px)').matches) {
      body.classList.remove('calendar-dates-threaded');
      return;
    }
    const bounds = calendar.getBoundingClientRect();
    if (!bounds.width || !labels.length) return;

    const dates = labels.map(label => {
      const { left, top, width, height } = label.getBoundingClientRect();
      const scale = Math.min(width / 50, height / 36);
      return {
        digits: label.getAttribute('aria-label'),
        x: left - bounds.left,
        y: top - bounds.top + (height - 36 * scale) / 2,
        scale,
      };
    });
    if (dates.some(date => !date.scale || !/^\d{2}$/.test(date.digits))) return;

    const path = [];
    const openingWeek = cells[0].parentElement;

    dates.forEach(({ digits: label, x, y, scale }, index) => {
      const cell = cells[index];
      const cellBounds = cell.getBoundingClientRect();
      const separateOpeningDate = cell.parentElement === openingWeek && cells[0].cellIndex > 0;
      const startsStrand = separateOpeningDate || cell.cellIndex === 0;
      if (startsStrand) {
        const hasPaperBefore = cell.previousElementSibling?.classList.contains('calendar-empty');
        const leftLimit = hasPaperBefore ? cellBounds.left - bounds.left + 2 : 1;
        const lead = Math.min(index === 0 ? 28 : 18, Math.max(0, x - leftLimit));
        const entryY = y + 29 * scale;
        const rise = index % 2 ? -5 : 6;
        path.push(`M${x - lead} ${entryY + rise}C${x - lead * .8} ${entryY - 8} ${x - lead * .42} ${entryY + 6} ${x} ${entryY}`);
      }
      [...label].forEach((digit, place) => {
        path.push(digits[Number(digit)].replace(/(-?\d+) (-?\d+)/g, (_, px, py) =>
          `${(x + (Number(px) + place * 25) * scale).toFixed(2)} ${(y + Number(py) * scale).toFixed(2)}`));
      });

      const right = x + 50 * scale;
      const endY = y + 29 * scale;
      const next = dates[index + 1];
      if (!next || separateOpeningDate || cells[index + 1].cellIndex === 0) {
        const room = Math.max(0, cellBounds.right - bounds.left - right - 3);
        const limit = separateOpeningDate ? 24 : startsStrand ? 31 : 100 + (index % 3) * 16;
        const tail = Math.min(room * .82, limit);
        if (startsStrand || index % 3 === 0 || tail < 11) {
          path.push(`c${tail * .24} 5 ${tail * .42} -6 ${tail * .56} -3q${tail * .24} 7 ${tail * .44} 2`);
        } else {
          const curl = index % 3 === 1 ? -5 : 4;
          path.push(`c${tail * .34} ${curl} ${tail * .68} ${curl} ${tail * .57} 0`,
            `s${tail * .12} ${-curl} ${tail * .43} ${-curl * .3}`);
        }
        return;
      }

      const nextY = next.y + 29 * next.scale;
      const gap = next.x - right;
      const swing = Math.min(9, gap * .22) * (index % 2 ? 1 : -1);
      path.push(`C${right + gap * .28} ${endY + swing} ${next.x - gap * .3} ${nextY - swing} ${next.x} ${nextY}`);
    });

    const columns = new Map();
    cells.forEach(cell => {
      const next = cell.nextElementSibling;
      if (!next || next.classList.contains('calendar-empty')) return;

      const { right, top, bottom } = cell.getBoundingClientRect();
      const previous = columns.get(cell.cellIndex);
      columns.set(cell.cellIndex, {
        x: right - bounds.left,
        top: previous?.top ?? top - bounds.top + 6,
        bottom: bottom - bounds.top - 6,
      });
    });

    const vertical = [...columns].map(([index, {x, top, bottom}]) => {
      const length = bottom - top;
      const drift = index % 2 ? -1.4 : 1.4;
      return `M${x + drift} ${top}C${x - drift * 2} ${top + length * .18} ${x + drift * 2} ${top + length * .3} ${x} ${top + length * .48}`
        + `S${x - drift * 2} ${top + length * .8} ${x + drift} ${bottom}`;
    });

    columnThread.setAttribute('d', vertical.join(' '));
    thread.setAttribute('d', path.join(' '));
    body.classList.add('calendar-dates-threaded');
  }

  drawDates();
  new ResizeObserver(drawDates).observe(body);
})();

document.querySelectorAll('.calendar-january a.calendar-locket').forEach(locket => {
  const turn = locket.classList.contains('calendar-locket-previous') ? 180 : -180;
  let flipping = false;

  locket.addEventListener('click', async event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey ||
        event.shiftKey || event.altKey || !locket.animate ||
        matchMedia('(max-width: 600px), (prefers-reduced-motion: reduce)').matches) return;

    event.preventDefault();
    if (flipping) return;
    flipping = true;

    locket.classList.add('is-flipping');
    try {
      const fold = locket.animate(
        [
          { transform: 'perspective(115px) rotateY(0deg)', offset: 0 },
          { transform: `perspective(115px) rotateY(${turn}deg)`, offset: .8 },
          { transform: `perspective(115px) rotateY(${turn}deg)`, offset: 1 },
        ],
        { duration: 485, easing: 'ease-in-out', fill: 'forwards' },
      );
      window.addEventListener('pageshow', () => {
        fold.cancel();
        locket.classList.remove('is-flipping');
        flipping = false;
      }, { once: true });
      await fold.finished;
    } catch {
      locket.classList.remove('is-flipping');
      flipping = false;
    }
    window.location.assign(locket.href);
  });
});
