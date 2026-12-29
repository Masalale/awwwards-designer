"""Plate renderer for Blender (tested on 5.3, Cycles + OptiX).

    blender --background --factory-startup --python render.py -- <scene.py> <outdir> [options]

<scene.py> defines `build(bpy, ctx)`: create objects, lights and a camera named by
`bpy.context.scene.camera`. It may define `animate(bpy, t)` with t in 0..1 for a sequence.
This file owns everything that is easy to get wrong: GPU setup, denoise, colour, depth pass.

Options: --res 1920x1200  --samples 128  --frames 1  --layers  --depth  --transparent
Output: plate.png (or frame_000.png ...).
--layers: also bg.png and fg.png (alpha) so the page can set type BETWEEN them. Mark the
          foreground objects in build() with obj['fg'] = True.
--depth:  depth.png, white = near. Small displacement only: it smears at silhouettes.
"""
import argparse, os, sys, runpy
import bpy
from mathutils import Vector

argv = sys.argv[sys.argv.index('--') + 1:]
ap = argparse.ArgumentParser()
ap.add_argument('scene'); ap.add_argument('out')
ap.add_argument('--res', default='1920x1200'); ap.add_argument('--samples', type=int, default=128)
ap.add_argument('--frames', type=int, default=1)
ap.add_argument('--depth', action='store_true'); ap.add_argument('--transparent', action='store_true')
ap.add_argument('--layers', action='store_true')
a = ap.parse_args(argv)
os.makedirs(a.out, exist_ok=True)

bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene
S.render.engine = 'CYCLES'
prefs = bpy.context.preferences.addons['cycles'].preferences
for backend in ('OPTIX', 'CUDA', 'HIP', 'METAL', 'ONEAPI'):
    try:
        prefs.compute_device_type = backend
        prefs.get_devices()
    except Exception:
        continue
    gpus = [d for d in prefs.devices if d.type == backend]
    if gpus:
        for d in prefs.devices:
            d.use = d.type == backend
        S.cycles.device = 'GPU'
        print('render device:', backend, gpus[0].name)
        break
else:
    print('render device: CPU (slow)')

W, H = map(int, a.res.split('x'))
S.render.resolution_x, S.render.resolution_y = W, H
S.cycles.samples = a.samples
S.cycles.use_denoising = True
S.render.use_persistent_data = True
S.render.film_transparent = a.transparent
S.render.image_settings.file_format = 'PNG'
S.render.image_settings.color_mode = 'RGBA' if a.transparent else 'RGB'
S.view_settings.view_transform = 'AgX'
S.world = bpy.data.worlds.new('w'); S.world.use_nodes = True


class Ctx:
    """Helpers handed to the scene file."""
    def hdri(self, path, strength=1.0, rotate_z=0.0):
        nt = S.world.node_tree
        env = nt.nodes.new('ShaderNodeTexEnvironment'); env.image = bpy.data.images.load(path)
        co = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping')
        mp.inputs['Rotation'].default_value[2] = rotate_z
        nt.links.new(co.outputs['Generated'], mp.inputs['Vector'])
        nt.links.new(mp.outputs['Vector'], env.inputs['Vector'])
        bg = nt.nodes['Background']; bg.inputs['Strength'].default_value = strength
        nt.links.new(env.outputs['Color'], bg.inputs['Color'])

    def gltf(self, path, at=(0, 0, 0), scale=1.0, rot_z=0.0):
        """Import a glTF and return one empty that moves the whole model."""
        before = set(bpy.data.objects)
        bpy.ops.import_scene.gltf(filepath=path)
        new = [o for o in bpy.data.objects if o not in before]
        root = bpy.data.objects.new(os.path.basename(path) + '_root', None); S.collection.objects.link(root)
        for o in new:
            if o.parent is None:
                o.parent = root
        root.location = at; root.scale = (scale,) * 3; root.rotation_euler[2] = rot_z
        return root

    def light(self, at, look, energy, size=1.0, color=(1, 1, 1)):
        l = bpy.data.lights.new('area', 'AREA'); l.energy = energy; l.size = size; l.color = color
        o = bpy.data.objects.new('area', l); S.collection.objects.link(o)
        o.location = at; o.rotation_euler = (Vector(look) - Vector(at)).to_track_quat('-Z', 'Y').to_euler()
        return o

    def camera(self, at, look, lens=50, fstop=None):
        cam = bpy.data.cameras.new('cam'); cam.lens = lens
        o = bpy.data.objects.new('cam', cam); S.collection.objects.link(o); S.camera = o
        self.aim(o, at, look)
        if fstop:
            cam.dof.use_dof = True; cam.dof.aperture_fstop = fstop
            cam.dof.focus_distance = (Vector(look) - Vector(at)).length
        return o

    def aim(self, cam, at, look):
        cam.location = at
        cam.rotation_euler = (Vector(look) - Vector(at)).to_track_quat('-Z', 'Y').to_euler()
        if cam.data.dof.use_dof:  # focus follows the move, or the sequence ends soft
            cam.data.dof.focus_distance = (Vector(look) - Vector(at)).length

    def material(self, name, color=(0.5, 0.5, 0.5, 1), rough=0.5, metal=0.0, tex_dir=None, tile=1.0):
        m = bpy.data.materials.new(name); m.use_nodes = True
        nt = m.node_tree; p = nt.nodes['Principled BSDF']
        p.inputs['Base Color'].default_value = color
        p.inputs['Roughness'].default_value = rough
        p.inputs['Metallic'].default_value = metal
        if tex_dir:
            co = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping')
            mp.inputs['Scale'].default_value = (tile,) * 3
            nt.links.new(co.outputs['UV'], mp.inputs['Vector'])

            def tex(file, data):
                n = nt.nodes.new('ShaderNodeTexImage'); n.image = bpy.data.images.load(os.path.join(tex_dir, file))
                if data:
                    n.image.colorspace_settings.name = 'Non-Color'
                nt.links.new(mp.outputs['Vector'], n.inputs['Vector'])
                return n.outputs['Color']
            nt.links.new(tex('Diffuse.jpg', False), p.inputs['Base Color'])
            nt.links.new(tex('Rough.jpg', True), p.inputs['Roughness'])
            nm = nt.nodes.new('ShaderNodeNormalMap'); nt.links.new(tex('nor_gl.jpg', True), nm.inputs['Color'])
            nt.links.new(nm.outputs['Normal'], p.inputs['Normal'])
        return m


ctx = Ctx()
mod = runpy.run_path(os.path.abspath(a.scene))
mod['build'](bpy, ctx)

for i in range(a.frames):
    if 'animate' in mod and a.frames > 1:
        mod['animate'](bpy, ctx, i / (a.frames - 1))
    S.render.filepath = os.path.join(a.out, 'plate.png' if a.frames == 1 else f'frame_{i:03d}.png')
    bpy.ops.render.render(write_still=True)

if a.layers:
    meshes = [o for o in S.objects if o.type == 'MESH']
    fg = [o for o in meshes if o.get('fg')]
    if not fg:
        sys.exit("--layers: no object has obj['fg'] = True")
    # Background: foreground hidden from the camera only, so its reflections and shadows stay.
    for o in fg:
        o.visible_camera = False
    S.render.filepath = os.path.join(a.out, 'bg.png')
    bpy.ops.render.render(write_still=True)
    # Foreground: everything else cuts a hole, sky becomes alpha.
    for o in meshes:
        o.visible_camera = True
        o.is_holdout = not o.get('fg')
    S.render.film_transparent = True
    S.render.image_settings.color_mode = 'RGBA'
    S.render.filepath = os.path.join(a.out, 'fg.png')
    bpy.ops.render.render(write_still=True)
    for o in meshes:
        o.is_holdout = False
    S.render.film_transparent = a.transparent

if a.depth:
    # Version-independent depth pass: override every material with view-depth emission.
    cam = S.camera.data
    cam.dof.use_dof = False
    bpy.context.view_layer.update()
    inv = S.camera.matrix_world.inverted()
    zs = []
    for o in S.objects:
        if o.type == 'MESH' and not o.get('backdrop'):
            zs += [-(inv @ (o.matrix_world @ Vector(c))).z for c in o.bound_box]
    near, far = max(0.01, min(zs)), max(zs)
    m = bpy.data.materials.new('depth'); m.use_nodes = True
    nt = m.node_tree; nt.nodes.remove(nt.nodes['Principled BSDF'])
    cd = nt.nodes.new('ShaderNodeCameraData'); mr = nt.nodes.new('ShaderNodeMapRange')
    mr.inputs['From Min'].default_value = near; mr.inputs['From Max'].default_value = far
    mr.inputs['To Min'].default_value = 1.0; mr.inputs['To Max'].default_value = 0.0
    em = nt.nodes.new('ShaderNodeEmission')
    nt.links.new(cd.outputs['View Z Depth'], mr.inputs['Value'])
    nt.links.new(mr.outputs['Result'], em.inputs['Color'])
    nt.links.new(em.outputs['Emission'], nt.nodes['Material Output'].inputs['Surface'])
    bpy.context.view_layer.material_override = m
    S.world = None
    S.view_settings.view_transform = 'Raw'
    S.cycles.samples = 16; S.cycles.use_denoising = False
    S.render.film_transparent = False
    S.render.image_settings.color_mode = 'BW'
    S.render.filepath = os.path.join(a.out, 'depth.png')
    bpy.ops.render.render(write_still=True)
