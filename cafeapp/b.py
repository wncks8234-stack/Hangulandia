from shoot import *
from a import land
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--disable-lcd-text'])
    pg=land(p,b,64);t=T(pg,'g');t.on=False
    t.wait("!document.querySelector('.load')",9,False);t.skip(3);t.mark('room');t.sec(.5)
    t.tap('.dock [data-a=deco]');t.mark('deco');t.sec(.8)
    for s in ('room','table','chair'):
        if pg.evaluate("s=>!!document.querySelector(`.dk-c[data-s=\"${s}\"]:not(.on)`)",s):t.tap(f'.dk-c[data-s="{s}"]');t.sec(.3)
        t.tap('.dk-i[data-eq=blossom]');t.mark('eq '+s);t.sec(.8)
    t.tap('.sheet.on .x');t.mark('decorated');t.sec(1.4)
    t.tap('.clsb');t.mark('street');t.sec(1.3);t.tap('.cst.on .oc-t','Sofía');t.mark('visit');t.sec(.6);t.wait("!document.querySelector('.vload')",6);t.mark('friend');t.sec(4);t.save()
    b.close()
