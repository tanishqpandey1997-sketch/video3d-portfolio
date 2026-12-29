"""The hero controller as wireframe, clay and final, same camera. Uses ../hero-device/device.py as it is (never edits it).
blender -b -P passes.py -- console out.png 2000 64"""
import sys,os
H=os.path.dirname(os.path.abspath(__file__)); src=open(os.path.join(H,'../../hero-device/device.py')).read()
end='bpy.ops.render.render(write_still=True)'; assert src.count(end)==1
exec(compile(src.replace(end,'pass'),'device.py','exec'))
D=os.path.join(H,'out'); os.makedirs(D,exist_ok=True)
def shot(n): S.render.filepath=os.path.join(D,n); bpy.ops.render.render(write_still=True)
meshes=[o for o in S.objects if o.type in('MESH','FONT','CURVE')]
# the model people can turn: everything applied, one file
for o in meshes:
    for m in o.modifiers:
        if m.type=='BEVEL': m.segments=2
        if m.type=='SUBSURF': m.levels=1
hold=[o for o in meshes if o.data.materials and o.data.materials[0]==HOLD]
SCR=mat('screen',(.01,.012,.016),.12)
for o in hold: o.data.materials[0]=SCR
bpy.ops.export_scene.gltf(filepath=os.path.join(D,'controller.glb'),export_apply=True,export_cameras=False,export_lights=False,export_yup=True)
print('GLB',os.path.getsize(os.path.join(D,'controller.glb')))
for o in meshes:
    for m in o.modifiers:
        if m.type=='SUBSURF': m.levels=2
CLAY=mat('clay',(.62,.62,.63),.62)
def allmat(m):
    for o in meshes:
        for i in range(len(o.data.materials)): o.data.materials[i]=m
allmat(CLAY); S.cycles.samples=SPP; shot('clay.png')
# wireframe: pale body, blue edges
def flat(n,c):
    m=bpy.data.materials.new(n); m.use_nodes=True; t=m.node_tree; e=t.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value=(*c,1); t.links.new(e.outputs[0],t.nodes['Material Output'].inputs['Surface']); return m
S.view_settings.view_transform='Standard'; S.view_settings.look='None'
BODY=flat('body',(.88,.92,1)); EDGE=flat('edge',(.028,.153,.922)); allmat(BODY)
dg=C.evaluated_depsgraph_get()
for o in meshes:
    if o.type!='MESH': allm=o; o.data.materials[0]=EDGE; continue
    for m in o.modifiers:
        if m.type=='BEVEL': m.segments=1
        if m.type=='SUBSURF': m.levels=m.render_levels=1
    q=o.copy(); q.data=o.data.copy(); S.collection.objects.link(q)
    q.data.materials.clear(); q.data.materials.append(EDGE)
    for p in q.data.polygons: p.material_index=0
    w=q.modifiers.new('w','WIREFRAME'); w.thickness=.0075; w.use_even_offset=False; w.offset=1; w.use_replace=True
S.cycles.samples=32; S.cycles.use_denoising=False; shot('wire.png')
