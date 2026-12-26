import bpy,math,random,sys,os
from mathutils import Vector
R=random.Random(7);W='/home/claude/world/'
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;C=S.collection
IDS={};mats={}
def mat(name,col=(.5,.5,.5),rough=.6,metal=0,emit=0,ecol=None,noise=0,bump=0,scale=6,trans=0,brick=None):
    if name in mats:return mats[name]
    m=bpy.data.materials.new(name);m.use_nodes=True;nt=m.node_tree;b=next(n for n in nt.nodes if n.type=='BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value=(*col,1);b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal
    if trans:b.inputs['Transmission Weight'].default_value=trans;b.inputs['IOR'].default_value=1.1
    if emit:b.inputs['Emission Color'].default_value=(*(ecol or col),1);b.inputs['Emission Strength'].default_value=emit
    if noise or bump or brick:
        tc=nt.nodes.new('ShaderNodeNewGeometry');nz=nt.nodes.new('ShaderNodeTexNoise');nz.inputs['Scale'].default_value=scale;nz.inputs['Detail'].default_value=8;nt.links.new(tc.outputs['Position'],nz.inputs['Vector'])
        src=None
        if brick:
            mp=nt.nodes.new('ShaderNodeCombineXYZ');sp=nt.nodes.new('ShaderNodeSeparateXYZ');ad=nt.nodes.new('ShaderNodeMath');ad.operation='ADD'
            nt.links.new(tc.outputs['Position'],sp.inputs[0]);nt.links.new(sp.outputs[0],ad.inputs[0]);nt.links.new(sp.outputs[1],ad.inputs[1]);nt.links.new(ad.outputs[0],mp.inputs[0]);nt.links.new(sp.outputs[2 if brick[0]=='w' else 1],mp.inputs[1])
            if brick[0]=='f':nt.links.new(sp.outputs[0],mp.inputs[0])
            br=nt.nodes.new('ShaderNodeTexBrick');br.inputs['Scale'].default_value=1;br.inputs['Brick Width'].default_value=brick[1];br.inputs['Row Height'].default_value=brick[2];br.inputs['Mortar Size'].default_value=brick[3]
            br.inputs['Color1'].default_value=(*col,1);br.inputs['Color2'].default_value=(*[c*.72 for c in col],1);br.inputs['Mortar'].default_value=(*brick[4],1);nt.links.new(mp.outputs[0],br.inputs['Vector']);src=br
        mx=nt.nodes.new('ShaderNodeMix');mx.data_type='RGBA';mx.blend_type='MULTIPLY';mx.inputs[0].default_value=noise or .15
        rp=nt.nodes.new('ShaderNodeValToRGB');rp.color_ramp.elements[0].position=.3;rp.color_ramp.elements[1].position=.72;rp.color_ramp.elements[0].color=(.35,.33,.31,1);nt.links.new(nz.outputs[0],rp.inputs[0])
        if src:nt.links.new(src.outputs['Color'],mx.inputs[6])
        else:mx.inputs[6].default_value=(*col,1)
        nt.links.new(rp.outputs[0],mx.inputs[7]);nt.links.new(mx.outputs[2],b.inputs['Base Color'])
        if bump:
            bp=nt.nodes.new('ShaderNodeBump');bp.inputs['Strength'].default_value=bump;bp.inputs['Distance'].default_value=.01
            nt.links.new((src.outputs['Fac'] if src else nz.outputs[0]),bp.inputs['Height']);
            if src:bp.invert=True
            nt.links.new(bp.outputs[0],b.inputs['Normal'])
    mats[name]=m;return m
def img(name,emit=1.6):
    k='i_'+name
    if k in mats:return mats[k]
    m=bpy.data.materials.new(k);m.use_nodes=True;nt=m.node_tree;b=next(n for n in nt.nodes if n.type=='BSDF_PRINCIPLED')
    t=nt.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(W+f'tex/{name}.png');nt.links.new(t.outputs[0],b.inputs['Base Color']);nt.links.new(t.outputs[0],b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=emit;b.inputs['Roughness'].default_value=.35
    mats[k]=m;return m
def mesh(name,vs,fs,m,uv=None):
    me=bpy.data.meshes.new(name);me.from_pydata(vs,[],fs);me.materials.append(m)
    if uv:
        l=me.uv_layers.new()
        for i,u in enumerate(uv):l.data[i].uv=u
    o=bpy.data.objects.new(name,me);C.objects.link(o);return o
def box(x0,x1,y0,y1,z0,z1,m,bev=0,name='b'):
    x0,x1=sorted((x0,x1));y0,y1=sorted((y0,y1))
    v=[(x0,y0,z0),(x1,y0,z0),(x1,y1,z0),(x0,y1,z0),(x0,y0,z1),(x1,y0,z1),(x1,y1,z1),(x0,y1,z1)]
    o=mesh(name,v,[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],m)
    if bev:
        b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=2
    return o
def cyl(x,y,z0,z1,r,m,seg=16,r2=None):
    r2=r if r2 is None else r2;v=[];f=[]
    for i in range(seg):
        a=2*math.pi*i/seg;v+=[(x+r*math.cos(a),y+r*math.sin(a),z0),(x+r2*math.cos(a),y+r2*math.sin(a),z1)]
    for i in range(seg):
        j=(i+1)%seg;f.append((2*i,2*j,2*j+1,2*i+1))
    f+= [tuple(2*i+1 for i in range(seg))]
    o=mesh('c',v,f,m)
    for p in o.data.polygons[:-1]:p.use_smooth=True
    return o
def quad(tex,p,u,v,emit=1.6,id=None):
    emit*=.16
    p,u,v=map(Vector,(p,u,v));o=mesh('sign_'+(id or tex),[p,p+u,p+u+v,p+v],[(0,1,2,3)],img(tex,emit),[(0,0),(1,0),(1,1),(0,1)])
    if id:IDS[o.name]=id;o['sid']=id
    return o
def wire(pts,r=.012):
    c=bpy.data.curves.new('w','CURVE');c.dimensions='3D';c.bevel_depth=r;s=c.splines.new('POLY');s.points.add(len(pts)-1)
    for i,p in enumerate(pts):s.points[i].co=(*p,1)
    o=bpy.data.objects.new('w',c);C.objects.link(o);c.materials.append(mat('wire',(.02,.02,.02),.6))
def light(x,y,z,e,col,size=1.2):
    l=bpy.data.lights.new('l','AREA');l.energy=e;l.color=col;l.size=size;o=bpy.data.objects.new('l',l);o.location=(x,y,z);C.objects.link(o)
# ---- 재질
asph=mat('asph',(.36,.33,.30),.85,noise=.3,bump=.25,scale=14)
nt=asph.node_tree;b=next(n for n in nt.nodes if n.type=='BSDF_PRINCIPLED');g=nt.nodes.new('ShaderNodeNewGeometry');nz=nt.nodes.new('ShaderNodeTexNoise');nz.inputs['Scale'].default_value=.55;nz.inputs['Detail'].default_value=3;rp=nt.nodes.new('ShaderNodeValToRGB');rp.color_ramp.elements[0].position=.46;rp.color_ramp.elements[1].position=.58;rp.color_ramp.elements[0].color=(.9,)*3+(1,);rp.color_ramp.elements[1].color=(.75,)*3+(1,)
nt.links.new(g.outputs['Position'],nz.inputs['Vector']);nt.links.new(nz.outputs[0],rp.inputs[0]);nt.links.new(rp.outputs[0],b.inputs['Roughness'])
walk=mat('walk',(.66,.56,.45),.7,noise=.35,bump=.5,scale=3,brick=('f',.4,.2,.008,(.42,.35,.28)))
curb=mat('curb',(.7,.65,.58),.7,noise=.3,scale=5);white=mat('white',(.75,.75,.72),.6,noise=.45,scale=9);yel=mat('yel',(.8,.5,.05),.6,noise=.4,scale=9)
WL={'red':mat('red',(.68,.37,.26),.85,noise=.3,bump=.6,brick=('w',.22,.075,.006,(.35,.32,.29))),
 'beige':mat('beige',(.78,.65,.48),.85,noise=.3,bump=.5,brick=('w',.3,.1,.006,(.3,.27,.23))),
 'conc':mat('conc',(.66,.63,.56),.85,noise=.45,bump=.2,scale=2.2),'tile':mat('tile',(.62,.72,.58),.35,noise=.25,bump=.3,brick=('w',.2,.2,.006,(.25,.25,.24))),
 'dark':mat('dark',(.32,.21,.14),.6,noise=.3,scale=3),'cream':mat('cream',(.88,.77,.58),.8,noise=.35,bump=.15,scale=2.5)}
frame=mat('frame',(.2,.125,.08),.5,0);alu=mat('alu',(.5,.5,.52),.3,.9);glassD=mat('glassD',(.30,.40,.46),.08,.0);glass=mat('glass',(1,1,1),.0,trans=1)
winL=mat('winL',(.9,.66,.38),.5,emit=1.5,noise=0);winC=mat('winC',(.55,.68,.8),.5,emit=.7);wood=mat('wood',(.3,.17,.08),.5,noise=.4,scale=7);floorI=mat('floorI',(.45,.38,.3),.3,noise=.2);ac=mat('ac',(.62,.62,.6),.5,noise=.25,scale=8);leaf=mat('leaf',(.26,.42,.11),.6);trunk=mat('trunk',(.13,.09,.06),.9,noise=.5,bump=.6,scale=20)
good=[mat(f'g{i}',c,.45) for i,c in enumerate([(.7,.08,.06),(.85,.55,.06),(.08,.3,.6),(.1,.45,.18),(.8,.76,.68),(.5,.15,.4),(.9,.35,.1),(.15,.15,.17)])]
bark=[mat('bk%d'%i,c,.7) for i,c in enumerate([(.62,.36,.14),(.45,.22,.08),(.75,.5,.24)])]
flw=[mat('f%d'%i,c,.6) for i,c in enumerate([(.85,.2,.35),(.95,.75,.2),(.9,.85,.85),(.55,.25,.7)])]
lampM=mat('lamp',(1,.8,.55),.5,emit=4);ceilW=mat('ceilW',(1,.93,.82),.5,emit=5)
def curtain(m,s1,s0):
    nt=m.node_tree;b=next(n for n in nt.nodes if n.type=='BSDF_PRINCIPLED');g=nt.nodes.new('ShaderNodeNewGeometry');sp=nt.nodes.new('ShaderNodeSeparateXYZ');nt.links.new(g.outputs['Position'],sp.inputs[0])
    wv=nt.nodes.new('ShaderNodeTexWave');wv.bands_direction='DIAGONAL';mp=nt.nodes.new('ShaderNodeCombineXYZ');nt.links.new(sp.outputs[0],mp.inputs[0]);nt.links.new(sp.outputs[1],mp.inputs[1]);wv.inputs['Scale'].default_value=2.6;wv.inputs['Distortion'].default_value=1.5;nt.links.new(mp.outputs[0],wv.inputs['Vector'])
    nz=nt.nodes.new('ShaderNodeTexNoise');nz.inputs['Scale'].default_value=.45;nt.links.new(g.outputs['Position'],nz.inputs['Vector'])
    a=nt.nodes.new('ShaderNodeMapRange');a.inputs[1].default_value=.35;a.inputs[2].default_value=.65;a.inputs[3].default_value=s0;a.inputs[4].default_value=s1;nt.links.new(nz.outputs[0],a.inputs[0])
    k=nt.nodes.new('ShaderNodeMapRange');k.inputs[3].default_value=.45;k.inputs[4].default_value=1;nt.links.new(wv.outputs[1],k.inputs[0]);ml=nt.nodes.new('ShaderNodeMath');ml.operation='MULTIPLY';nt.links.new(a.outputs[0],ml.inputs[0]);nt.links.new(k.outputs[0],ml.inputs[1]);nt.links.new(ml.outputs[0],b.inputs['Emission Strength'])
curtain(winL,.35,.1);curtain(winC,.12,.04)
# ---- 바닥
box(-3.3,3.3,-45,70,-.2,0,asph)
for s in(-1,1):
    box(s*3.3,s*3.5,-45,70,-.2,.14,curb,.02);box(s*3.5,s*14,-45,70,-.2,.13,walk)
    box(s*3.05,s*3.15,-45,70,0,.006,yel)
    box(s*3.95,s*4.25,-45,70,.13,.138,mat('tac',(.72,.5,.07),.7,noise=.4,bump=.5,scale=8,brick=('f',.3,.3,.01,(.4,.28,.04))))
for i in range(7):box(-2.9+i*.86,-2.4+i*.86,8.2,11.2,0,.007,white)
# ---- 건물
FX=5.6
def shopbox(s,y0,y1,kind,H=3.1):
    X=s*FX;B=s*(FX+4)
    box(X,B,y0,y1,.12,.14,floorI);box(B,B+s*.1,y0,y1,.1,H,mat('inw_'+kind,{'cvs':(.8,.82,.8),'cafe':(.2,.13,.09),'book':(.35,.24,.15)}.get(kind,(.72,.62,.5)),.8))
    box(X,B,y0,y1,H,H+.05,mat('inceil',(.7,.66,.6),.8))
    warm=(1,.95,.88) if kind in('cvs','pharm','stat') else (1,.76,.48)
    n=max(2,int((y1-y0)/2.4))
    for i in range(n):
        y=y0+(i+.5)*(y1-y0)/n;box(s*(FX+1.3),s*(FX+2.7),y-.12,y+.12,H-.06,H-.02,mat('cl_'+kind,warm,.5,emit=9))
    light(s*(FX+1.9),(y0+y1)/2,H-.15,(120 if kind=='cvs' else 70)*(y1-y0)/8,warm,2.5)
    if kind in('cvs','book','pharm','stat','bread'):
        rows=[FX+3.5]+([FX+1.7] if kind in('cvs','book') else [])
        for x in rows:
            for lv in range(5 if x>FX+3 else 3):
                z=.35+lv*.48;box(s*x,s*(x+.42),y0+.5,y1-.5,z,z+.03,wood if kind in('book','bread') else ac)
                y=y0+.55
                while y<y1-.75:
                    if kind=='book':w=R.uniform(.03,.06);h=R.uniform(.26,.38);d=.26;m=R.choice(good)
                    elif kind=='bread':w=R.uniform(.16,.26);h=R.uniform(.09,.16);d=.24;m=R.choice(bark)
                    else:w=R.uniform(.1,.2);h=R.uniform(.16,.34);d=.24;m=R.choice(good)
                    box(s*(x+.03),s*(x+.03+d),y,y+w,z+.03,z+.03+h,m,.01 if kind!='book' else 0);y+=w+(.004 if kind=='book' else .03)
    if kind in('cafe','snack','sing','laundry','movie','flower'):
        box(s*(FX+2.6),s*(FX+3.2),y0+.8,y1-1.2,.14,1.15,wood if kind!='snack' else mat('steel',(.6,.6,.62),.25,.9),.02)
        for i in range(3):
            y=y0+1.2+i*(y1-y0-2.4)/2;wire([(s*(FX+1.1),y,H),(s*(FX+1.1),y,2.25)],.008)
            bpy.ops.mesh.primitive_uv_sphere_add(radius=.1,location=(s*(FX+1.1),y,2.17));bpy.context.object.data.materials.append(lampM)
            cyl(s*(FX+.95),y,.14,.86,.03,frame);cyl(s*(FX+.95),y,.84,.88,.36,wood,28)
            for q in(-.55,.55):
                cyl(s*(FX+.95),y+q,.14,.58,.025,frame);cyl(s*(FX+.95),y+q,.56,.61,.17,wood,20)
        for i in range(8):box(s*(FX+2.75),s*(FX+2.95),y0+1.1+i*.33,y0+1.28+i*.33,1.15,1.15+R.uniform(.12,.34),R.choice(good+bark),.02)
def bld(s,y0,y1,fl,wall,kind,sg,vs=(),H=3.3,F=3.0,lit=.35):
    X=s*FX;top=H+fl*F;w=WL[wall];Dp=s*(FX+9)
    box(X,Dp,y0,y1,H,top,w);box(X+s*4.2,Dp,y0,y1,0,H,w);box(X-s*.12,X+s*.3,y0,y1,top,top+.7,WL['conc'],.02)
    for y in(y0,y1):box(X,X+s*4.3,y-(.0 if y==y0 else .35),y+(.35 if y==y0 else 0),0,H,w)
    shopbox(s,y0+.35,y1-.35,kind)
    # 유리문
    g0,g1=y0+.35,y1-.35;box(X+s*.1,X+s*.12,g0,g1,.14,2.75,glass);n=max(3,round((g1-g0)/1.6))
    for i in range(n+1):
        y=g0+i*(g1-g0)/n;box(X+s*.06,X+s*.16,y-.03,y+.03,.13,2.75,frame)
    for z in(.13,2.2,2.72):box(X+s*.06,X+s*.16,g0,g1,z,z+(.28 if z==.13 else .06),frame)
    box(X-s*.02,X+s*.2,y0+.1,y1-.1,2.75,H+.05,WL['dark'])
    # 가로 간판
    L=min(y1-y0-.8,7.2);yc=(y0+y1)/2;h=L*.15
    box(X-s*.02,X-s*.22,yc-L/2-.04,yc+L/2+.04,2.86,2.94+h,frame,.02)
    a,b_=(yc-L/2,yc+L/2) if s>0 else (yc+L/2,yc-L/2)
    a,b_=(b_,a) if s>0 else (b_,a)
    quad(sg,(X-s*.225,a,2.9),(0,b_-a,0),(0,0,h),1.5,sg);
    for i in range(3):
        y=yc+(i-1)*L*.33;box(X-s*.22,X-s*.6,y-.015,y+.015,3.05+h,3.08+h,frame);box(X-s*.52,X-s*.66,y-.09,y+.09,3.0+h,3.05+h,mat('spot',(1,.85,.65),.5,emit=10))
    if kind in('cafe','snack','bread','flower','book','stat'):
        cA={'cafe':(.86,.5,.36),'snack':(.85,.36,.27),'bread':(.9,.66,.25),'flower':(.85,.45,.52),'book':(.3,.47,.6),'stat':(.35,.55,.36)}[kind];n=int((y1-y0-.5)/.38);sp=(y1-y0-.5)/n
        for i in range(n):
            a0=y0+.25+i*sp;m=mat('aw_'+kind,cA,.8) if i%2 else mat('awW',(.93,.88,.78),.8);xo=X-s*1.15
            f=[(0,1,2,3)] if s>0 else [(3,2,1,0)];mesh('aw',[(X-s*.03,a0,2.82),(X-s*.03,a0+sp,2.82),(xo,a0+sp,2.32),(xo,a0,2.32)],f,m);mesh('aw',[(xo,a0,2.32),(xo,a0+sp,2.32),(xo,a0+sp,2.14),(xo,a0+sp/2,2.09),(xo,a0,2.14)],[(0,1,2,3,4)],m)
    # 창
    nw=max(2,int((y1-y0)/2.3))
    for f in range(fl):
        zb=H+f*F+1.0+(.25 if f==0 else 0)
        for i in range(nw):
            y=y0+(i+.5)*(y1-y0)/nw;r=R.random();m=winL if r<lit*.7 else winC if r<lit else glassD
            box(X-s*.03,X+s*.05,y-.72,y+.72,zb-.05,zb+1.5,frame);box(X-s*.035,X-s*.045,y-.66,y-.03,zb,zb+1.45,m);box(X-s*.035,X-s*.045,y+.03,y+.66,zb,zb+1.45,m)
            box(X,X-s*.12,y-.8,y+.8,zb-.12,zb-.05,WL['conc'],.01)
            if f>0 and R.random()<.3:
                box(X-s*.05,X-s*.42,y-.42,y+.42,zb-.95,zb-.35,ac,.03);cyl(0,0,0,.01,.01,ac);o=cyl(0,0,-.01,.01,.23,frame,24);o.rotation_euler=(0,math.pi/2,0);o.location=(X-s*.43,y-.08,zb-.65)
    px=y0+.18 if R.random()<.5 else y1-.18;cyl(X-s*.08,px,.14,top,.05,alu)
    # 세로 간판
    for i,(v,z,side) in enumerate(vs):
        y=y0+.55 if side==0 else y1-.55;hh=1.9 if v not in('v8','v9','v10','v11') else 1.25;ww=.62;x0=X-s*.25;x1=X-s*(.25+ww)
        box(x0,x1,y-.1,y+.1,z,z+hh,frame,.015);box(X,x0,y-.03,y+.03,z+.3,z+.35,frame);box(X,x0,y-.03,y+.03,z+hh-.35,z+hh-.3,frame)
        lo,hi=min(x0,x1),max(x0,x1)
        quad(v,(lo+.03,y-.105,z+.03),(ww-.06,0,0),(0,0,hh-.06),1.5,v);quad(v,(hi-.03,y+.105,z+.03),(-(ww-.06),0,0),(0,0,hh-.06),1.5,v)
bld(1,-30,-20,3,'red','flower','flower',[('v5',4.6,1)]);bld(1,-20,-11,4,'conc','book','book',[('v10',3.9,1),('v6',6.8,1)])
bld(1,-11,-2.4,5,'cream','cvs','cvs',[('v1',7.4,1),('v3',4.7,1)]);bld(1,-2.4,5.2,3,'red','cafe','cafe',[('v8',4.1,0),('v7',6.4,0)]);
bld(1,5.2,14,4,'tile','pharm','pharm',[('v11',4.1,0),('v2',6.7,0)]);bld(1,14,26,5,'beige','sing','sing',[('v12',4.5,0),('v4',8,0)]);bld(1,26,38,6,'conc','movie','movie',[('v5',6,0)])
bld(-1,-30,-20,4,'tile','laundry','laundry',[('v4',5,1)]);bld(-1,-20,-10.5,3,'beige','bread','bread',[('v8',4.2,1)]);bld(-1,-10.5,-3,5,'red','stat','stat',[('v2',7,1),('v3',4.5,1)])
bld(-1,-3,5.4,4,'cream','snack','snack',[('v9',4.1,0),('v5',6.6,0)]);bld(-1,16,27,5,'red','movie','stat',[('v7',5,0),('v1',8,0)]);bld(-1,27,38,4,'tile','sing','flower',[('v6',5,0)])
# 광장 뒤 건물
box(-14,-22,5.4,16,0,15,WL['conc'])
for f in range(5):
    for i in range(4):box(-13.98,-13.95,6.3+i*2.5,8+i*2.5,1.4+f*2.9,3.1+f*2.9,R.choice([winL,glassD,glassD,winC]))
# 길 끝
for i,(x0,x1,h) in enumerate([(-16,-8,16),(-8,-1,24),(-1,7,19),(7,16,27)]):
    box(x0,x1,52,60,0,h,R.choice([WL['conc'],WL['beige'],WL['tile']]))
    for f in range(int(h/3)):
        for k in range(int((x1-x0)/1.9)):box(x0+.5+k*1.9,x0+1.7+k*1.9,51.95,51.99,1.2+f*3,2.8+f*3,R.choice([winL,winC,glassD,glassD]))
for i in range(6):box(-15+i*5.2,-11+i*5.2,-52,-44,0,R.uniform(10,20),WL['conc'])
for i in range(6):
    for f in range(5):
        for k in range(2):box(-14.4+i*5.2+k*1.8,-13.2+i*5.2+k*1.8,-43.99,-43.95,1.3+f*3,2.9+f*3,R.choice([winL,winC,glassD,glassD]))
# ---- 지하철 입구 (왼쪽 광장)
gx0,gx1=-9.4,-6.2
box(gx0-.15,gx0,8,13,.13,1.1,alu);box(gx1,gx1+.15,8,13,.13,1.1,alu)
box(gx0,gx1,8.35,13,-3,-2.9,WL['conc']);box(gx0,gx1,8,13,.135,.139,mat('hole',(.01,.01,.012),.9))
for i in range(9):box(gx0,gx1,7.9+i*.3,8.2+i*.3,.13-.0,.145-i*.0008,mat('st',(.3,.3,.3),.7,noise=.3))
for x in(gx0-.07,gx1+.07):
    for y in(8.05,12.95):box(x-.06,x+.06,y-.06,y+.06,.13,3.1,alu)
    box(x-.015,x+.015,8.1,12.9,1.15,2.9,mat('gl2',(.6,.75,.8),.05,trans=.9))
box(gx0-.5,gx1+.5,7.5,13.3,3.1,3.28,alu,.04);box(gx0,gx1,12.9,13,.13,3.1,mat('back',(.75,.75,.72),.4,brick=('w',.3,.15,.005,(.4,.4,.4)),noise=.2))
box(gx0+.2,gx1-.2,9.5,12.5,3.05,3.09,ceilW);light((gx0+gx1)/2,10.5,2.95,90,(1,.95,.88),2)
box(gx0-.35,gx1+.35,7.42,7.5,3.02,3.82,frame,.02);quad('subway',(gx0-.3,7.41,3.06),(gx1-gx0+.6,0,0),(0,0,.72),1.7,'subway')
box(-5.75,-5.15,7.4,7.52,.13,3.6,frame);quad('subv',(-5.75,7.39,2.4),(.6,0,0),(0,0,1.05),1.6,'subv');quad('subv',(-5.15,7.53,2.4),(-.6,0,0),(0,0,1.05),1.6,'subv')
# ---- 입간판·포스터·메뉴
def aboard(x,y,ang,tex,w=.62,h=1.0,emit=.55,id=None):
    c,sn=math.cos(ang),math.sin(ang);u=Vector((c*w,sn*w,0));nv=Vector((sn,-c,0))
    p=Vector((x,y,.14))-u/2;v=Vector((0,0,h))-nv*.18
    o=mesh('ab',[p+nv*-.02,p+u+nv*-.02,p+u+v+nv*-.02,p+v+nv*-.02],[(0,1,2,3)],wood);sm=o.modifiers.new('s','SOLIDIFY');sm.thickness=.035
    q=Vector((.03*c,.03*sn,0));quad(tex,p+q+v*.04,u-2*q,v*.93,emit,id or tex)
aboard(4.75,.4,math.radians(-62),'board',.74,1.16);light(4.2,.2,2.7,14,(1,.85,.65),.4)
aboard(-4.8,-13,math.radians(75),'p1');aboard(4.8,-6.4,math.radians(-75),'p2');aboard(4.8,-14.5,math.radians(-75),'p3')
quad('menu',(-5.36,3.6,1.0),(0,-2.2,0),(0,0,1.1),1.0,'menu') if 0 else quad('menu',(-5.34,1.6,1.15),(0,2.3,0),(0,0,1.15),1.1,'menu')
# ---- 화분·꽃·벤치·의자
def pot(x,y,k=1,fl=True):
    cyl(x,y,.13,.13+.34*k,.15*k,mat('pot',(.4,.19,.11),.8,noise=.3),20,.2*k)
    for i in range(26):
        a=R.uniform(0,6.28);r=R.uniform(0,.2)*k;z=.47*k+R.uniform(.05,.42)*k;q=Vector((R.uniform(-1,1),R.uniform(-1,1),R.uniform(.2,1))).normalized();t=q.orthogonal().normalized()*.07*k;b=q.cross(t);p=Vector((x+r*math.cos(a),y+r*math.sin(a),z))
        mesh('lf',[p-t-b*.5,p+t-b*.5,p+t*.6+b,p-t*.6+b],[(0,1,2,3)],R.choice(flw) if fl and i%3==0 else leaf)
for x,y in[(5.25,-1.6),(5.2,4.6),(-5.2,-2.2),(-5.15,4.9),(-5.2,-11.4),(5.2,-10.4),(4.9,6)]:pot(x,y,R.uniform(.8,1.25))
for y in(2.6,3.9):
    cyl(4.75,y,.13,.84,.03,frame);cyl(4.75,y,.83,.86,.33,wood,28);cyl(4.72,y+.05,.86,.97,.035,mat('cup',(.85,.83,.8),.3),18,.045)
    for q in(-.5,.5):cyl(4.8,y+q,.13,.56,.02,frame);cyl(4.8,y+q,.55,.6,.18,wood,20);box(4.95,4.98,y+q-.16,y+q+.16,.6,.95,wood,.01)
box(-12,-10.6,7,9.4,.45,.53,wood,.02);
for y in(7.3,9.1):box(-11.9,-10.7,y-.05,y+.05,.13,.45,frame)
# ---- 나무
def tree(x,y,h=4.6,n=2600,rad=1.7,**k):
    cyl(x,y,.1,h*.62,.13,trunk,14,.07);vs=[];fs=[]
    for i in range(7):
        a=R.uniform(0,6.28);wire([(x,y,h*.5),(x+math.cos(a)*.7,y+math.sin(a)*.7,h*.72),(x+math.cos(a)*1.2,y+math.sin(a)*1.2,h*.85)],.03)
    cl=[(R.gauss(0,.5)*rad,R.gauss(0,.5)*rad,R.gauss(0,.33)*rad) for _ in range(26)]
    for i in range(n):
        c=R.choice(cl);p=Vector((x+c[0]+R.gauss(0,.24),y+c[1]+R.gauss(0,.24),h*.9+c[2]+R.gauss(0,.2)))
        q=Vector((R.gauss(0,1),R.gauss(0,1),R.gauss(0,1))).normalized();t=q.orthogonal().normalized()*R.uniform(.05,.085);b=q.cross(t);k=len(vs);vs+=[p-t-b,p+t-b,p+t*.5+b,p-t*.5+b];fs.append((k,k+1,k+2,k+3))
    mesh('tree',vs,fs,leaf)
    box(x-.5,x+.5,y-.5,y+.5,.12,.15,mat('soil',(.06,.045,.03),.95,noise=.5,scale=15))
tree(-11.6,12.6,5.6,4200,2.1);tree(-4.4,14.6);tree(4.3,19);tree(-4.4,-15.5,4.4);tree(4.3,-18,4.6);tree(-4.4,24);tree(4.3,31)
# ---- 전봇대와 전선 · 가로등
poles=[(3.85,-24),(3.85,-9.4),(3.85,13),(3.85,28),(-3.85,-19),(-3.85,6.1),(-3.85,30)]
for x,y in poles:
    cyl(x,y,.1,8.6,.15,WL['conc'],18,.1);box(x-.7,x+.7,y-.05,y+.05,7.7,7.8,frame);box(x-.6,x+.6,y-.05,y+.05,7.0,7.09,frame);cyl(x+.24,y,6.1,6.85,.2,ac,18)
    s=1 if x>0 else -1;box(x,x-s*1.25,y-.03,y+.03,5.35,5.41,frame);box(x-s*.85,x-s*1.35,y-.1,y+.1,5.28,5.35,lampM);l=bpy.data.lights.new('sl','SPOT');l.energy=0.01;l.color=(1,.78,.5);l.spot_size=2.3;l.spot_blend=.8;l.shadow_soft_size=.15;o=bpy.data.objects.new('sl',l);o.location=(x-s*1.1,y,5.2);C.objects.link(o)
def sag(a,b,d):
    return [(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t-d*4*t*(1-t)) for t in[i/14 for i in range(15)]]
for L_ in([p for p in poles if p[0]>0],[p for p in poles if p[0]<0]):
    for p,q in zip(L_,L_[1:]):
        for dx in(-.6,-.2,.25,.62):wire(sag((p[0]+dx,p[1],7.8),(q[0]+dx,q[1],7.8),R.uniform(.35,.6)))
        for dx in(-.5,.1,.5):wire(sag((p[0]+dx,p[1],7.05),(q[0]+dx,q[1],7.05),R.uniform(.45,.8)),.02)
for a,b in[((3.85,-9.4,7.1),(-3.85,6.1,7.1)),((3.85,13,7.1),(-3.85,6.1,7.0)),((-3.85,6.1,7),(-5.6,1,6.5)),((3.85,-9.4,7),(5.6,1,7.2)),((3.85,13,7),(5.6,6,7.4))]:wire(sag(a,b,.45),.016)
# ---- 하늘 (봄날 낮)
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;nt=w.node_tree;bg=next(n for n in nt.nodes if n.type=='BACKGROUND');tc=nt.nodes.new('ShaderNodeTexCoord');sp=nt.nodes.new('ShaderNodeSeparateXYZ');rp=nt.nodes.new('ShaderNodeValToRGB')
nt.links.new(tc.outputs['Generated'],sp.inputs[0]);nt.links.new(sp.outputs[2],rp.inputs[0]);e=rp.color_ramp.elements;e[0].position=0;e[0].color=(1,.9,.74,1);e[1].position=.7;e[1].color=(.36,.62,.88,1);x=e.new(.22);x.color=(.78,.86,.9,1)
nz=nt.nodes.new('ShaderNodeTexNoise');nz.inputs['Scale'].default_value=2.4;nz.inputs['Detail'].default_value=7;mp=nt.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(1,1,3.2);nt.links.new(tc.outputs['Generated'],mp.inputs[0]);nt.links.new(mp.outputs[0],nz.inputs['Vector'])
cr=nt.nodes.new('ShaderNodeValToRGB');cr.color_ramp.elements[0].position=.5;cr.color_ramp.elements[1].position=.68;nt.links.new(nz.outputs[0],cr.inputs[0]);mx=nt.nodes.new('ShaderNodeMix');mx.data_type='RGBA';nt.links.new(cr.outputs[0],mx.inputs[0]);nt.links.new(rp.outputs[0],mx.inputs[6]);mx.inputs[7].default_value=(1,.97,.92,1);nt.links.new(mx.outputs[2],bg.inputs[0]);bg.inputs[1].default_value=1.0
sn=bpy.data.lights.new('sun','SUN');sn.energy=4.8;sn.color=(1,.86,.66);sn.angle=.03;so=bpy.data.objects.new('sun',sn);so.rotation_euler=(math.radians(44),0,math.radians(28));C.objects.link(so)
# ---- 렌더
S.render.engine='CYCLES';cy=S.cycles;cy.use_denoising=True;cy.denoiser='OPENIMAGEDENOISE';cy.max_bounces=6;cy.transmission_bounces=6;cy.diffuse_bounces=3;cy.glossy_bounces=3;cy.sample_clamp_indirect=4;cy.caustics_reflective=False;cy.caustics_refractive=False;cy.use_adaptive_sampling=True;cy.adaptive_threshold=.03
S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Base Contrast';S.view_settings.exposure=.45
S.render.image_settings.file_format='PNG'
def cam(loc,look=None,lens=24,pano=False,ortho=None):
    c=bpy.data.cameras.new('c');o=bpy.data.objects.new('c',c);C.objects.link(o);o.location=loc;S.camera=o;c.lens=lens;c.clip_end=300
    if pano:
        c.type='PANO'
        try:c.panorama_type='EQUIRECTANGULAR'
        except Exception:c.cycles.panorama_type='EQUIRECTANGULAR'
        o.rotation_euler=(math.pi/2,0,0)
    else:o.rotation_euler=(Vector(look)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
    if ortho:c.type='ORTHO';c.ortho_scale=ortho
    return o
def render(out,w,h,spp):
    S.render.resolution_x=w;S.render.resolution_y=h;cy.samples=spp;S.render.filepath=W+'out/'+out;bpy.ops.render.render(write_still=True)
