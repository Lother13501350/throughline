# The interface system

For films whose world is an interface beyond the screen (concept.md, route B), or that show a product's interface at all. Design the system first, in `docs/03_design.md`, then build its components as code in `src/look.js`. The Senior UI Motion Designer and the Interaction Designer own this page.

## Design it, do not capture it

Do not use screenshots of a real app, and do not make the film a software tutorial. Build a complete, consistent, animatable fictional interface system from zero. When the real product's interface must appear, rebuild it faithfully from the real one, as code, in as few shots as possible.

Components to choose from:

- floating cards, dashboard modules, data visualisation, charts;
- interactive buttons, toggle controls, selection states, progress indicators;
- navigation elements, spatial navigation, floating toolbars, contextual menus;
- modal windows, expandable panels, dynamic lists, a search interface.

Do not force them all in to show them off. The Creative Director picks the few that make the best motion and that carry the core flow.

## The design system

Define, before animating:

1. the grid;
2. the spacing scale;
3. the border radius;
4. the type scale;
5. the colour palette;
6. the shadow system;
7. the material system;
8. the icon style;
9. the component states;
10. the motion behaviour of each component;
11. the depth hierarchy (which layers sit where in space);
12. the interaction logic (what causes what).

The system stays consistent across the whole film. The same component never turns into a different design from one shot to the next; it may change layout through animation, and that change is the point.

The interface exists to make refined, convincing motion. It is an experimental interface motion film, not a product feature demo.

## The UI motion system

Not just position, opacity, scale and rotation stitched together. Build motion with real control:

### Shared element transitions

One component keeps its identity across layouts: a small card → an expanded panel → a full-frame module → an independent object in space. Through every step, handle position, size, radius, clip, content hierarchy, shadow, depth and perspective together. Never swap in another picture that only looks similar.

### Layout morphing

Animate between layouts: grid → stack → carousel → floating panels → spatial composition. Each component travels its own sensible path; mind occlusion, order and visual priority while they pass each other. Compute layouts as functions of time (the kit's `keys`, `morph`, `along`), so any frame can be drawn on its own.

### Micro-interactions

Button press, hover, focus, toggle, selection, expansion, collapse, drag, magnetic snap, elastic feedback. Each kind has its own timing, easing and secondary motion; an interaction is never just a scale.

### Spatial interface animation

Use 2.5D and 3D space for layers of motion. Understand camera projection, perspective, depth ordering, camera tracking, occlusion, parallax and spatial composition. Panels keep correct perspective while the camera moves: use `cam`, `proj` and `plane` from the kit, sort panels by depth every frame, and draw far to near.

### Material animation

Transparency, blur, reflection, highlight, shadow, gradient and light direction can change with motion, but always with a lighting logic: a panel turning towards the light brightens on the side that faces it.

### Procedural motion

Automatic arrangement, staggers, layout transitions, grid morphing, path animation, camera control, dynamic masks, element tracking: write them as small functions of time and index, so they are controllable and repeatable. Procedural means controlled, never random.

## Keep component-level control

Never render the interface as flat pictures and then only move, turn and scale the pictures. Draw each component in code, so each can move, change state and change material on its own. When a shot needs real spatial deformation, use real perspective (`plane`) or a shader, not a flat trick pretending to be one.
