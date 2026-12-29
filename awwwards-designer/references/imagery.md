# Making the pictures

The user's own photography, models and footage come first. After that, pick the route from the
concept. Whatever the route, a finished picture has a clear subject, one dominant light, near and
far layers, somewhere for type to go, and the brand's colours in it. Everything in it shares that
light, one lens and one sense of scale.

**Decide what the wheel does before picking a route.** A still can only be zoomed, slid or covered.
If the subject must turn, open or travel on scroll, build it live or render the movement as a
sequence.

Not realistic with code: filmed people, live-action footage, a hand-drawn illustration style.

## Close up

Anything shown large needs real surface: texture, wear, bevelled edges and reflections, or it is a
scanned real model. This holds for renders and live Three.js. Plain colour on a box or cylinder is a
toy. In Blender, give each near part this (reflections come from `c.hdri`):

```python
def surface(o, m, edge=.02):  # o: mesh with scale applied; m: c.material without tex_dir
    b = o.modifiers.new('edge', 'BEVEL'); b.width, b.segments = edge, 5
    N, L, p = m.node_tree.nodes.new, m.node_tree.links.new, m.node_tree.nodes['Principled BSDF']
    def noise(scale, lo, hi):  # needs no UVs
        n, r = N('ShaderNodeTexNoise'), N('ShaderNodeMapRange')
        n.inputs['Scale'].default_value, n.inputs['Detail'].default_value = scale, 10
        for k, v in zip(('From Min', 'From Max', 'To Min', 'To Max'), (.35, .65, lo, hi)):
            r.inputs[k].default_value = v
        L(n.outputs['Fac'], r.inputs['Value']); return r.outputs['Result']
    h, u = N('ShaderNodeHueSaturation'), N('ShaderNodeBump')
    h.inputs['Color'].default_value = p.inputs['Base Color'].default_value
    u.inputs['Strength'].default_value, u.inputs['Distance'].default_value = .15, edge / 8
    L(noise(3, .2, .55), p.inputs['Roughness'])                               # handled patches
    L(noise(2, .5, 1.15), h.inputs['Value']); L(h.outputs['Color'], p.inputs['Base Color'])  # tarnish
    L(noise(150, 0, 1), u.inputs['Height']); L(u.outputs['Normal'], p.inputs['Normal'])       # grain: match the material
    o.data.materials.append(m)
```

In Three.js: `RoundedBoxGeometry`, roughness and normal maps, an environment map.

## Blender renders

`scripts/render.py` handles GPU setup, denoising and colour. You write only the scene: a Python
file with `build(bpy, c)` and optionally `animate(bpy, c, t)`. Start from
`scripts/scene_example.py`.

```bash
blender --background --factory-startup --python <skill>/scripts/render.py -- scene.py out/ \
  [--res 1920x1200] [--samples 128] [--layers] [--frames 48]
```

With a Windows Blender under WSL, call the `.exe` by full path and pass every path through
`wslpath -w`. A 1920×1200 still takes under a minute on an RTX 2070. Draft at `--res 960x600 --samples 32`.

Build far scenery in code. What comes near is a scan, or built in parts with `surface` above.

**Type inside the picture** (`--layers`): mark foreground objects `obj['fg'] = True`. You get
`bg.png` and `fg.png` with alpha. Stack background, headline, foreground; translate each by a
different amount on pointer or scroll. Three transforms, no shader, and no tearing.

**Camera that moves with scroll** (`--frames`): render a sequence, convert to WebP, draw the frame
for the current progress on a `<canvas>` with a ScrollTrigger scrub. One frame per 16 px of scroll,
or blend neighbouring frames, or it moves in jerks. Preload a few, then the rest; give phones
fewer and smaller.

## Scanned models, materials and skies (CC0, no key)

```bash
python3 -I <skill>/scripts/fetch_cc0.py assets model:Camera_01 tex:wood_table_001 hdri:venice_sunset
```

Ids are on polyhaven.com. Keep downloads in their own folder, apart from scripts. **Look at every
model for a real maker's name or logo** and hide or replace it before it goes on a brand's page.

## Public-domain art

Museum open-access collections (for example
`https://collectionapi.metmuseum.org/public/collection/v1/objects/436535`, check
`isPublicDomain`) give paintings and engravings. Follow one work in close detail, or build the
whole page as flat collage. Never stand a flat cut-out in a rendered or 3D scene: it brings its own
light and perspective and reads as a sticker.

## Live 3D, shaders and drawing in code

Use real-time Three.js / R3F when the visitor or the wheel turns, breaks, drives or builds the
thing. Light it with an environment map. Shaders and 2D canvas suit a graphic style applied to a
real picture (dither, halftone, water, heat vision) or a drawn world with identifiable things in
it. A noise gradient is not a picture.
