# Research and idea

## 0. What is known already

If the film has a `docs/00_brand.md`, begin there. What it lists as confirmed is the person's word: build on it, and spend the research on what is missing and on what may have changed. Where the product's pages say something else today, tell the person; do not decide it for them. Leads under "Not confirmed" are worth checking first. Do not repeat the idea, the colours or the handoff of the earlier films it names.

`TL brand find <address or folder>` is a quick first look at logo, colours and typefaces; check it against the pages themselves. When the research is done, hand what you found to the brand, with files by their path, and let it wait for the person: `TL brand read work/found.json`. Every key may be left out:

```json
{
  "say": "MOH-tee-ark", "what": "...", "who": "...", "apart": "...", "flow": ["open it", "..."],
  "logos": [{ "file": "../research/icon.svg", "use": "icon" }],
  "colours": [{ "hex": "#FF4A1C", "name": "Main", "share": 25 }],
  "type": [{ "family": "Geist", "use": "Headings", "weight": "700" }],
  "line": "a sentence in its voice", "tone": "...",
  "facts": [{ "text": "Free until spring", "until": "2027-03-31", "source": "https://..." }]
}
```

A fact is something a film could state: a number, a promise, an offer. Give its last day if it has one, and the address you read it at.

## 1. What does it really give?

Read the product's own pages: home, features, pricing, changelog or newsroom, docs, store listing, onboarding. Use a browser if the page is built by script. Write down only what is live today, with the address and the date you read it. Things to look for:

- What does it do that its neighbours do not? Not the category ("music app"), the difference ("the queue survives when you switch to video").
- What sentence does the product use about itself again and again? Companies often carry their best metaphor in their own words without noticing.
- What is life like the minute before someone uses it? That is usually the opening.

Then one sentence: **"<Product> lets <whom> <do what>, and that never <breaks / waits / costs / gets lost>."** If you need "and" twice, you have not chosen yet. Everything that does not serve this sentence stays out of the film, however nice the feature.

### The core flow

Research deeply what the product most wants every user to experience, step by step: the first open, the moment it pays off, what brings them back. Use the onboarding, the store screenshots, the help pages, and the product itself where it is free. Write it as four to seven steps, each with what the user does and what they feel.

For example, for a music app: open it → something is already waiting that fits this moment → press play → it notices what you skip and what you keep → tomorrow it fits better.

The film follows this flow in order. The viewer then understands how the product feels to use without the film turning into a tutorial.

## 2. The real logo

The logo is the film's destination, so study it before you design anything.

**Collect** from the brand's site, press or media kit and guidelines: the logo as SVG or other vector, the icon alone, the wordmark, the brand colours, the brand typography, any existing logo animation, the brand guidelines. Prefer vector files.

**Never** change its structure, change its proportions, let a model guess its shape, replace it with a symbol that does not exist, alter the wordmark or misspell the name. If only a raster file exists, trace it at the highest resolution you can find and lay the trace over the original until they match; never redraw it by eye. If no logo can be found, write that down and say so: never present a film with a stand-in logo as finished.

**Analyse** it, in writing:

- its main shapes and their proportions;
- curves and straight lines;
- negative space;
- its visual centre;
- its colours;
- which parts could carry a morph, and which must never be bent.

**Plan backwards from it.** Decide how the film will arrive at the logo, then design the earlier shots so that its geometry is already living in them: if a part of the logo can share an outline with a card, a frame or a band of light, use that language from the first shot on. This only works from the real shape, never from an assumption about it.

| Part of the logo | Where it is planted | How it returns at the end |
|---|---|---|
| | | |

For example, a mark made of a circle with three arcs of falling length: three lines of falling length can travel through the whole film, and at the end close into the circle. The reveal is then not an end card; it is the point the film has been moving towards from the first frame.

## 3. Study the craft

Before designing, study high-level motion design, and do not stop at looking: understand why it works. With a browser, analyse real pieces. Topics:

1. Spatial UI motion design
2. Cinematic interface animation
3. UI layout morphing
4. 2.5D and 3D interface systems
5. Glassmorphism and material design
6. Advanced micro-interactions
7. Interface component choreography
8. Motion-based visual hierarchy
9. Camera-based interface transitions
10. Procedural UI animation
11. Depth and perspective
12. UI motion physics
13. Interface typography
14. Seamless scene transitions
15. UI-to-logo morphing

Questions to be able to answer:

- Why do some UI animations look expensive?
- How does an interface build real depth in space?
- How do many layers of UI keep correct perspective while the camera moves?
- Why do some micro-interactions feel comfortable to watch?
- How can a complex layout animation stay calm?
- How do components keep their identity from one scene to the next?
- How does motion lead the eye?
- How can an interface feel spatial and still be easy to read?
- How does a whole film keep one motion language?
- How does UI motion turn naturally into a logo reveal?

Turn what you learned into five to ten rules for this film, in `docs/01_concept.md`. Then check what you have to build with: the fonts available, the logo files, the kit (`src/kit.js`, including the camera and panels in perspective), the render. Choose the technique that reaches the design; never lower the design to fit the first technique you thought of.

## 4. Find the world

The world is where the whole film happens. There are two ways to find one, and they combine.

### A. A physical metaphor

Find three things in the world that already behave like the sentence, from **three different fields**: a craft, a law of nature, a machine, a game, an animal, a ritual, a kitchen. Three ideas from one field are one idea.

Good metaphors are physical. They have a rule everyone has known since childhood (a shadow follows its object; a thread holds only if it is not cut), and the rule does the explaining. Weak ones are pictures without a rule ("a galaxy of songs"), clichés (light bulb, puzzle piece, rocket, network of glowing dots), and anything that needs a caption to be understood.

| | Field | World | Strong because | Weak because |
|---|---|---|---|---|
| A | | | | |
| B | | | | |
| C | | | | |

Choose one and say why in one line. The best sign is that **one** rule covers most features; if every feature needs its own trick, look again.

### B. An interface beyond the screen

Ask: **if this product's interface were no longer bound to a screen, how would it exist, move and react?** It could float in three-dimensional space, change shape when touched, rearrange itself, travel between depths, answer with elastic physics, unfold from a flat layout into a spatial structure, shift in parallax as the camera moves, pass from one scene to the next through continuity of shape and position, and finally gather from hundreds of components into one symbol.

The viewer should feel they are watching an interface system that has gone past the limits of a screen. It does not have to exist or work; it is a conceptual world designed by UI designers, motion designers and creative technologists together. But every action in it follows an inner logic; nothing floats at random. Build it from the core flow (each step becomes an interaction) and from the logo's geometry (its shapes are the system's shapes). That is what makes it belong to this brand and no other. Design it with [interface.md](interface.md).

### Both

An interface made of the metaphor's material, or a metaphor whose rule is played out by interface components. Choose this when neither alone carries the core flow.

## 5. Four gates

The idea must pass all four. Write the answers down; a gate you cannot answer in two sentences has failed.

1. **Sound off, words covered: is the difference still clear?** Describe what a stranger would see and conclude.
2. **Put a rival's logo in. Does it still work?** It must not. If it does, the world belongs to the category, not to the brand.
3. **Does each step of the core flow and each main feature have a counterpart in this world?** An object, an action or an interaction, not a label.

   | Step or feature (live today) | Object, action or interaction in the film's world |
   |---|---|
   | | |

4. **Does the world grow out of the logo and fold back into it?** The first seconds start from the real logo, the last seconds arrive at it, through the geometry planted in between. The logo itself is drawn exactly, never bent to fit.

If gate 2 or 4 fails, drop the idea, even if you like it. Going back costs an hour now and the whole film later.

## 6. The rules of this picture

Four to eight short rules that hold for the whole film and make it one world. For example: "the film may appear only inside shadows"; "one line, one colour, and it causes every transition"; "every panel is glass of one thickness, lit from the upper left". Include:

- the visual direction in a few words, and the colours named after what they are for (one dominant, not used by earlier films in the ledger); see [art-direction.md](art-direction.md);
- one typeface, two at most, and why it belongs here;
- where real footage appears, and what always happens to it;
- **the motion language**: how each kind of element moves;

  | Kind of element | Speed and weight | Easing | Overshoot, follow-through | Its sound |
  |---|---|---|---|---|
  | small controls | quick, light | | | short, bright click |
  | large panels | slower, heavy | | | low, restrained |
  | the camera | steady, precise | | none | |

- **the words**: how the voice's key words enter this world (stitched, cut, cast as a shadow, typed into a field, assembled from components), never as a subtitle bar;
- what is forbidden (usually: anything that would look like the default version of this idea).

## Two examples of the reasoning

**Motiarc, "shadow".** Value: your product keeps changing, and its film changes with it; other tools hand you a film that loses touch with the product. Candidates: a shadow, a living plant, starlight. Plants are slow, which is the opposite of the promise; starlight explains only "out of date". Shadow won because one law of light covers everything: change the object and the shadow has already changed; light it from another side and the same object gives another film. Gate 4: seen from above, the lamp hides the product, and the picture is the logo.

**Veyraq, "one thread".** Value: a song is never cut off, whether you hear it, watch it, read it or lose the signal. Candidates: a thread, an express train, a kite string. The train cannot show lyrics or changing looks; a kite string breaks when the signal is gone, which says the reverse. Thread won: an advertisement is the itchy tag in your collar, everyone knows the feeling, and you cut it out. Features became two cloths sewn into one, words stitched as they are sung, a pocket for offline. Gate 4: the V of the mark is two stitches, its disc a button.

Read them for how the choice was made. Both worlds are used up.
