import json,re
exec(open('/home/claude/world/world.py').read())
import bpy_extras
s=open('/home/claude/world/ph.py').read();shots=eval(re.search(r'shots=(\{.*\})',s).group(1));out={}
for n,(a,b,l) in shots.items():
    c=cam(a,b,l);S.render.resolution_x=1500;S.render.resolution_y=1125;bpy.context.view_layer.update();r={}
    for o in bpy.data.objects:
        if 'sid' in o:
            p=[bpy_extras.object_utils.world_to_camera_view(S,c,o.matrix_world@v.co) for v in o.data.vertices]
            if min(q.z for q in p)<.3:continue
            f=(o.matrix_world.to_3x3()@o.data.polygons[0].normal).dot(Vector(a)-o.matrix_world@o.data.vertices[0].co)
            x0,x1=min(q.x for q in p),max(q.x for q in p);y0,y1=1-max(q.y for q in p),1-min(q.y for q in p)
            if x1<0 or x0>1 or y1<0 or y0>1:continue
            r.setdefault(o['sid'],[]).append([round(v,3) for v in(x0,y0,x1,y1)]+[round(p[0].z,1),f>0])
    out[n]=r
json.dump(out,open(W+'out/ph.json','w'))
