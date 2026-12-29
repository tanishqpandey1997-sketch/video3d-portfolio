"""Final hero render with blue lights, and light Draco copies of the models for the page. Originals are only read.
blender -b -P models.py -- console /tmp/x.png 2000 90"""
import sys,os
H=os.path.dirname(os.path.abspath(__file__)); D=os.path.join(H,'out'); M=os.path.join(H,'../site/models'); os.makedirs(M,exist_ok=True)
src=open(os.path.join(H,'../../hero-device/device.py')).read(); end='bpy.ops.render.render(write_still=True)'; assert src.count(end)==1
src=src.replace(end,'pass').replace('(1,.36,.03)','(.03,.22,1)').replace('(.95,.33,.03)','(.028,.153,.92)').replace('major_segments=128,minor_segments=20','major_segments=64,minor_segments=8').replace('vertices=v)','vertices=min(v,48))') if '--light' in sys.argv else src.replace(end,'pass').replace('(1,.36,.03)','(.03,.22,1)').replace('(.95,.33,.03)','(.028,.153,.92)')
exec(compile(src,'device.py','exec'))
H=os.path.dirname(os.path.abspath(__file__)); D=os.path.join(H,'out'); M=os.path.join(H,'../site/models')   # device.py uses these letters too
kw=dict(export_apply=True,export_cameras=False,export_lights=False,export_yup=True,export_draco_mesh_compression_enable=True,export_draco_mesh_compression_level=6,export_draco_position_quantization=13,export_draco_normal_quantization=9)
if '--light' in sys.argv:
    for o in S.objects:
        if o.type=='MESH':
            for m in o.modifiers:
                if m.type=='BEVEL': m.segments=2
                if m.type=='SUBSURF': m.levels=1
    for o in list(S.objects):
        if o.type in('MESH','FONT') and o.data.materials and o.data.materials[0]==HOLD: o.data.materials[0]=mat('screen',(.01,.012,.016),.12)
    bpy.ops.object.select_all(action='SELECT'); C.view_layer.objects.active=next(o for o in S.objects if o.type=='MESH')
    bpy.ops.object.convert(target='MESH')
    bpy.ops.object.select_all(action='DESELECT'); ms=[o for o in S.objects if o.type=='MESH']
    for o in ms: o.select_set(True)
    C.view_layer.objects.active=ms[0]; bpy.ops.object.join()
    bpy.ops.export_scene.gltf(filepath=os.path.join(M,'controller.glb'),**kw)
    K=os.path.expanduser('~/Developer/cypherconnect-3d/')
    for f in ['characters/rapper-on-phone','characters/producer','props/beat-pad','props/laptop-beats','props/mic-stand','props/stage-with-curtain']:
        bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=K+f+'.glb'); bpy.ops.export_scene.gltf(filepath=os.path.join(M,f.split('/')[1]+'.glb'),**kw)
else:
    S.render.filepath=os.path.join(D,'final.png'); bpy.ops.render.render(write_still=True)
