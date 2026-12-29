from trip import *
t0=time.time()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--disable-lcd-text']);pg=open_(p,b);t=T(pg,'t');t.on=False
    pg.evaluate("()=>{const c=document.createElement('style');c.textContent='#hl-tour,#hl-onb{display:none!important}';document.head.appendChild(c)}")
    t.skip(2.5);pg.evaluate("document.querySelector('[data-tour=trip]').click()");t.wait("document.body.innerText.includes('En el tren')",3,False);t.skip(.3)
    t.on=True;t.mark('train');t.sec(3.0);t.mark('board');t.sec(1.0)
    t.tap('button','Seúl');t.mark('pick');t.sec(.9);t.tap('button','Comprar');t.mark('buy');t.sec(3.0)
    t.tap('button','Ir a la puerta');t.mark('walk');t.sec(3.0);t.mark('gate');t.on=False;pg.evaluate("__jump(9*60000+52000)");t.skip(1.1);t.on=True;t.mark('wait');t.wait("[...document.querySelectorAll('button')].some(e=>e.innerText.includes('Subir'))",14);t.mark('ready');t.sec(.9)
    t.tap('button','Subir');t.mark('off');t.sec(3.4);t.mark('sky');t.sec(1.0)
    xy=pg.evaluate("(()=>{const e=document.querySelector('[aria-label=\"Cerrar la ventana\"]');const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()")
    t.taps.append([t.n,*xy]);t.f(4);pg.evaluate("document.querySelector('[aria-label=\"Cerrar la ventana\"]').click()");t.mark('shut');t.sec(1.1)
    t.taps.append([t.n,*xy]);t.f(4);pg.evaluate("(document.querySelector('[aria-label=\"Abrir la ventana\"]')||document.querySelector('[aria-label=\"Cerrar la ventana\"]')).click()");t.mark('open');t.sec(1.2)
    pg.evaluate("__jump(3600000-9000)");t.on=False;t.wait("document.body.innerText.includes('Llegamos a')",8,False);t.on=True;t.mark('land');t.sec(3.2);t.mark('see');t.sec(3)
    t.on=False;pg.evaluate("__jump(7*3600000)");t.wait("document.body.innerText.includes('Llegamos a Hangulandia')",8,False);t.on=True;t.mark('home');t.sec(3.3);t.mark('home2');t.sec(1)
    t.tap('button','Recibir');t.mark('bag');t.sec(4.2);t.tap('button','Al pasaporte');t.mark('postal');t.sec(2.2);t.tap('button','Ver pasaporte');t.mark('pass');t.sec(4);t.save()
    print('sec',time.time()-t0,t.n);b.close()
