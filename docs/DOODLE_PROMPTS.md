# Doodle prompts for OpenAIP

Paste the STYLE block, then one SCENE, into an image tool. Make them one at a time in the same chat, and attach your
favourite first result as a style reference for the rest.

## STYLE (use with every scene)
Hand-drawn cartoon doodle line illustration, friendly but sophisticated, editorial magazine style. Confident,
slightly imperfect ink lines of even thickness. Line colour deep navy #06102B, accents bright blue #0847F7, a few flat
fills in pale blue #DFE7FD and white. Simple expressive faces. No gradients, shading, shadows, texture, text, letters,
logos or robots. Transparent background. Generous margin, nothing cut off. Same artist and style across the set.

## Scenes (landscape 4:3)
- creators.png: A guitarist playing, a painter with a beret at a canvas on an easel, and a sculptor with chisel and mallet carving a bust on a plinth; a few music notes and small sparkles.
- researchers.png: A researcher with round glasses examining a specimen with a magnifying glass, beside a microscope, a telescope on a tripod, test tubes in a rack, a molecule diagram, research papers and a small globe.
- businesses.png: A small shopfront with a scalloped awning, two shopping bags, a delivery box, a product catalogue, a phone showing a shopping screen, and a person happily receiving a parcel.
- publishers.png: An open book, a newspaper, a laptop showing an article, a writer typing at a desk, a stack of magazines and a small globe, linked by light looping lines.

## Small icons for "How it works" (landscape 3:2, shown on a dark navy background)
Same style, but draw with WHITE lines, light blue #7FA2FF accents, transparent background.
- step-connect.png: A browser window being plugged in with a cable and plug.
- step-ready.png: Two neatly stacked labelled documents with a round check mark.
- step-impact.png: A rising bar chart with an upward arrow and a magnifying glass.

## Add them to the site
Save with the file names above in public/assets/illustrations/ (keep each under about 300 KB, ~1400 px wide), then run
`python3 scripts/home.py`. A PNG is used in place of the SVG of the same name. Check the background really is
transparent; some tools only paint a checkerboard.

## hero.png (square, replaces the placeholder puzzle art)
Use the STYLE block, then: Four large hand-drawn jigsaw pieces fitting together: one holds a little website window, one a small shopfront, one a microscope, and the fourth, filled bright blue #0847F7 and sliding into place, holds a friendly abstract AI agent face. No words, no logos.
