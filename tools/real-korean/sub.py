import json
exec(open('/home/claude/world/world.py').read())
import bpy_extras
bpy.context.view_layer.update()
from mathutils import Matrix
for o in list(bpy.data.objects):
    if o.type not in('MESH','LIGHT'):continue
    bb=[o.matrix_world@Vector(c) for c in o.bound_box] if o.type=='MESH' else [o.location]
    x=sum(v.x for v in bb)/len(bb);y=sum(v.y for v in bb)/len(bb)
    if -10.6<x<-5.1 and 7.3<y<13.5 and max(v.z for v in bb)<4.2 and max(v.x for v in bb)-min(v.x for v in bb)<6:o.matrix_world=Matrix.Translation((0,2.5,0))@o.matrix_world
c=cam((-4.75,4.9,1.6),(-7.55,10.2,2.05),21)
S.render.resolution_x=1260;S.render.resolution_y=945;bpy.context.view_layer.update()
d=json.load(open(W+'out/ph.json'));r={}
for o in bpy.data.objects:
    if o.get('sid')=='subway':
        p=[bpy_extras.object_utils.world_to_camera_view(S,c,o.matrix_world@v.co) for v in o.data.vertices];r['subway']=[[min(q.x for q in p),1-max(q.y for q in p),max(q.x for q in p),1-min(q.y for q in p),0,True]]
d['sub']=r;json.dump(d,open(W+'out/ph.json','w'));print(r);render('ph_sub.png',1260,945,18)
