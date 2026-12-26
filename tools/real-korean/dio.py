import json
src=open('/home/claude/world/world.py').read()
a=src.index('# ---- 바닥');b=src.index('FX=5.6');c=src.index('bld(1,-30')
exec(src[:a]+src[b:c])
from mathutils import Matrix
def group(fn,M):
    old=set(bpy.data.objects);fn()
    bpy.context.view_layer.update()
    for o in set(bpy.data.objects)-old:o.matrix_world=M@o.matrix_world
cut=lambda s0,s1:src[src.index(s0):src.index(s1)]
exec(cut('def aboard','aboard(4.75'));exec(cut('def pot','for x,y in[(5.25'));exec(cut('def tree','tree(-11.6'))
I=Matrix()
# 왼쪽 줄 (동쪽을 봄)
def rowA():
    bld(-1,-14,-6.8,1,'cream','snack','snack',[('v9',3.7,0)],lit=.8);bld(-1,-6.8,.4,1,'conc','cvs','cvs',[],lit=.7);bld(-1,.4,7.4,2,'red','stat','stat',[('v3',4.4,0)],lit=.6);bld(-1,7.4,14.6,1,'beige','bread','bread',[],lit=.8)
group(rowA,Matrix.Translation((-4,0,0)))
# 뒤쪽 줄 (남쪽을 봄): s=+1 건물은 -X를 봄 → +90도 돌리면 -Y
def rowB():
    bld(1,-20,-11.6,2,'tile','pharm','pharm',[('v1',4.8,1)],lit=.6);bld(1,-11.6,-3.6,1,'red','cafe','cafe',[('v8',3.8,1)],lit=.8);bld(1,-3.6,4.6,2,'conc','book','book',[('v10',3.7,1)],lit=.6)
# 회전: (x,y)->(-y? ) Rz(+90): (x,y)->(-y,x)
group(rowB,Matrix.Translation((0,9.4,0))@Matrix.Rotation(math.pi/2,4,'Z'))
# 바닥판
slab=mat('slab',(.72,.52,.33),.5,noise=.3,scale=3)
X0,X1,Y0,Y1=-19,21,-15,25
box(X0,X1,Y0,Y1,-1.2,-.2,slab,.25);box(X0+.3,X1-.3,Y0+.3,Y1-.3,-.25,0,asph)
box(X0+.3,-6.2,Y0+.3,Y1-.3,0,.13,walk);box(-6.2,-6.0,Y0+.3,11.6,0,.14,curb);box(-6.2,X1-.3,11.8,Y1-.3,0,.13,walk);tree(-9.5,18.5,5,3000,1.9);tree(-13.5,20.5,4.6,2600,1.7);tree(-7.6,22.6,4.4,2400,1.6);box(-6.2,X1-.3,11.6,11.8,0,.14,curb)
box(5,X1-.3,Y0+.3,3.4,0,.13,walk);box(4.8,5,Y0+.3,3.6,0,.14,curb);box(5,X1-.3,3.4,3.6,0,.14,curb)
for i in range(7):box(-5.6+i*1.48,-4.8+i*1.48,.6,3,0,.007,white)
for i in range(5):box(7,9.4,4.1+i*1.5,4.9+i*1.5,0,.007,white)
box(-.75,-.6,Y0+.5,0,0,.007,yel);box(10.5,X1-.6,7.55,7.7,0,.007,yel)
# 지하철 입구: 오른쪽 블록 뒤, 남쪽 방향 그대로
def sub():
    exec(cut('gx0,gx1=-9.4','# ---- 입간판'),globals())
group(sub,Matrix.Translation((21,-13.5,0)))
aboard(1.2,14.2,math.radians(-8),'board',.95,1.5,.8);aboard(-8.6,5.7,math.radians(75),'p1',.8,1.2);aboard(14.2,14.2,math.radians(10),'p3',.8,1.2)
for x,y in[(4.4,14.6),(11.2,14.6),(17.9,14.5),(-9,-1.5),(-9,7),(7.4,-6),(-9,-9)]:pot(x,y,1.6)
tree(8.2,-8.5,4.6,2600,1.6);tree(18.9,.6,4.8,2600,1.7);tree(-7.3,10.2,4.4,2200,1.5);tree(18.6,13.4,4.2,2000,1.4)
box(14.2,17.4,-2.4,-1.4,.55,.65,wood,.02);
for x in(14.5,17.1):box(x-.06,x+.06,-2.3,-1.5,.13,.55,frame)
for x,y,s in[(-6.6,-3,1),(-6.6,-13,1),(4.4+1,2.6,-1),(8.2,12.1,0),(-2.5,12.1,0)]:
    cyl(x,y,.1,5.4,.07,frame,14);dx,dy=((1.3*s,0) if s else (0,-1.3));box(min(x,x+dx)-.03,max(x,x+dx)+.03,min(y,y+dy)-.03,max(y,y+dy)+.03,5.3,5.36,frame);box(x+dx-.28,x+dx+.28,y+dy-.12,y+dy+.12,5.24,5.3,lampM);None
# 작은 자동차
def car(x,y,col,rot=0):
    m=mat('car%s'%(col,),col,.25,.3);old=set(bpy.data.objects)
    box(-.85,.85,-2,2,.35,.85,m,.16);o=box(-.72,.72,-1.05,1.2,.8,1.45,glassD,.2);box(-.66,.66,-.75,.9,1.4,1.5,m,.05)
    for a in(-.86,.86):
        for b in(-1.25,1.25):
            q=cyl(0,0,-.1,.1,.34,frame,20);q.rotation_euler=(0,math.pi/2,0);q.location=(a*.95,b,.34)
    for a in(-.6,.6):box(a-.16,a+.16,-2.03,-1.96,.55,.7,lampM);box(a-.16,a+.16,1.96,2.03,.58,.7,mat('tail',(.8,.03,.02),.4,emit=2.5))
    bpy.context.view_layer.update();M=Matrix.Translation((x,y,0))@Matrix.Rotation(rot,4,'Z')
    for o in set(bpy.data.objects)-old:o.matrix_world=M@o.matrix_world
car(-3.4,-8,(.75,.74,.7));car(14.5,5.6,(.12,.25,.42),math.pi/2)
exec(src[src.index('# ---- 하늘'):])
so.rotation_euler=(math.radians(48),0,math.radians(20));bg.inputs[1].default_value=.9
S.render.film_transparent=True;S.view_settings.exposure=.3
D=Vector((.62,-.9,.86)).normalized();T0=Vector((.9,3.6,1.0));co=cam(T0+D*110,T0,71)
import bpy_extras
w,h=(int(sys.argv[1]),int(sys.argv[2])) if len(sys.argv)>2 else (900,760)
S.render.resolution_x=w;S.render.resolution_y=h;bpy.context.view_layer.update();out={}
for o in bpy.data.objects:
    if 'sid' in o:
        p=[bpy_extras.object_utils.world_to_camera_view(S,co,o.matrix_world@v.co) for v in o.data.vertices]
        n=(o.matrix_world.to_3x3()@o.data.polygons[0].normal)
        if n.dot(D)>.05:out.setdefault(o['sid'],[]).append([[round(q.x,4),round(1-q.y,4)] for q in p])
json.dump(out,open(W+'out/dio.json','w'));render('dio.png',w,h,int(sys.argv[3]) if len(sys.argv)>3 else 16)
