# video3d-portfolio

3D animation, motion and film by Tanisq Pandey. Live at https://tanisq-films.vercel.app

The page opens inside the screen of a game controller modelled in Blender, then pulls back while it turns from wireframe to clay to the final render. Below that: eight films, a raw to final slider, four reels, seven 3D models you can spin, and a node graph of which tool made what.

## Run it

```bash
node serve.mjs 5850
```

Then open http://localhost:5850. No packages to install.

## Edit it

- `page/` holds the HTML, styles and main script. After a change run `python3 build.py`, which writes `site/index.html` and checks that every file the page needs is there.
- `site/` is what gets published. `site/models.js` is the 3D viewer.
- `source/` has the Blender scripts for the wire, clay and final renders, and `encode.sh` for the video loops. They read project files that are not in this repo.

The full films are not in the repo because of their size (about 150 MB), so `build.py` will list them as missing and the film player only works on the live site.

## Made with

Blender, three.js (MIT), GLSL, Remotion, Python, Kokoro and FFmpeg.
