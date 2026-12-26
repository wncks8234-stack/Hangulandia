exec(open('/home/claude/world/world.py').read())
A=sys.argv[1:];k=float(A[0]);sp=int(A[1]);only=A[2:]
shots={'street':((-1.4,-6.2,1.62),(.9,14,2.75),24),'cafe':((-1.9,.2,1.6),(5.4,1.7,1.95),22),'snack':((2.3,-.6,1.6),(-5.4,1.9,1.95),21),'sub':((-2.6,2.6,1.62),(-8.0,10,2.1),24),'book':((-1.2,-13.4,1.6),(5.6,-15.6,2.0),22)}
for n,(a,b,l) in shots.items():
    if only and n not in only:continue
    cam(a,b,l);render(f'ph_{n}.png',int(1500*k),int(1125*k),sp)
