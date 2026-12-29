"""Smallest useful scene for render.py. Replace the subject; keep the structure.
Its plain materials only suit distant things: near parts need `surface` from references/imagery.md.

    blender --background --factory-startup --python render.py -- scene_example.py out/ --layers

c.hdri(path), c.gltf(path, at, scale, rot_z), c.light(at, look, watts, size, rgb),
c.camera(at, look, lens, fstop), c.aim(camera, at, look),
c.material(name, color, rough, metal, tex_dir, tile)
"""
import math


def build(bpy, c):
    world = bpy.context.scene.world.node_tree.nodes['Background']
    world.inputs['Color'].default_value = (0.02, 0.03, 0.05, 1)

    bpy.ops.mesh.primitive_plane_add(size=30)
    bpy.context.object.data.materials.append(c.material('floor', (0.05, 0.05, 0.06, 1), rough=0.25))

    bpy.ops.mesh.primitive_torus_add(major_radius=0.8, minor_radius=0.22, major_segments=96,
                                     minor_segments=48, location=(0, 0, 1.0),
                                     rotation=(math.radians(70), 0, 0))
    subject = bpy.context.object
    bpy.ops.object.shade_smooth()
    subject.data.materials.append(c.material('subject', (0.8, 0.35, 0.1, 1), rough=0.2, metal=1.0))
    subject['fg'] = True  # goes to fg.png with --layers, so type can sit behind it

    c.light((-3, -2, 3), (0, 0, 1), 250, size=1.5, color=(1.0, 0.75, 0.55))
    c.light((3, 1, 2), (0, 0, 1), 120, size=2.5, color=(0.5, 0.65, 1.0))
    c.camera((0, -6.0, 1.9), (0, 0, 0.95), lens=55, fstop=2.8)


def animate(bpy, c, t):  # used with --frames, t runs 0..1
    a = math.radians(-35 + 70 * t)
    c.aim(bpy.context.scene.camera, (6 * math.sin(a), -6 * math.cos(a), 1.9), (0, 0, 0.95))
