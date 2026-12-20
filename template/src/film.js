// The film. draw(t) paints the frame at t seconds; t is the only input, so any frame can be made on its own.
// One function per shot in docs/02_storyboard.md. During a handoff both shots are drawn by the same function, because the
// object that leaves one shot IS the object that arrives in the next.
function draw(t) {
  black();
  type('Replace this with shot 1.', W / 2, H / 2, 72, { align: 'c', color: C.paper });
}
