// test only: an ordinary halftone, to prove that look() and its options reach the footage
window.LOOK = `vec4 look(vec4 c, vec2 q){ vec2 g = fract(q * sz / pa.x) - .5; float d = smoothstep(.02, -.02, length(g) - .62 * sqrt(1. - lum(c.rgb))); return vec4(mix(c.rgb, mix(vec3(1.), vec3(.1), d), k), c.a); }`;
const C = { ink: '#111111', paper: '#F4F2EC', red: '#E8502A' };
