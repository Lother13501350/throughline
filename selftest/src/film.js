// test only. 0-2 s: cut-out footage, a filter on a turned panel, an outline that morphs. 2-4 s: words that collide on purpose and one planted flash.
const DISC = outline('M 960 340 A 200 200 0 1 1 959.9 340 Z', 120), BOX = outline('M 760 340 H 1160 V 740 H 760 Z', 120);
function draw(t) {
  if (t < 2) { black(); const k = E.io(rp(t, .4, 1.4));
    fill(blend('#000000', C.paper, rp(t, .2, .6)));
    thing('Shape', 1400, 300, () => { path(morph(DISC, BOX, k, 'db').map(([x, y]) => [x - 960, y - 540]), true); c.fillStyle = C.red; c.fill(); }, .6, t);
    footStand('disc', frameAt('disc', t), 700 + 200 * k, 1000, 1500, { ol: 10, olc: C.ink, k: rp(t, 1, 1.4), a: [14, 0, 0, 0] });
    plane(cam({ yaw: .15 * Math.sin(t) }), [1500, 820, 200], 400, 240, { ry: -.6 + .2 * t, strips: 16 }, () => footFill('cut', frameAt('cut', t, 0, { run: pingpong }), 0, 0, 400, 240, { duo: [C.ink, C.red] })); art(IM.mark, 60, 60, 120, 120);
  } else { black(); if (Math.round(t * 60) === 180) fill('#FFFFFF');
    type('Left', 500, 560, 160, { color: C.paper }); type('Right', 700, 600, 160, { color: C.red, fn: (q) => ({ y: 40 * ring(t - 2 - q.i * .05) }) }); if (t > 3.2) black(); if (t > 3.2 && t < 3.6) art(IM.mark, 860 + 300 * rp(t, 3.2, 3.6), 440, 200, 200); }
}
