import http.server,threading,functools,sys,json
from playwright.sync_api import sync_playwright
import os
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','app')
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',8124),functools.partial(Q,directory=ROOT));threading.Thread(target=s.serve_forever,daemon=True).start()
U='http://127.0.0.1:8124/';A=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
def ck(n,c):
    print(('ĐẠT  ' if c else 'LỖI  ')+n); ck.bad+=0 if c else 1
ck.bad=0
with sync_playwright() as p:
    b=p.chromium.launch(args=A)
    def mk(name,**k):
        c=b.new_context(**k);g=c.new_page();g.errs=[]
        g.on('pageerror',lambda e:(g.errs.append(str(e)),print(name,'ERR',str(e)[:300])));g.on('console',lambda m:print(name,'LOG',m.text[:200]) if m.type=='error' and 'fonts' not in m.text and 'ERR_' not in m.text and '404' not in m.text else 0)
        g.route('**/fonts.g*/**',lambda r:r.abort());g.goto(U);g.wait_for_function('window.ND&&ND.ready');g.wait_for_timeout(700);return c,g
    D=lambda g:g.evaluate('ND.d')
    def shot(g,n): g.wait_for_timeout(700);g.screenshot(path=f'/tmp/u_{n}.png')
    c,g=mk('desk',viewport={'width':1360,'height':800});shot(g,'d1')
    g.fill('#mota','Nhà phố 6x18m, 3 tầng, 4 phòng ngủ, có gara và phòng thờ, mái Thái, tường màu kem, hướng Đông Nam');g.click('[data-a=dung]');g.wait_for_timeout(500)
    d=D(g);ck('mô tả -> nhà',d['b']['w']==6 and len(d['fs'])==3 and d['o']['roof']=='thai' and d['mat']['wall']=='T02' and d['b']['gara']==1);shot(g,'d2')
    for t,f in [('thêm 1 tầng',lambda d:len(d['fs'])==4),('đổi tường sang xanh rêu',lambda d:d['mat']['wall']=='T07'),('mái bằng',lambda d:d['o']['roof']=='bang'),('lan can kính',lambda d:d['o']['rail']=='kinh')]:
        g.fill('#cmdi',t);g.keyboard.press('Enter');g.wait_for_timeout(300);ck('lệnh: '+t,f(D(g)))
    g.click('#undo');ck('hoàn tác',D(g)['o']['rail']!='kinh');g.click('#redo');ck('làm lại',D(g)['o']['rail']=='kinh')
    for t in ['kieu','vl','phong','kt','dt','gy']: g.click(f'[data-a=tab][data-v={t}]');shot(g,'t_'+t)
    g.click('[data-a=tab][data-v=vl]');g.select_option('#slot','fl');g.click('[data-a=mat][data-v=G09]');ck('mã gạch',D(g)['mat']['fl']=='G09')
    g.click('text=Nhập mã gạch, sơn, đá');g.fill('#ct-n','Gạch thử');g.fill('#ct-code','ABC-6012');
    from PIL import Image;Image.effect_noise((300,300),60).convert('RGB').save('/tmp/tile.jpg');g.set_input_files('#ct-img','/tmp/tile.jpg');g.click('[data-a=ctadd]');g.wait_for_timeout(600);d=D(g);ck('gạch riêng có ảnh',d['ct'] and d['ct'][0]['code']=='ABC-6012' and d['ct'][0].get('img','').startswith('data:image') and d['mat']['fl']==d['ct'][0]['id'])
    # mặt bằng: kéo tường
    g.click('[data-a=view][data-v=mb]');g.wait_for_timeout(300);shot(g,'plan')
    r=d['fs'][0]['r'][-2];rid=r['id'];bx=g.locator(f'[data-r="{rid}"]').bounding_box();g.mouse.click(bx['x']+bx['width']/2,bx['y']+bx['height']/2);g.wait_for_timeout(200)
    h=g.locator('[data-h=n] circle').first.bounding_box();x,y=h['x']+h['width']/2,h['y']+h['height']/2;g.mouse.move(x,y);g.mouse.down();g.mouse.move(x,y-30,steps=5);g.mouse.up();g.wait_for_timeout(400)
    d2=D(g);r2=[q for q in d2['fs'][0]['r'] if q['id']==rid][0];ck(f"kéo tường {r['t']} {r['d']}->{r2['d']}",r2['d']>r['d']);ck('kéo tường không để hở',g.evaluate('checks(ND.d,stats(ND.d)).every(c=>!/chưa thuộc/.test(c.t))'));shot(g,'plan2')
    old=[q for q in d2['fs'][0]['r'] if q['id']==rid][0];bx=g.locator(f'[data-r="{rid}"]').bounding_box();g.mouse.move(bx['x']+bx['width']*.3,bx['y']+bx['height']*.35);g.mouse.down();g.mouse.move(bx['x']+bx['width']*.3+60,bx['y']+bx['height']*.35,steps=5);g.mouse.up();g.wait_for_timeout(300)
    ck('dời phòng',[q for q in D(g)['fs'][0]['r'] if q['id']==rid][0]['x']!=old['x']);g.click('#undo')
    g.click('[data-a=fmode][data-v="1"]');g.wait_for_timeout(200);f=g.locator('[data-f]').first;bx=f.bounding_box();fid=f.get_attribute('data-f').split(':')[0];g.mouse.move(bx['x']+bx['width']/2,bx['y']+bx['height']/2);g.mouse.down();g.mouse.move(bx['x']+bx['width']/2+15,bx['y']+bx['height']/2-25,steps=4);g.mouse.up();g.wait_for_timeout(300)
    ck('kéo nội thất',any(q['id']==fid and 'f' in q for F in D(g)['fs'] for q in F['r']));g.click('[data-a=frot]');shot(g,'plan3')
    for v in ['tang','trong','ngoai']: g.click(f'[data-a=view][data-v={v}]');shot(g,'v_'+v)
    g.click('[data-a=night]');shot(g,'v_night');g.click('[data-a=night]')
    with g.expect_download() as dl: g.click('[data-a=shot]')
    ck('lưu ảnh',dl.value.suggested_filename.endswith('.png'));dl.value.save_as('/tmp/u_img.png')
    g.click('[data-a=tab][data-v=gy]');g.fill('#who','Dũng');g.keyboard.press('Tab')
    with g.expect_download() as dl: g.click('[data-a=glb]')
    dl.value.save_as('/tmp/m.glb');ck('GLB',open('/tmp/m.glb','rb').read(4)==b'glTF')
    g.click('[data-a=tab][data-v=dt]')
    with g.expect_download() as dl: g.click('[data-a=csv]')
    ck('CSV',True)
    g.click('#share');g.wait_for_selector('#lnk');ln=g.input_value('#lnk');code=ln.split('#')[1];print('độ dài link',len(ln));shot(g,'share')
    # in PDF
    g.evaluate("()=>{window.print=()=>{window.printed=1}}");g.click('#dlg [data-a=close]');g.click('[data-a=tab][data-v=gy]');g.click('[data-a=pdf]');g.wait_for_function('window.printed');g.pdf(path='/tmp/hs.pdf',prefer_css_page_size=True,print_background=True)
    # người nhận trên điện thoại, không đăng nhập, dữ liệu trống
    for nm in ['Pixel 7','iPhone 14']:
        dv=dict(p.devices[nm]);dv.pop('default_browser_type',None);c2=b.new_context(**dv);q=c2.new_page();q.on('pageerror',lambda e:(print(nm,'ERR',str(e)[:300]),setattr(ck,'bad',ck.bad+1)));q.route('**/fonts.g*/**',lambda r:r.abort());q.goto(U+'#'+code);q.wait_for_function('window.ND&&ND.ready');q.wait_for_timeout(900);k=nm[:3]
        ck(nm+' nhận đúng bản',D(q)['id']==D(g)['id'] and D(q)['mat']==D(g)['mat']);shot(q,k+'1')
        ck(nm+' không tràn ngang',q.evaluate('document.documentElement.scrollWidth<=innerWidth'))
        q.tap('[data-a=tab][data-v=kieu]');q.tap('[data-a=style][data-v=dongduong]');q.wait_for_timeout(400);shot(q,k+'2')
        q.tap('[data-a=view][data-v=mb]');q.wait_for_timeout(300);e=q.locator('[data-r]').first;e.tap(force=True);shot(q,k+'3')
        q.tap('[data-a=tab][data-v=gy]');q.fill('#who','Lan');q.fill('#gyt','Bếp rộng hơn');q.tap('[data-a=gyadd]');q.tap('#share');q.wait_for_selector('#lnk');back=q.input_value('#lnk').split('#')[1];shot(q,k+'4');c2.close()
    g.evaluate("h=>{location.hash=h}",back);g.wait_for_selector('[data-a=intake]');shot(g,'recv');t=g.inner_text('#dlg');ck('liệt kê chỗ đổi','Lan' in t and 'Đông Dương' in t and 'góp ý' in t);g.click('[data-a=intake]');g.wait_for_timeout(400);ck('dùng bản mới',D(g)['style']=='dongduong' and D(g)['notes'][-1]['x']=='Bếp rộng hơn');g.click('#undo');ck('quay lại bản cũ',D(g)['style']!='dongduong')
    g.reload();g.wait_for_function('window.ND&&ND.ready');ck('lưu lại sau khi tải trang',D(g)['style']!='dongduong' and D(g)['ct'][0].get('img') is not None)
    # luồng Claude free
    g.click('[data-a=tab][data-v=ytuong]');g.set_input_files('#ph-ve','/tmp/tile.jpg');g.wait_for_selector('[data-a=ai][data-v=ve]');g.click('[data-a=ai][data-v=ve]');g.wait_for_selector('#pas');shot(g,'free')
    ans='Đây là kết quả:\n```json\n'+json.dumps({'name':'Nhà vẽ tay','b':{'w':5,'d':12,'sf':0,'sb':1,'floors':1,'beds':2},'style':'nhat','fs':[[['khach','Khách',0,0,5,4],['hall','',4,4,1,4],['ngu','Ngủ 1',0,4,4,4],['bep','Bếp',0,8,5,3]]],'ghichu':'<img src=x onerror=alert(1)> Đã đọc.'})+'\n```'
    g.fill('#pas',ans);g.click('[data-a=pasok]');g.wait_for_timeout(500);d=D(g);ck('dán trả lời Claude',d['name']=='Nhà vẽ tay' and len(d['fs'][0]['r'])==4 and g.locator('#dlg img').count()==0);shot(g,'ai');g.click('#dlg [data-a=close]')
    g.set_input_files('#ph-dat','/tmp/s0.png');g.wait_for_selector('.box [data-a=pon]');g.click('.box [data-a=pon]');shot(g,'photo')
    g.evaluate("()=>{location.hash='#d=1hong'}");g.wait_for_timeout(400);ck('link hỏng không sập',D(g)['name']=='Nhà vẽ tay');ck('không lỗi JS',not g.errs);b.close()
print('Số lỗi:',ck.bad);sys.exit(ck.bad>0)
