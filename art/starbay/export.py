"""Export the models in the open Starbay Blender file."""
from pathlib import Path
import bpy

folder = Path(bpy.data.filepath).parent
selected = list(bpy.context.selected_objects)
previous_active = bpy.context.view_layer.objects.active
models = ('lantern', 'airship', 'broom', 'ferris', 'coaster')
for key in (name for name in models if bpy.context.scene.objects.get(name)):
    obj = bpy.data.objects[key]
    location = obj.location.copy()
    try:
        bpy.ops.object.select_all(action='DESELECT')
        obj.select_set(True)
        for part in obj.children:
            part.select_set(True)
        bpy.context.view_layer.objects.active = obj
        obj.location = (0, 0, 0)
        obj.name = 'Attraction'
        bpy.context.view_layer.update()
        bpy.ops.export_scene.gltf(
            filepath=str(folder / f'{key}.glb'),
            export_format='GLB',
            use_selection=True,
            export_yup=True,
            export_animations=False,
        )
    finally:
        obj.name = key
        obj.location = location
        bpy.ops.object.select_all(action='DESELECT')
        for old in selected:
            old.select_set(True)
        bpy.context.view_layer.objects.active = previous_active
