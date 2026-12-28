from shoot import *
only=sys.argv[1:]
OWN={"rug:blossom":0,"table:blossom":0,"chair:blossom":0,"door:blossom":0,"win:blossom":0,"room:blossom":0,"cloth:blossom":0}
def land(p,b,coins,days=3):return mk(p,b,812,375,2.1,dict(LS,**{'yoolmi-cafe':json.dumps({"coins":coins,"exp":1,"tables":[1,1,1],"sel":["ju1"],"days":days,"own":OWN})}),'Cafe.dc.html?dbg#dbg')
def main():
  with sync_playwright() as p:
      b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--disable-lcd-text'])
      if not only or 'p' in only:
          pg=mk(p,b,375,812,2,LS,'Cafe.dc.html?tab=1');t=T(pg,'p');t.skip(3);t.mark('tab');t.sec(2.2);t.tap('.clb-card','Entrar');t.save()
      if not only or 'l' in only:
          t0=time.time();pg=land(p,b,60);t=T(pg,'l')
          t.f(2);t.mark('loading');t.sec(1.5);t.wait("!document.querySelector('.load')",8,False);t.skip(3);t.mark('room');t.sec(1.2)
          pg.evaluate("()=>{window.__fg=['bear','cat','panda'];window.__fq=[{ans:['ㅈ','ㅜ'],opts:['ㅅ','ㅈ','ㅜ','ㅗ'],show:'주',listen:'주',at:0}]}")
          t.tap('.dock [data-a=menu]');t.mark('menu');t.sec(1.1)
          print(pg.evaluate("[...document.querySelectorAll('.sheet.on *')].filter(e=>e.innerText&&e.innerText.includes('Galleta de zanahoria')).map(e=>e.tagName+'.'+e.className+'|'+Object.keys(e.dataset)).slice(-4)"))
          t.tap('.sheet.on button','Abrir con');t.mark('open');t.wait("!!document.querySelector('.bub')",12);t.mark('bubble');t.sec(.9)
          t.tap('.bub');t.mark('quiz');t.sec(1.5);t.tap('.sheet.on .opt','ㅈ');t.sec(.7);t.tap('.sheet.on .opt','ㅜ');t.mark('ok');t.sec(8);t.mark('served');t.save();print('sec',time.time()-t0,t.n)
      b.close()

if __name__=='__main__':main()
