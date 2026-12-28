import functools,threading,http.server,json
from playwright.sync_api import sync_playwright
R='/home/claude/dev/.build/out'
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
    def handle(s):
        try:super().handle()
        except Exception:pass
def serve():
    s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=R));threading.Thread(target=s.serve_forever,daemon=True).start();return f'http://127.0.0.1:{s.server_port}/'
LS={'yoolmi-lang':'es','yoolmi-cafe-onb':'{"st":"done"}','hl-cafe-tour1':'1','hl-cafe-tour2':'1','yoolmi-cls':'LH','yoolmi-paid':'1',
'yoolmi-cafe-rec':'{"ju1":{"l":10,"m":1,"s":12},"ck1":{"l":10,"m":1,"s":12}}',
'yoolmi-cafe':'{"coins":120,"exp":1,"tables":[1,1,1],"sel":["ju1"],"days":3}'}
