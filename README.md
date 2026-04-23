# SQ — System Layout Tool

A simple, no-build web app for sketching car-audio (or any) system diagrams:
drag components onto a canvas, draw colored cables between anchor points, add
captions, then export to SVG or PNG.

## Run it

Open `index.html` directly in a browser, or serve the folder:

```sh
python3 -m http.server 8000
# then open http://localhost:8000
```

No bundler, no install.

## Use it

- **Drag** any component from the left palette onto the canvas.
- **Click** a component to edit its label, swap in a custom image URL, or resize it.
- **Connect mode**: click an anchor (the blue dots) on one component, then an anchor on another to draw a cable. Pick the cable color/width before drawing.
- **Text mode**: click anywhere on the canvas to drop a free-floating caption.
- **Delete** removes the selected node, cable, or label. **Ctrl/Cmd+Z** undoes.
- **Save JSON** writes the layout to a file; **Load JSON** restores it.
- **Export SVG / PNG** produces a standalone image (anchors and grid are stripped automatically).

## Customizing the component library

`components.js` exposes `window.COMPONENT_LIBRARY` — an array of `{ id, label, w, h, icon }` objects. The `icon` field is inline SVG drawn into a 100×100 viewBox so it works offline. Add or edit entries to extend the palette.

For one-off custom components, use the **Custom** form in the sidebar (label + optional image URL). Custom items are saved with the layout JSON.
