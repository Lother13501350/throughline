// The world of this film: its colours, its objects, its way of entering and leaving. Written new for every film.
// LOOK (optional) is the footage filter, in GLSL. It runs when foot() gets k > 0. Inside it you have:
//   raw(q) the picture, grade(c) the colour settings, matte(q) the cut-out, edge(q) distance to the outline in film units,
//   lum(c), sz the drawn size, k the strength, pa and pb (the a and b options), time (the t option).
// window.LOOK = `vec4 look(vec4 c, vec2 q){ return c; }`;

const C = { ink: '#0B0B0B', paper: '#F4F2EC' };
