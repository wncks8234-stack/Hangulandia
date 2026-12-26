import bpy,sys,math,random
from mathutils import Vector
K=sys.argv[1];OUT=sys.argv[2];SM=int(sys.argv[3]);W=int(sys.argv[4])
import os;D=os.path.dirname(os.path.abspath(__file__))+'/'
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene
def mat(n,c=(.8,.8,.8),r=.5,m=0,img=None,emit=0):
    M=bpy.data.materials.new(n);M.use_nodes=True;N=M.node_tree;b=N.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=r;b.inputs['Metallic'].default_value=m
    if img:
        t=N.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(D+img);t.extension='EXTEND'
        if emit:
            b.inputs['Base Color'].default_value=(.01,.01,.01,1);N.links.new(t.outputs[0],b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=emit
        else:N.links.new(t.outputs[0],b.inputs['Base Color'])
    return M
def box(n,s,loc=(0,0,0),bev=.02,m=None,par=None,seg=5):
    bpy.ops.mesh.primitive_cube_add(size=1);o=bpy.context.object;o.name=n;o.scale=s;bpy.ops.object.transform_apply(scale=True);o.location=loc
    if bev:b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=seg;b.limit_method='NONE'
    for p in o.data.polygons:p.use_smooth=True
    if m:o.data.materials.append(m)
    if par:o.parent=par
    return o
def slab(n,w,h,t,r,m,par=None,loc=(0,0,0)): # xz 면 둥근 판
    cu=bpy.data.curves.new(n,'CURVE');cu.dimensions='2D';cu.fill_mode='BOTH';sp=cu.splines.new('POLY');P=[]
    for cx,cy,a0 in((w/2-r,h/2-r,0),(-w/2+r,h/2-r,90),(-w/2+r,-h/2+r,180),(w/2-r,-h/2+r,270)):
        for i in range(13):a=math.radians(a0+i*7.5);P.append((cx+r*math.cos(a),cy+r*math.sin(a)))
    sp.points.add(len(P)-1)
    for q,(x,y) in zip(sp.points,P):q.co=(x,y,0,1)
    sp.use_cyclic_u=True;cu.extrude=t/2;cu.bevel_depth=min(.02,t/3);cu.bevel_resolution=4;cu.materials.append(m)
    o=bpy.data.objects.new(n,cu);S.collection.objects.link(o);o.rotation_euler=(math.pi/2,0,0);o.location=loc;o.parent=par;return o
def pic(n,w,h,m,par,loc,uv=None,r=0): # 앞(-y)을 보는 그림 판
    me=bpy.data.meshes.new(n);V=[]
    if r:
        for cx,cy,a0 in((w/2-r,h/2-r,0),(-w/2+r,h/2-r,90),(-w/2+r,-h/2+r,180),(w/2-r,-h/2+r,270)):
            for i in range(9):a=math.radians(a0+i*11.25);V.append((cx+r*math.cos(a),0,cy+r*math.sin(a)))
    else:V=[(w/2,0,h/2),(-w/2,0,h/2),(-w/2,0,-h/2),(w/2,0,-h/2)]
    me.from_pydata(V,[],[list(range(len(V)))]);u=me.uv_layers.new()
    U=uv or (0,0,1,1)
    for i,l in enumerate(me.loops):
        v=V[l.vertex_index];u.data[i].uv=(U[0]+(v[0]/w+.5)*(U[2]-U[0]),U[1]+(v[2]/h+.5)*(U[3]-U[1]))
    me.materials.append(m);o=bpy.data.objects.new(n,me);S.collection.objects.link(o);o.location=loc;o.parent=par;return o
def emp(loc,rot):
    e=bpy.data.objects.new('e',None);S.collection.objects.link(e);e.location=loc;e.rotation_euler=[math.radians(a) for a in rot];return e
# 책상: 밝은 참나무
wd=bpy.data.materials.new('wood');wd.use_nodes=True;N=wd.node_tree;b=N.nodes['Principled BSDF'];L=N.links.new
tc=N.nodes.new('ShaderNodeTexCoord');mp=N.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(.55,9,9);n1=N.nodes.new('ShaderNodeTexNoise');n1.inputs['Scale'].default_value=1.6;n1.inputs['Detail'].default_value=9;n1.inputs['Distortion'].default_value=1.4
cr=N.nodes.new('ShaderNodeValToRGB');cr.color_ramp.elements[0].position=.32;cr.color_ramp.elements[0].color=(.47,.30,.165,1);cr.color_ramp.elements[1].position=.68;cr.color_ramp.elements[1].color=(.62,.43,.26,1)
L(tc.outputs['Object'],mp.inputs[0]);L(mp.outputs[0],n1.inputs[0]);L(n1.outputs[0],cr.inputs[0]);L(cr.outputs[0],b.inputs['Base Color']);b.inputs['Roughness'].default_value=.42
n2=N.nodes.new('ShaderNodeTexNoise');n2.inputs['Scale'].default_value=9;n2.inputs['Detail'].default_value=12;m2=N.nodes.new('ShaderNodeMapping');m2.inputs['Scale'].default_value=(.12,6,6);L(tc.outputs['Object'],m2.inputs[0]);L(m2.outputs[0],n2.inputs[0])
c2=N.nodes.new('ShaderNodeValToRGB');c2.color_ramp.elements[0].position=.38;c2.color_ramp.elements[0].color=(.62,.62,.62,1);c2.color_ramp.elements[1].position=.52;c2.color_ramp.elements[1].color=(1,1,1,1);L(n2.outputs[0],c2.inputs[0])
mx=N.nodes.new('ShaderNodeMix');mx.data_type='RGBA';mx.blend_type='MULTIPLY';mx.inputs['Factor'].default_value=.75;L(cr.outputs[0],mx.inputs[6]);L(c2.outputs[0],mx.inputs[7]);L(mx.outputs[2],b.inputs['Base Color'])
bp=N.nodes.new('ShaderNodeBump');bp.inputs['Strength'].default_value=.12;bp.inputs['Distance'].default_value=.02;L(n2.outputs[0],bp.inputs['Height']);L(bp.outputs[0],b.inputs['Normal'])
box('desk',(16,7,.3),(0,.4,-.15),.05,wd)
wc={'LH':(.86,.74,.47),'SS':(.60,.72,.50),'GE':(.86,.62,.63),'ALL':(.82,.75,.64)}[K]
wall=mat('wall',wc,.95);box('wall',(30,.2,16),(0,4.2,3),0,wall)
al=mat('al',(.70,.71,.73),.28,1);dk=mat('dk',(.012,.012,.014),.35);key=mat('key',(.02,.02,.023),.5)
# 노트북
e=emp((-.35,.35,0),(0,0,7))
bw,bd=3.15,2.15
box('base',(bw,bd,.10),(0,0,.07),.045,al,e)
box('well',(bw*.86,bd*.42,.012),(0,.3,.121),.004,dk,e)
for r_ in range(5):
    n=13
    for c_ in range(n):box('k',(.178,.142,.02),(-bw*.43+.13+c_*.2045,.3+.345-r_*.172,.132),.012,key,e,2)
box('pad',(1.05,.62,.004),(0,-.62,.121),.02,mat('pad',(.62,.63,.65),.25,1),e)
lid=bpy.data.objects.new('lid',None);S.collection.objects.link(lid);lid.parent=e;lid.location=(0,bd/2-.03,.1);lid.rotation_euler=(math.radians(-14),0,0)
lh=2.08;slab('lidb',bw,lh,.06,.09,al,lid,(0,.03,lh/2));slab('bez',bw-.03,lh-.03,.012,.08,dk,lid,(0,-.012,lh/2))
sk={'ALL':'LH'}.get(K,K)
pic('scr',bw-.15,(bw-.15)*494/764,mat('scr',img='scr_hi.png',emit=.92,r=.12),lid,(0,-.05,lh/2+.0),(.012,.012,.988,.988),.03)
# 교재: 인쇄한 책
pg=mat('pg',(.90,.88,.83),.8)
def cover(w,h,m,q,y0):
    n=24;V=[];F=[]
    for i in range(n+1):
        for j in range(2):
            u=i/n;V.append(((u-.5)*w,y0-.05*max(0,(u-.12)/.88)**2.2,j*h))
    for i in range(n):F.append((i*2,i*2+2,i*2+3,i*2+1))
    me=bpy.data.meshes.new('c');me.from_pydata(V,[],F);u=me.uv_layers.new()
    for i,l in enumerate(me.loops):v=V[l.vertex_index];u.data[i].uv=(v[0]/w+.5,v[2]/h)
    for p in me.polygons:p.use_smooth=True
    me.materials.append(m);o=bpy.data.objects.new('c',me);S.collection.objects.link(o);o.parent=q;s=o.modifiers.new('s','SOLIDIFY');s.thickness=.006;s.offset=0
def book(cov,loc,rot,w=1.52,t=.085):
    h=w*1287/910;q=emp(loc,rot);box('pages',(w-.012,t,h-.012),(0,0,h/2),.004,pg,q)
    m=mat('cv'+cov,img=f'cov_{cov}.png',r=.46);box('back',(w,.012,h),(0,t/2+.006,h/2),.004,mat('bk',(.93,.90,.82),.4),q);cover(w,h,m,q,-t/2-.009);box('cvt',(w,.012,h),(0,-t/2-.001,h/2),.003,mat('bk2',(.93,.90,.82),.4),q);box('spine',(.014,t+.024,h),(-w/2,0,h/2),.005,mat('bk3',(.93,.90,.82),.4),q)
if K=='ALL':
    book('GE',(2.62,.10,0),(-9,0,-17));book('SS',(2.10,-.42,0),(-9,0,-14));book('LH',(1.55,-.95,0),(-9,0,-11))
else:
    book(K,(2.28,-.28,0),(-9,0,-20));book(K,(1.72,-.85,0),(-9,0,-12))
# 휴대폰 + 나무 받침
ph=emp((-2.05,-1.05,.10),(-13,0,17));pw,phh=.86,.86*2532/1170+.05
slab('ph',pw+.06,phh+.03,.075,.14,mat('phb',(.045,.045,.05),.22,.9),ph,(0,.03,phh/2+.02));slab('phg',pw+.03,phh,.01,.125,dk,ph,(0,-.018,phh/2+.02))
pic('app',pw,pw*2532/1170,mat('app',img='app.png',emit=.95,r=.1),ph,(0,-.045,phh/2+.02),None,.11)
st=emp((-2.05,-1.02,0),(0,0,17));box('stand',(.95,.42,.14),(0,.02,.07),.03,mat('st',(.38,.22,.11),.5),st)
# 머그컵
def cyl(r,h,loc,m,bev=.02):
    bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=h,vertices=96,location=loc);o=bpy.context.object;q=o.modifiers.new('b','BEVEL');q.width=bev;q.segments=4;q.limit_method='ANGLE'
    for p in o.data.polygons:p.use_smooth=True
    o.data.materials.append(m);return o
def lathe(P,loc,m):
    n=64;V=[];F=[]
    for z,rr in P:
        for i in range(n):a=i*2*math.pi/n;V.append((rr*math.cos(a),rr*math.sin(a),z))
    for k in range(len(P)-1):
        for i in range(n):F.append((k*n+i,k*n+(i+1)%n,(k+1)*n+(i+1)%n,(k+1)*n+i))
    me=bpy.data.meshes.new('v');me.from_pydata(V,[],F);me.materials.append(m)
    for p in me.polygons:p.use_smooth=True
    o=bpy.data.objects.new('v',me);S.collection.objects.link(o);o.location=loc;s=o.modifiers.new('s','SUBSURF');s.levels=s.render_levels=2;return o
vx,vy=1.02,2.35
lathe([(0,.0),(0,.3),(.08,.42),(.45,.56),(.85,.52),(1.15,.3),(1.35,.2),(1.5,.22),(1.52,.2),(1.4,.17),(.6,.4)],(vx,vy,0),mat('vz',(.86,.83,.77),.55))
random.seed(11);gm=mat('gm',(.17,.27,.15),.55);sm=mat('sm',(.25,.18,.1),.7)
for s in range(6):
    a=random.uniform(-1.15,1.15);b_=random.uniform(-.35,.35);Ln=random.uniform(1.3,2.0);pts=[]
    for i in range(12):
        u=i/11;pts.append(Vector((vx+a*u**1.35*Ln*.62,vy+b_*u*Ln,1.3+Ln*u*(1-.18*abs(a)*u))))
    cu=bpy.data.curves.new('s','CURVE');cu.dimensions='3D';sp=cu.splines.new('POLY');sp.points.add(11)
    for q,p in zip(sp.points,pts):q.co=(*p,1)
    cu.bevel_depth=.012;cu.materials.append(sm);S.collection.objects.link(bpy.data.objects.new('s',cu))
    for i in range(3,12):
        for sd_ in(-1,1):
            w_=random.uniform(.13,.19);n=10;v=[(sg*math.sin(t*math.pi/n)**.8*w_,.03*math.sin(t*math.pi/n)*abs(sg),t/n*w_*2.3) for sg in(1,-1) for t in range(n+1)]
            me=bpy.data.meshes.new('g');me.from_pydata(v,[],[[t,t+1,n+2+t,n+1+t] for t in range(n)]);me.materials.append(gm)
            for p in me.polygons:p.use_smooth=True
            o=bpy.data.objects.new('g',me);S.collection.objects.link(o);o.location=pts[i];o.rotation_euler=(random.uniform(-.5,.5),sd_*random.uniform(.7,1.5),random.uniform(-.8,.8))
pe=emp((.15,-1.75,.055),(0,0,-14));
def rod(r1,r2,d,x,m,v=6):
    bpy.ops.mesh.primitive_cone_add(vertices=v,radius1=r1,radius2=r2,depth=d);o=bpy.context.object;o.rotation_euler=(0,math.pi/2,0);o.location=(x,0,0);o.parent=pe;o.data.materials.append(m)
rod(.05,.05,1.35,0,mat('pn',{'LH':(.86,.55,.08),'SS':(.23,.40,.18),'GE':(.72,.28,.32),'ALL':(.86,.55,.08)}[K],.35));rod(.05,.014,.17,.76,mat('pw',(.78,.58,.38),.7),24);rod(.014,.002,.05,.87,mat('pl',(.03,.03,.03),.4),24)
rod(.052,.052,.12,-.73,mat('pf',(.75,.72,.65),.25,1),32);rod(.048,.046,.11,-.84,mat('pe',(.80,.38,.36),.8),32)
# 부드러운 창빛 + 잎 그림자
sun=bpy.data.lights.new('sun','SUN');sun.energy=3.1;sun.angle=math.radians(1.6);sun.color=(1,.87,.70);so=bpy.data.objects.new('sun',sun);S.collection.objects.link(so);so.rotation_euler=(math.radians(48),0,math.radians(-52))
random.seed(5);lf=mat('lf',(.1,.2,.05),.6)
sd=(so.rotation_euler.to_matrix()@Vector((0,0,1)))
R3=so.rotation_euler.to_matrix();cw=Vector((.6,1.2,1.3))+sd*9
for ax,off,ln in(('v',-4.4,9),('v',-1.5,9),('v',1.6,9),('v',4.7,9),('h',-2.4,12),('h',1.5,12)):
    o=box('mu',(.16,ln,.05) if ax=='v' else (ln,.16,.05),(0,0,0),0,lf);o.rotation_euler=so.rotation_euler;o.location=cw+R3@(Vector((off,0,0)) if ax=='v' else Vector((0,off,0)))
for sx,sy,w_,h_ in((-9.4,0,10,24),(9.7,0,10,24),(0,9.2,24,10),(0,-9.6,24,10)):
    o=box('ms',(w_,h_,.05),(0,0,0),0,lf);o.rotation_euler=so.rotation_euler;o.location=cw+R3@Vector((sx,sy,0))
for i in range(30):
    a=random.random();base=Vector((-2.8+random.gauss(0,1.1)+a*1.2,3.4,2.4+random.gauss(0,.75)+a*1.1))+sd*7
    me=bpy.data.meshes.new('l');n=10;v=[(math.sin(t*math.pi/n)*.17*s,0,t/n*.75) for s in(1,-1) for t in range(n+1)];me.from_pydata(v,[],[[t,t+1,n+2+t,n+1+t] for t in range(n)]);me.materials.append(lf)
    o=bpy.data.objects.new('l',me);S.collection.objects.link(o);o.location=base;o.rotation_euler=(random.uniform(-.6,.6),random.uniform(0,6.28),random.uniform(-.9,.3))
ar=bpy.data.lights.new('a','AREA');ar.energy=185;ar.size=6;ar.color=(.93,.96,1);ao=bpy.data.objects.new('a',ar);S.collection.objects.link(ao);ao.location=(-3.5,-5.5,5.5);ao.rotation_euler=(Vector((0,0,.8))-ao.location).to_track_quat('-Z','Y').to_euler()
S.world=bpy.data.worlds.new('w');S.world.use_nodes=True;wn=S.world.node_tree;t=wn.nodes.new('ShaderNodeTexEnvironment');import os;t.image=bpy.data.images.load('/usr/local/lib/python3.13/dist-packages/bpy/5.3/datafiles/studiolights/world/interior.exr');bg=wn.nodes['Background'];wn.links.new(t.outputs[0],bg.inputs[0]);bg.inputs[1].default_value=.45
c=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',c);S.collection.objects.link(co);S.camera=co;co.location=(.05,-10.2,2.55);co.rotation_euler=(Vector((.12,0,1.06))-co.location).to_track_quat('-Z','Y').to_euler();c.lens=59;c.dof.use_dof=True;c.dof.focus_distance=10.35;c.dof.aperture_fstop=.8
S.render.engine='CYCLES';S.cycles.samples=SM;S.cycles.use_denoising=True;S.cycles.max_bounces=6;S.render.threads_mode='FIXED';S.render.threads=2
S.render.resolution_x=W;S.render.resolution_y=int(W*.67);S.view_settings.view_transform='Standard';S.view_settings.look='None';S.view_settings.exposure=.12
S.render.image_settings.file_format='PNG';S.render.filepath=OUT;bpy.ops.render.render(write_still=True)
