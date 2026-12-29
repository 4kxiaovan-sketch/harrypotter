"""Run inside Mistbell.blend. The scene transforms are for presentation only."""
from pathlib import Path
import bpy

folder = Path(bpy.data.filepath).parent
scene = bpy.context.scene
frame = scene.frame_current
selected = list(bpy.context.selected_objects)
for key in ['mian', 'gulu', 'post', 'home', 'oak']:
    root = bpy.data.objects[key]
    placement = root.matrix_basis.copy()
    parts = bpy.data.collections[key].all_objects
    hidden = [o for o in parts if o.hide_get()]
    # GLB has no default visibility flag. Stow blink and upgrade meshes
    # until the runtime needs them, also keeping standalone GLBs previewable.
    stowed = {o:o.scale.copy() for o in parts if o.name.split('.')[0] in ('Blink','HomeFloor')}
    try:
        for o in stowed:
            o.scale = (0, 0, 0)
        scene.frame_set(1)
        bpy.ops.object.select_all(action='DESELECT')
        root.location = root.rotation_euler = (0, 0, 0)
        root.scale = (1, 1, 1)
        for o in parts:
            o.hide_set(False)
            o.select_set(True)
        bpy.ops.export_scene.gltf(
            filepath=str(folder / (key + '.glb')), export_format='GLB',
            use_selection=True, export_yup=True, export_cameras=False, export_lights=False,
            export_animations=key in ['mian', 'gulu'], export_animation_mode='ACTIVE_ACTIONS',
            export_nla_strips_merged_animation_name='Walk',
        )
    finally:
        for o, scale in stowed.items():
            o.scale = scale
        root.matrix_basis = placement
        scene.frame_set(frame)
        bpy.ops.object.select_all(action='DESELECT')
        for o in hidden:
            o.hide_set(True)
        for o in selected:
            o.select_set(True)
