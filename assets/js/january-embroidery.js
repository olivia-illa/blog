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
