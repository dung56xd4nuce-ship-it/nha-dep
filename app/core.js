// Lõi: mô hình thiết kế, xếp phòng, tường - cửa, đọc mô tả, mã chia sẻ. Không đụng tới DOM.
const r2 = v => Math.round(v*100)/100, r1 = v => Math.round(v*10)/10, clamp = (v,a,b) => Math.min(b,Math.max(a,v));
const uid = () => Math.random().toString(36).slice(2,8);
const clone = o => JSON.parse(JSON.stringify(o));
const HEX = /^#[0-9a-f]{6}$/i;

function newBrief(){ return {w:5,d:18,wb:0,sf:2,sb:1,sl:0,sr:0,floors:3,beds:4,gara:0,shop:0,tho:1,gieng:1,tmay:0,lamviec:0,face:3}; }
function applyStyle(d,s){ const S=STYLES[s]; d.style=s; d.o={roof:S.roof,rail:S.rail,lam:S.lam,khung:S.khung,phao:S.phao,vom:S.vom,cay:S.cay,bal:1,solar:0};
  d.mat={...S.mat,fl:S.fl[0],flb:S.fl[1],flw:S.fl[2],wcw:S.fl[3],iw:'T01',yard:'G12',gate:S.mat.frame==='D05'?'D05':'D03'}; d.furn=S.f; return d; }
function newDesign(b,style){ const d={v:1,id:uid()+uid(),name:'Nhà mới',rev:1,by:'',t:0,b:{...newBrief(),...b},notes:[],ct:[],price:6000};
  applyStyle(d,style||'hiendai'); regen(d); return d; }
function regen(d){ const g=gen(d.b); d.fs=g.fs; return g.warn; }

/* ---------- tự xếp phòng ---------- */
function gen(b){
  const W=r1(b.w-b.sl-b.sr), D=r1(b.d-b.sf-b.sb), N=b.floors, warn=[], fs=[];
  const R=(t,x,y,w,d,n)=>({id:uid(),t,n:n||'',x:r2(x),y:r2(y),w:r2(w),d:r2(d)});
  let bedNo=0; const bed=(x,y,w,d)=>R('ngu',x,y,w,d,'Phòng ngủ '+(++bedNo));
  if(N===1){ fs.push({h:3.8,r:single()}); return {fs,warn}; }
  function single(){
    const out=[]; const hien=b.gara||D<11?0:1.6; let y0=0;
    if(hien){ out.push(R('hien',0,0,W,hien)); y0=hien; }
    const DD=D-y0;
    if(W<7&&DD<12.5){ const kd=r1(DD*.42), rs=DD-kd, wd=1.6, back=b.sb>=.9, gd=back?0:1; if(b.beds>1)warn.push('Đất này một tầng chỉ đủ 1 phòng ngủ.');
      out.push(R(b.shop?'shop':'khach',0,y0,W,kd,b.shop?'':'Khách + bếp')); const y=y0+kd, bd=rs-wd-gd; out.push(R('hall',W-1,y,1,back?wd:rs));
      if(back){out.push(R('wc',0,y,W-1,wd));out.push(bed(0,y+wd,W,bd));} else {out.push(bed(0,y,W-1,bd));out.push(R('gieng',0,y+bd,W-1,gd));out.push(R('wc',0,y+bd+gd,W-1,wd));} return out; }
    if(W<7){
      const cw=1.1, kd=r1(clamp(DD*.26,3.6,5.2)), bd=r1(clamp(DD*.22,3,4.5)), gd=1.4, wd=1.8;
      let y=y0; out.push(R(b.shop?'shop':'khach',0,y,W,kd)); y+=kd;
      let n=b.beds, mid; const midOf=k=>DD-kd-bd-wd-gd*Math.ceil(k/2); let fit=1; while(midOf(fit+1)/(fit+1)>=2.7)fit++; if(n>fit){warn.push(`Đất này một tầng chỉ đủ ${fit} phòng ngủ.`);n=fit;} mid=midOf(n);
      out.push(R('hall',W-cw,y,cw,DD-kd-bd));
      const each=mid/n; for(let i=0;i<n;i++){ out.push(bed(0,y,W-cw,each)); y+=each; if(i%2===0){out.push(R('gieng',0,y,W-cw,gd)); y+=gd;} } out.push(R('wc',0,y,W-cw,wd)); y+=wd;
      out.push(R('bep',0,y,W,D-y)); return out;
    }
    const lw=r1(W*.54), cw=1.3, rx=lw+cw, rw=W-rx, items=[]; let n=b.beds;
    const left=[]; if(b.gara) left.push(['gara',1.25]); left.push([b.shop?'shop':'khach',1.4]); 
    const maxR=Math.max(1,Math.floor((DD-2)/3)); let rn=Math.min(n,maxR), ln=n-rn; if(ln>1){warn.push(`Đất này một tầng chỉ đủ ${rn+1} phòng ngủ.`);ln=1;}
    if(b.tho) left.push(['tho',.7]); else if(b.lamviec) left.push(['lamviec',.7]); if(ln) left.push(['ngu',.9]); left.push(['bep',1.2]);
    const s=left.reduce((a,x)=>a+x[1],0); let y=y0; left.forEach(([t,k],i)=>{const dd=i===left.length-1?D-y:r1(DD*k/s); out.push(t==='ngu'?bed(0,y,lw,dd):R(t,0,y,lw,dd)); y+=dd;});
    out.push(R('hall',lw,y0,cw,DD));
    const wcs=rn>=3?2:1; const wd=2; const bd=(DD-wcs*wd)/rn; y=y0; for(let i=0;i<rn;i++){ out.push(bed(rx,y,rw,bd)); y+=bd; if(i===0||(i===2&&wcs>1)){ out.push(R('wc',rx,y,rw,wd)); y+=wd; } }
    return out;
  }
  let cols=W>=12.5?3:W>=7.2?2:1;
  const coreD=W<7?3.4:3.8, sw=W<4.2?1.8:W<7?2.1:2.6, wcW=cols>1?2.2:0, hw=cols>1?W-sw-wcW:(W<4.2?.9:1.1), wx=sw+hw, ww=W-wx;
  const kin=b.sb<.9&&b.sl<.9&&b.sr<.9; let gd=b.gieng||kin?(D>13?1.8:1.3):0, rem=D-coreD-gd; if(rem<6.4&&gd){ gd=0; rem=D-coreD; }
  const one=rem<5.4||(kin&&!gd), fr=one?rem:r1(rem*.52), re=one?0:r1(rem-fr), yc=fr, yg=fr+coreD, yr=yg+gd;
  const cells=()=>{const c=[],cw=W/cols; for(let i=0;i<cols;i++)c.push({z:'f',x:r2(i*cw),y:0,w:r2(cw),d:fr,i}); if(!one)for(let i=0;i<cols;i++)c.push({z:'r',x:r2(i*cw),y:yr,w:r2(cw),d:D-yr,i}); return c;};
  const need=b.beds, gB=cols>1&&!one?1:0; let kUp=0; // có phải đưa khách lên lầu
  const up=[]; for(let f=1;f<N;f++) cells().forEach(c=>up.push({...c,f}));
  if((b.gara&&cols===1&&fr<8)||b.shop){ kUp=1; }
  let cap=up.length-kUp+gB; if(cap<need&&cols===1&&W>=5.8){cols=2;up.length=0;for(let f=1;f<N;f++)cells().forEach(c=>up.push({...c,f}));cap=up.length-kUp;}
  if(cap<need) warn.push(`Khối nhà này đủ ${cap} phòng ngủ. Muốn ${need} phòng, hãy thêm tầng.`);
  let q=Math.min(need,cap), spare=cap-q; const gbed=gB&&q>0; if(gbed)q--; else if(gB) spare--;
  if(kUp) up[0].t='khach';
  const top=up.filter(c=>c.f===N-1&&!c.t);
  if(b.tho&&spare>0){top[0].t='tho';spare--;}
  if(spare>0&&N>2){const c=top.filter(c=>!c.t).pop(); if(c){c.t='santhuong';spare--;}}
  if(b.lamviec&&spare>0){const c=up.find(c=>!c.t&&c.z==='r')||up.find(c=>!c.t); if(c){c.t='lamviec';spare--;}}
  const extra=['shc','lamviec','gym','kho'];
  for(const c of up) if(!c.t){ if(q>0){c.t='ngu';q--;} else c.t=extra.shift()||'kho'; }
  for(let f=0;f<N;f++){
    const r=[]; const put=(c,t)=>{ if(t!=='ngu'){r.push(R(t,c.x,c.y,c.w,c.d));return;}
      r.push(bed(c.x,c.y,c.w,c.d)); if(c.w*c.d>=19&&c.d>=4.6&&!(kin&&c.z==='r')){ const ew=cols>1?1.8:clamp(ww,1.3,2), ed=2.3, left=cols>1&&c.i===0; r.push(R('wc',left?c.x:c.x+c.w-ew,c.z==='f'?c.y+c.d-ed:c.y,ew,ed)); } };
    if(f===0){
      const c=cells(), F=c.filter(x=>x.z==='f'), B=c.filter(x=>x.z==='r');
      if(b.shop) r.push(R('shop',0,0,W,fr));
      else if(b.gara){ if(cols>1){const gw=clamp(W/cols,3.3,W-3.5); r.push(R('gara',0,0,gw,fr)); r.push(R('khach',gw,0,W-gw,fr));} else if(fr>=8){r.push(R('gara',0,0,W,5.2));r.push(R('khach',0,5.2,W,fr-5.2));} else r.push(R('gara',0,0,W,fr)); }
      else r.push(R('khach',0,0,W,fr));
      if(B.length){ if(gB&&gbed){ const lastc=B[B.length-1]; r.push(R('bep',0,yr,lastc.x,D-yr)); put(lastc,'ngu'); } else r.push(R('bep',0,yr,W,D-yr)); }
      else if(!b.gara&&!b.shop){ const k=r.find(x=>x.t==='khach'); const kd=r1(fr*.55); k.d=kd; r.push(R('bep',0,kd,W,fr-kd)); }
    } else up.filter(c=>c.f===f).forEach(c=>put(c,c.t));
    r.push(R('thang',0,yc,sw,coreD)); r.push(R(hw>3.4&&f?'shc':'hall',sw,yc,hw,coreD));
    let wy=yc, wd=coreD; if(b.tmay){ const lw=ww>2.5?1.6:ww; r.push(R('tmay',wx,yc,lw,1.6)); wy+=1.6; wd-=1.6; if(ww>lw) r.push(R('hall',wx+lw,yc,ww-lw,1.6)); }
    r.push(R(f===N-1&&!b.tmay&&N>2&&cols===1?'giat':'wc',wx,wy,ww,wd));
    if(gd){ if(cols>1){ r.push(R(f?'shc':'hall',0,yg,W-2.8,gd)); r.push(R('gieng',W-2.8,yg,2.8,gd)); } else { r.push(R('hall',0,yg,wx,gd)); r.push(R('gieng',wx,yg,ww,gd)); } }
    // giếng trời/hành lang phải chạm phòng ngủ sau: đã có dải hành lang bên trái
    fs.push({h:f===0?3.9:3.4,r});
  }
  if(W<3) warn.push('Bề ngang xây dựng dưới 3 m, rất khó bố trí phòng.');
  if(D<7) warn.push('Chiều sâu xây dựng dưới 7 m, phòng sẽ nhỏ.');
  return {fs,warn};
}

/* ---------- phân tích một tầng: ô lưới, tường, cửa ---------- */
const rname=r=>r.n||ROOMS[r.t].n;
function analyze(d,fi){
  const F=d.fs[fi], rs=F.r, b=d.b, xs=[],ys=[]; const add=(a,v)=>{v=r2(v); if(!a.some(q=>Math.abs(q-v)<.03))a.push(v);};
  rs.forEach(r=>{add(xs,r.x);add(xs,r.x+r.w);add(ys,r.y);add(ys,r.y+r.d);}); xs.sort((a,b)=>a-b); ys.sort((a,b)=>a-b);
  const nx=xs.length-1, ny=ys.length-1, C=[]; const area=rs.map(()=>0);
  for(let j=0;j<ny;j++){C.push([]);for(let i=0;i<nx;i++){const cx=(xs[i]+xs[i+1])/2,cy=(ys[j]+ys[j+1])/2;let k=-1;for(let n=rs.length-1;n>=0;n--){const r=rs[n];if(cx>r.x&&cx<r.x+r.w&&cy>r.y&&cy<r.y+r.d){k=n;break;}}C[j].push(k);if(k>=0)area[k]+=(xs[i+1]-xs[i])*(ys[j+1]-ys[j]);}}
  const at=(x,y)=>{if(!nx||!ny||x<xs[0]||y<ys[0]||x>xs[nx]||y>ys[ny])return -1;let i=0,j=0;while(i<nx-1&&x>xs[i+1])i++;while(j<ny-1&&y>ys[j+1])j++;return C[j][i];};
  const cell=(i,j)=>i<0||j<0||i>=nx||j>=ny?-1:C[j][i];
  const segs=[]; const isOpen=r=>ROOMS[r.t].open&&!r.cl;
  const kind=(a,c)=>{const A=rs[a],B=rs[c],o=A||B; if(!A||!B){ if(o.t==='santhuong')return 'rail'; if(o.t==='hien')return 'post'; return 'wall'; }
    if(isOpen(A)&&isOpen(B))return 'none'; const g=A.t==='gieng'?B:B.t==='gieng'?A:null; if(g) return isOpen(g)&&g.t!=='thang'?'glass':g.t==='gieng'?'none':'wall'; if(A.t===B.t&&ROOMS[A.t].out)return 'none'; return 'wall';};
  const push=(o,c,s,e,a,bb)=>{const L=segs[segs.length-1]; if(L&&L.o===o&&L.c===c&&L.a===a&&L.b===bb&&Math.abs(L.e-s)<.001){L.e=e;return;} segs.push({o,c,s,e,a,b:bb,k:kind(a,bb)});};
  for(let j=0;j<=ny;j++)for(let i=0;i<nx;i++){const a=cell(i,j-1),c=cell(i,j);if(a!==c)push('h',ys[j],xs[i],xs[i+1],a,c);}
  for(let i=0;i<=nx;i++)for(let j=0;j<ny;j++){const a=cell(i-1,j),c=cell(i,j);if(a!==c)push('v',xs[i],ys[j],ys[j+1],a,c);}
  const ops=[]; const busy=s=>ops.filter(o=>o.s===s); const H=F.h;
  const side=(s,ri)=>s.o==='h'?(s.b===ri?'s':'n'):(s.b===ri?'w':'e'); // cạnh của phòng ri: s = phía mặt tiền
  // cửa chính + gara + shop
  if(fi===0){ let main=null;
    const front=segs.filter(s=>s.o==='h'&&(s.a===-1||rs[s.a]?.t==='hien')&&s.b>=0&&!['hien','gieng'].includes(rs[s.b].t)).sort((p,q)=>p.c-q.c);
    for(const s of front){const t=rs[s.b].t,L=s.e-s.s; if(t==='gara'&&L>2.4&&!busy(s).length&&s.c<=front[0].c+2) ops.push({s,p:(s.s+s.e)/2,w:Math.min(L-.7,3.6),h:2.7,z:0,k:'roll'});
      else if(t==='shop'&&!main){main={s,p:(s.s+s.e)/2,w:L-.5,h:3,z:0,k:'shop'};ops.push(main);}
      else if((t==='khach'||t==='hall'||t==='shc')&&!main&&L>1.1){main={s,p:(s.s+s.e)/2,w:clamp(L-1.1,.95,t==='khach'?3.2:1.6),h:2.7,z:0,k:'main'};ops.push(main);} } }
  const score={hall:9,shc:8,khach:7,an:6.5,bep:6,gara:5,shop:4,ngu:3.5,thang:3,santhuong:2,hien:2,lamviec:1,tho:1,giat:1,thaydo:1};
  rs.forEach((r,ri)=>{ if(!area[ri])return; const T=ROOMS[r.t]; if(r.t==='gieng'||r.t==='hien')return;
    const mine=segs.filter(s=>s.a===ri||s.b===ri); if(isOpen(r)&&mine.some(s=>s.k==='none'))return; if(r.t==='thang')return;
    let best=null,bs=-1; for(const s of mine){const o=s.a===ri?s.b:s.a; if(o<0||s.k!=='wall'||s.e-s.s<.75)continue; const ot=rs[o].t; if(ot==='wc'&&r.t!=='kho')continue; if(ot==='gieng'||ot==='tmay')continue; let v=score[ot]||.5; if(r.t==='wc'&&r.w*r.d<5&&ot==='ngu'&&rs[o].w>r.w)v+=6; if(r.t==='thaydo'&&ot==='ngu')v+=9; if(r.dr){ if(side(s,ri)!==r.dr)v-=20; } v+=Math.min(1.5,s.e-s.s)*.2; if(v>bs){bs=v;best=s;}}
    if(best){const L=best.e-best.s,w=Math.min(r.t==='wc'||r.t==='kho'?.75:r.t==='tmay'?.9:.9,L-.1);const oth=busy(best).length; ops.push({s:best,p:oth?best.e-w/2-.12:best.s+w/2+Math.min(.12,(L-w)/2),w,h:2.2,z:0,k:r.t==='tmay'?'lift':'door',r:ri});}
  });
  const X0=-b.sl, lotR=b.w-b.sl, lotB=b.d-b.sf;
  for(const s of segs){ const out=s.a<0||ROOMS[rs[s.a].t].out?'a':s.b<0||ROOMS[rs[s.b].t].out?'b':null; if(!out||s.k!=='wall')continue; const oi=s[out],ri=out==='a'?s.b:s.a; if(ri<0||ROOMS[rs[ri].t].out)continue; const r=rs[ri],t=r.t,L=s.e-s.s; if(L<.8||r.win===1)continue;
    if(oi<0){ const dist=s.o==='v'?(out==='a'?s.c-X0:lotR-s.c):(out==='a'?9:lotB-s.c); if(dist<.9)continue; }
    const front=s.o==='h'&&out==='a', bz=busy(s); if(bz.some(o=>['main','roll','shop'].includes(o.k)))continue;
    if(['tmay','kho','thaydo'].includes(t)&&r.win!==2)continue;
    const dr=bz[0]; let a=s.s,e=s.e; if(dr){ if(dr.p<(s.s+s.e)/2)a=dr.p+dr.w/2+.1; else e=dr.p-dr.w/2-.1; } const l=e-a, mid=(a+e)/2; if(l<.7)continue;
    if(r.win===2){ops.push({s,p:mid,w:l-.5,h:Math.min(2.6,H-.7),z:0,k:'glass'});continue;}
    if(t==='wc'||t==='giat'){ops.push({s,p:mid,w:.6,h:.6,z:1.6,k:'win'});continue;}
    if(t==='thang'){ops.push({s,p:mid,w:.8,h:H-1.6,z:.9,k:'win'});continue;}
    if(front&&fi>0&&d.o.bal&&oi<0&&t!=='gara'){ops.push({s,p:mid,w:clamp(l-1,1.2,3.4),h:2.4,z:0,k:'bdoor'});continue;}
    if(t==='bep'&&!front&&oi<0&&!dr&&l>2.6){ops.push({s,p:a+.75,w:.9,h:2.2,z:0,k:'back'});ops.push({s,p:e-.95,w:Math.min(1.5,l-1.8),h:1.2,z:1,k:'win'});continue;}
    const n=l>5.4?2:1,w=clamp(l*.45/n+.2,.7,front?2.4:1.8); for(let q=0;q<n;q++)ops.push({s,p:a+l*(q+.5)/n,w,h:front?1.8:1.5,z:front?.6:.8,k:'win'});
  }
  const x0=xs[0]||0,x1=xs[nx]||0,y0=ys[0]||0,y1=ys[ny]||0;
  return {rs,xs,ys,C,area,segs,ops,at,x0,x1,y0,y1,h:H,side};
}

/* ---------- nội thất tự động ---------- */
const FI={bed:['Giường',2.4,2.1],bed1:['Giường nhỏ',1.7,2.05],tu:['Tủ áo',2,.6],ban:['Bàn làm việc',1.3,.6],ke:['Kệ sách',1.2,.35],sofa:['Sofa',2.4,.95],bant:['Bàn trà',1.1,.6],tv:['Kệ TV',1.9,.4],cay:['Chậu cây',.5,.5],tubep:['Tủ bếp',3,.62],tulanh:['Tủ lạnh',.8,.7],banan:['Bàn ăn',1.8,1.9],banan2:['Bàn ăn nhỏ',1.2,1.5],bc:['Bồn cầu',.45,.7],lavabo:['Lavabo',.7,.5],sen:['Vách tắm',.9,.9],bontam:['Bồn tắm',1.6,.75],bantho:['Bàn thờ',1.7,.7],maygiat:['Máy giặt',.65,.65],xe:['Ô tô',1.9,4.5],xemay:['Xe máy',.75,1.9],kehang:['Kệ hàng',1.8,.45],quay:['Quầy thu ngân',1.5,.6],chaybo:['Máy chạy bộ',.8,1.8],tham:['Thảm tập',.7,1.8],bang:['Bàn ghế ngoài trời',1.4,1.4],bon:['Bồn cây',1.6,.45]};
const FSET={khach:['sofa','tv','bant','cay'],bep:['tubep','tulanh','banan'],an:['banan','cay'],ngu:['bed','tu','ban','cay'],wc:['bc','lavabo','sen'],tho:['bantho','cay'],lamviec:['ban','ke','cay'],shc:['sofa','ke'],giat:['maygiat','lavabo'],kho:['ke'],thaydo:['tu','tu'],gara:['xe','xemay'],shop:['quay','kehang','kehang','kehang'],gym:['chaybo','tham','cay'],santhuong:['bon','bang','bon'],hien:['cay'],hall:[],gieng:['cay','cay'],thang:[],tmay:[]};
const fdim=(k,r)=>{const[,w,d]=FI[k];return r%2?[d,w]:[w,d];};
function autoF(A,ri){
  const r=A.rs[ri], out=[]; if(!A.area[ri])return out; const X=r.x,Y=r.y,W=r.w,D=r.d;
  const zones=A.ops.filter(o=>o.z===0&&(o.s.a===ri||o.s.b===ri)).map(o=>o.s.o==='h'?[o.p-o.w/2,o.s.c-.85,o.p+o.w/2,o.s.c+.85]:[o.s.c-.85,o.p-o.w/2,o.s.c+.85,o.p+o.w/2]);
  const hit=(p,q,m=0)=>p[0]<q[2]-m&&p[2]>q[0]+m&&p[1]<q[3]-m&&p[3]>q[1]+m;
  const inside=q=>{for(let i=0;i<=4;i++)for(let j=0;j<=4;j++)if(A.at(q[0]+(q[2]-q[0])*i/4,q[1]+(q[3]-q[1])*j/4)!==ri)return false;return true;};
  const boxes=[]; const TH=.13; const rolls=A.ops.filter(o=>o.k==='roll').map(o=>zones[A.ops.filter(o=>o.z===0&&(o.s.a===ri||o.s.b===ri)).indexOf(o)]);
  const opens=A.segs.filter(s=>(s.a===ri||s.b===ri)&&(s.k==='none'||s.k==='glass')).map(s=>s.o==='h'?[s.s,s.c-.2,s.e,s.c+.2]:[s.c-.2,s.s,s.c+.2,s.e]);
  const wins=A.ops.filter(o=>o.z>0&&(o.s.a===ri||o.s.b===ri)).map(o=>o.s.o==='h'?[o.p-o.w/2,o.s.c-.3,o.p+o.w/2,o.s.c+.3]:[o.s.c-.3,o.p-o.w/2,o.s.c+.3,o.p+o.w/2]);
  let list=FSET[r.t]||[]; if(r.t==='khach'&&W*D<9)list=['sofa','tv'];
  const tall={tu:1,ke:1,tulanh:1,kehang:1,bantho:1};
  for(let k of list){ let best=null; const tries=k==='bed'?['bed','bed1']:k==='banan'?['banan','banan2']:[k];
    for(const kk of tries){ if(best)break;
      if(kk==='bant'){ const s=out.find(f=>f.k==='sofa'); if(s){const a=s.r*Math.PI/2,x=s.x+Math.sin(a)*1.15,y=s.y-Math.cos(a)*1.15,[w,d]=fdim(kk,s.r),q=[x-w/2,y-d/2,x+w/2,y+d/2]; if(inside(q)&&!boxes.some(z=>hit(q,z)))best={k:kk,x,y,r:s.r,q};} continue; }
      const mid=['banan','banan2','xe','xemay','bang','tham'].includes(kk); let bs=-99;
      for(let rr=0;rr<4;rr++){ if(mid&&rr>1)continue; const[w,d]=fdim(kk,rr); if(w>W-.2||d>D-.2)continue;
        const xs=[],ys=[]; const span=(a,l,sz,arr)=>{const n=Math.max(1,Math.round((l-sz-2*TH)/.25));for(let i=0;i<=n;i++)arr.push(a+TH+sz/2+(l-sz-2*TH)*i/n);};
        if(mid){span(X,W,w,xs);span(Y,D,d,ys);} else if(rr===0){span(X,W,w,xs);ys.push(Y+D-TH-d/2);} else if(rr===2){span(X,W,w,xs);ys.push(Y+TH+d/2);} else if(rr===1){xs.push(X+TH+w/2);span(Y,D,d,ys);} else {xs.push(X+W-TH-w/2);span(Y,D,d,ys);}
        for(const x of xs)for(const y of ys){ const q=[x-w/2,y-d/2,x+w/2,y+d/2]; if(!inside(q)||boxes.some(z=>hit(q,z))||zones.some(z=>hit(q,z,.03)&&!(kk==='xe'&&rolls.includes(z))))continue;
          let v=0; const dx=Math.abs(x-X-W/2)/W,dy=Math.abs(y-Y-D/2)/D,c=mid?dx+dy:(rr%2?dy:dx);
          if(mid)v-=kk==='xemay'?-c*2:c*3; else if(['bed','bed1','sofa','bantho','tv'].includes(kk))v-=c*2; else v+=c*1.5;
          if(!mid){ const fa=rr*Math.PI/2,fx=Math.sin(fa),fy=-Math.cos(fa),fq=[q[0]+fx*.6,q[1]+fy*.6,q[2]+fx*.6,q[3]+fy*.6]; if(!inside(fq))v-=2; if(boxes.some(z=>hit(fq,z)))v-=2.5; if(opens.some(z=>hit(q,z)))v-=4; if(wins.some(z=>hit(q,z)))v-=tall[kk]?4:.6; }
          if(kk==='tv'){const s=out.find(f=>f.k==='sofa'); if(s)v+=(s.r+2)%4===rr?5-Math.abs(rr%2?s.y-y:s.x-x)*2:0;}
          if(kk==='tulanh'){const s=out.find(f=>f.k==='tubep'); if(s)v+=(s.r===rr?3:0)-Math.hypot(s.x-x,s.y-y)*.5;}
          if(kk==='bantho'&&rr===0)v+=1; if(kk==='xe'&&rr===0)v+=3; if(kk==='sofa'&&rr%2)v+=1; if(kk==='bed'&&rr%2)v+=.4; if(kk==='sen')v+=c*2;
          if(v>bs){bs=v;best={k:kk,x,y,r:rr,q};} } } }
    if(best){boxes.push(best.q);out.push(best);} 
    if(r.t==='gara'&&k==='xe'&&!best)list=[...list,'xemay']; }
  return out.map(f=>({k:f.k,x:r2(f.x-X),y:r2(f.y-Y),r:f.r}));
}
/* ---------- khối lượng, dự toán, kiểm tra ---------- */
const matOf=(d,id)=>M[id]||(d.ct||[]).find(c=>c.id===id)||(HEX.test(id)?{id,n:'Màu tự chọn '+id,kind:'plain',c1:id,sz:[1,1],price:0}:M.T01);
const floorTile=(d,r)=>r.fl||(['ngu','thaydo','lamviec'].includes(r.t)?d.mat.flb:ROOMS[r.t].wet?d.mat.flw:ROOMS[r.t].out||r.t==='gara'?d.mat.yard:d.mat.fl);
function stats(d){
  const b=d.b, As=d.fs.map((_,i)=>analyze(d,i)), tiles={}; let gfa=0,iw=0,ew=0,wcw=0,doors=0,win=0; const add=(c,a)=>{tiles[c]=(tiles[c]||0)+a;};
  const per=As.map((A,i)=>{let s=0;A.rs.forEach((r,k)=>{const a=A.area[k];if(!a)return;if(r.t!=='gieng'||i===0)add(floorTile(d,r),r.t==='thang'&&i?0:a);if(!ROOMS[r.t].out)s+=a;});
    for(const g of A.segs){if(g.k!=='wall')continue;const op=A.ops.filter(o=>o.s===g).reduce((q,o)=>q+o.w*o.h,0),ar=(g.e-g.s)*(A.h-.15)-op;for(const x of[g.a,g.b]){if(x<0||A.rs[x].t==='gieng')ew+=ar;else if(A.rs[x].t==='wc')wcw+=ar;else iw+=ar;}}
    for(const o of A.ops){if(['door','back'].includes(o.k))doors++;else win+=o.w*o.h;} gfa+=s;return s;});
  add(d.mat.wcw,wcw); const lot=b.w*b.d*(b.wb?(1+b.wb/b.w)/2:1), foot=As[0].area.reduce((a,x,i)=>a+(As[0].rs[i].t==='gieng'?0:x),0);
  const out=As.map(A=>A.rs.reduce((s,r,i)=>s+(r.t==='santhuong'?A.area[i]:0),0)).reduce((a,x)=>a+x,0), last=per[per.length-1];
  const kM=.4,kR=d.o.roof==='bang'?.5:.7, rows=[['Móng đơn/băng',foot,kM],...per.map((a,i)=>['Tầng '+(i+1),a,1]),['Sân thượng',out,.5],[ROOFS[d.o.roof],last,kR]].filter(r=>r[1]>.05);
  const eq=rows.reduce((s,r)=>s+r[1]*r[2],0);
  const H=d.fs.reduce((s,f)=>s+f.h,.3);
  return {As,per,gfa,lot,foot,rows,eq,cost:eq*d.price*1e3,tiles,iw,ew,wcw,doors,win,H,dens:foot/lot*100,far:gfa/lot};
}
function densMax(a){const t=[[90,100],[100,90],[200,70],[300,60],[500,50],[1000,40]];if(a<=90)return 100;if(a>=1000)return 40;for(let i=1;i<t.length;i++)if(a<=t[i][0]){const[p,q]=[t[i-1],t[i]];return p[1]+(q[1]-p[1])*(a-p[0])/(q[0]-p[0]);}}
function checks(d,S){
  const out=[]; const b=d.b, bad=(t,h,f)=>out.push({l:2,t,h,f}), tip=(t,h,f)=>out.push({l:1,t,h,f});
  const mx=densMax(S.lot); if(S.dens>mx+.5)bad(`Mật độ xây dựng ${S.dens.toFixed(0)}% vượt mức tối đa khoảng ${mx.toFixed(0)}%`,'Tăng khoảng lùi trước/sau. Mức thật theo quy hoạch từng khu, cần hỏi xã/phường.');
  if(S.far>7)bad('Hệ số sử dụng đất vượt 7 lần','Giảm số tầng hoặc diện tích sàn.');
  if(b.wb&&b.wb<b.w){const y=b.sf+Math.max(...S.As.map(A=>A.y1)),x=b.sl+Math.max(...S.As.map(A=>A.x1)),lim=b.w+(b.wb-b.w)*y/b.d;if(x>lim+.05)bad('Đất tóp hậu, góc sau nhà lấn ranh '+(x-lim).toFixed(2)+' m','Thu nhỏ phòng phía sau hoặc tăng khoảng lùi sau.');}
  let wc=0,ngu=0; S.As.forEach((A,i)=>{const L='Tầng '+(i+1)+': ';let hasWc=0;
    A.rs.forEach((r,k)=>{const a=A.area[k],nm=rname(r); if(!a){tip(L+nm+' bị phòng khác che kín','Xoá hoặc kéo ra chỗ trống.',[i,r.id]);return;}
      const air=A.ops.some(o=>(o.s.a===k||o.s.b===k)&&['win','bdoor','glass','main','back','shop'].includes(o.k))||A.segs.some(s=>(s.a===k||s.b===k)&&s.k==='glass');
      if(r.t==='ngu'){ngu++; if(a<9)tip(L+nm+` chỉ ${a.toFixed(1)} m²`,'Nên từ 9 m² trở lên.',[i,r.id]); if(!air)bad(L+nm+' không có cửa sổ','Kéo phòng giáp mặt ngoài hoặc giếng trời.',[i,r.id]);}
      if(r.t==='wc'){hasWc=1;wc++;if(a<2.2)tip(L+nm+` hẹp, ${a.toFixed(1)} m²`,'Nên từ 2,5 m².',[i,r.id]);if(!air)tip(L+nm+' không có cửa sổ','Cần quạt hút hoặc hộp gen thông gió.',[i,r.id]);}
      if(r.t==='bep'&&!air)tip(L+'bếp thiếu thông thoáng','Mở cửa sổ ra sân sau hoặc giếng trời.',[i,r.id]);
      if(!ROOMS[r.t].open&&!ROOMS[r.t].out&&!A.ops.some(o=>o.s.a===k||o.s.b===k?o.z===0:0))bad(L+nm+' chưa có cửa vào','Kéo phòng chạm hành lang hoặc phòng chung.',[i,r.id]);
      if(r.t==='gara'&&(r.w<2.8||r.d<4.8))tip(L+'gara nhỏ hơn cỡ đỗ ô tô','Nên từ 2,8 × 5 m.',[i,r.id]);
      if(r.t==='thang'&&Math.min(r.w,r.d)<1.6)tip(L+'cầu thang hẹp','Vế thang nên rộng từ 80 cm.',[i,r.id]);});
    {let gap=0;for(let j=1;j<A.C.length-1;j++)for(let q=0;q<A.C[j].length;q++)if(A.C[j][q]<0)gap+=(A.xs[q+1]-A.xs[q])*(A.ys[j+1]-A.ys[j]);if(gap>.4)tip(L+'còn '+gap.toFixed(1)+' m² chưa thuộc phòng nào','Kéo phòng bên cạnh cho kín, hoặc đổi thành giếng trời.',[i]);}
    if(!hasWc&&!A.rs.every(r=>['tho','santhuong','thang','hall','giat'].includes(r.t))&&A.rs.some(r=>r.t==='ngu'))tip(L+'có phòng ngủ nhưng không có WC','Thêm một WC.',[i]);
    if(i){const p=S.As[i-1],a=A.rs.find(r=>r.t==='thang'),q=p.rs.find(r=>r.t==='thang');if(!a||!q)bad(L+'không có cầu thang nối tầng dưới','Thêm phòng loại Cầu thang.',[i]);else if(Math.abs(a.x-q.x)>.3||Math.abs(a.y-q.y)>.3)bad(L+'cầu thang lệch với tầng dưới','Đặt cùng vị trí.',[i,a.id]);
      if(A.x1>p.x1+.3||A.x0<p.x0-.3||A.y0<p.y0-1.5||A.y1>p.y1+.6)tip(L+'nhô ra ngoài tầng dưới nhiều','Cần dầm đỡ, hỏi kỹ sư kết cấu.',[i]);} });
  if(d.b.d-d.b.sf-d.b.sb>14&&!S.As[0].rs.some(r=>r.t==='gieng'))tip('Nhà sâu trên 14 m mà chưa có giếng trời','Giữa nhà sẽ tối và bí.');
  if(d.o.bal&&d.fs.length>1&&b.sf<1.2)tip('Ban công vươn qua ranh đất','Độ vươn cho phép phụ thuộc bề rộng đường, cần xem giấy phép.');
  if([5,6,7].includes(b.face)&&d.o.lam==='khong')tip('Mặt tiền hướng '+DIRS[b.face]+' nắng gắt buổi chiều','Thêm lam chắn nắng hoặc cây ban công.');
  return out;
}
function fengshui(year,male){ let s=String(year).split('').reduce((a,c)=>a+ +c,0); while(s>9)s=String(s).split('').reduce((a,c)=>a+ +c,0);
  let k=male?11-s:s+4; while(k>9)k-=9; if(k===5)k=male?2:8; const nm={1:'Khảm',2:'Khôn',3:'Chấn',4:'Tốn',6:'Càn',7:'Đoài',8:'Cấn',9:'Ly'}[k]; const E=[1,3,4,9].includes(k); return {k,nm,E,good:E?[0,2,3,4]:[1,5,6,7]}; }

/* ---------- đọc mô tả / câu lệnh tiếng Việt ---------- */
const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/×/g,'x');
const COLORW=[['trang','T01'],['kem','T02'],['be','T03'],['vang','T04'],['xam nhat','T05'],['xam','T05'],['ghi','T06'],['xanh reu','T07'],['xanh la','T07'],['xanh co vit','T08'],['xanh da troi','T12'],['xanh duong','T12'],['xanh','T08'],['hong','T09'],['nau','T10'],['den','T11'],['than','T11']];
function parse(text,cur){
  let s=' '+norm(text).replace(/\s+/g,' ')+' '; const b={},o={},mat={}; let style=null,year=null,m; const said=[]; const num=x=>parseFloat(String(x).replace(',','.'));
  const W={mot:1,hai:2,ba:3,bon:4,nam:5,sau:6,bay:7}; s=s.replace(/\b(mot|hai|ba|bon|nam|sau|bay)(?= (tang|lau|phong ngu|pn|tret|ngu))/g,x=>W[x]);
  const no=k=>new RegExp('(khong|bo|xoa|khong can|khong co|khong lam|bot)( \\w+)? ('+k+')').test(s), has=k=>new RegExp('\\b('+k+')\\b').test(s);
  if((m=s.match(/(\d+(?:[.,]\d+)?) ?m? ?[x*] ?(\d+(?:[.,]\d+)?)/))){let p=num(m[1]),q=num(m[2]);if(p>q)[p,q]=[q,p];if(p>=2.5&&q<=100){b.w=p;b.d=q;said.push(`đất ${p} × ${q} m`);}}
  if((m=s.match(/(?:mat tien|be ngang|ngang|rong) (?:khoang |la )?(\d+(?:[.,]\d+)?) ?m?\b(?!2)/))&&!b.w){b.w=num(m[1]);said.push('ngang '+b.w+' m');}
  if((m=s.match(/(?:chieu sau|sau|chieu dai|dai) (?:khoang |la )?(\d+(?:[.,]\d+)?) ?m?\b(?!2)/))&&!b.d&&num(m[1])>5){b.d=num(m[1]);said.push('sâu '+b.d+' m');}
  if((m=s.match(/(\d+(?:[.,]\d+)?) ?(?:m2|m²|met vuong)/))&&!b.d){const a=num(m[1]);if(a>=20){const w=b.w||(cur&&!b.w?0:0)||(a<=60?4:a<=110?5:a<=200?8:12);b.w=b.w||w;b.d=r1(a/b.w);said.push(`đất ${a} m²`);}}
  if((m=s.match(/no hau (\d+(?:[.,]\d+)?)|top hau (\d+(?:[.,]\d+)?)/))){b.wb=num(m[1]||m[2]);said.push('hậu '+b.wb+' m');}
  const rel=(k,cv,lo,hi)=>{ if((m=s.match(new RegExp('them (\\d+)? ?('+k+')'))))return clamp(cv+(+m[1]||1),lo,hi); if((m=s.match(new RegExp('(?:bot|bo|giam|xoa) (\\d+)? ?('+k+')'))))return clamp(cv-(+m[1]||1),lo,hi); return null; };
  let f=cur?rel('tang|lau',cur.b.floors,1,7):null;
  if(f==null){ if((m=s.match(/(\d) tret (\d) lau/)))f=+m[2]+1; else if((m=s.match(/tret (\d) lau/)))f=+m[1]+1; else if((m=s.match(/(\d) (?:tang|lau)/)))f=+m[1]; else if(/cap (4|bon)|nha tret|nha vuon/.test(s))f=1; if(f&&/\btum\b/.test(s)&&!/khong tum/.test(s))f++; }
  if(f){b.floors=clamp(f,1,7);said.push(b.floors+' tầng');}
  let n=cur?rel('phong ngu|pn',cur.b.beds,1,12):null; if(n==null&&(m=s.match(/(\d+) ?(?:phong ngu|pn\b|ngu\b)/)))n=+m[1]; if(n){b.beds=clamp(n,1,12);said.push(b.beds+' phòng ngủ');}
  for(const[k,re,nm]of[['gara','gara|garage|o to|oto|xe hoi','gara'],['tho','phong tho|tho cung|ban tho','phòng thờ'],['gieng','gieng troi','giếng trời'],['tmay','thang may','thang máy'],['shop','kinh doanh|cua hang|cho thue mat bang|shop|buon ban','kinh doanh tầng 1'],['lamviec','phong lam viec|lam viec tai nha|phong sach','phòng làm việc']])if(has(re)){b[k]=no(re)?0:1;said.push((b[k]?'có ':'bỏ ')+nm);}
  if(/san truoc (\d)/.test(s)){b.sf=+s.match(/san truoc (\d)/)[1];said.push('sân trước '+b.sf+' m');} if(/san sau (\d)/.test(s)){b.sb=+s.match(/san sau (\d)/)[1];said.push('sân sau '+b.sb+' m');}
  const di=[['dong bac',1],['dong nam',3],['tay nam',5],['tay bac',7],['bac',0],['dong',2],['nam',4],['tay',6]]; if((m=s.match(/huong (?:nha )?(dong bac|dong nam|tay nam|tay bac|bac|dong|nam|tay)\b/))){b.face=di.find(x=>x[0]===m[1])[1];said.push('hướng '+DIRS[b.face]);}
  for(const[re,k]of[['tan co dien|co dien|chau au|kieu phap','tancodien'],['dong duong|indochine','dongduong'],['nhiet doi|tropical|xanh mat','nhietdoi'],['toi gian|minimal','toigian'],['cong nghiep|industrial','congnghiep'],['mai thai','thai'],['mai nhat|kieu nhat|phong cach nhat','nhat'],['hien dai|modern','hiendai']])if(has(re)){style=k;break;}
  if(style&&!(cur&&/mai (thai|nhat)/.test(s)&&!/kieu|phong cach/.test(s)))said.push('kiểu '+STYLES[style].n);
  for(const[re,k]of[['mai bang','bang'],['mai nhat','nhat'],['mai thai','thai'],['mai lech','lech'],['mansard','mansard']])if(has(re)){o.roof=k;said.push(ROOFS[k].toLowerCase());if(cur&&(style==='thai'||style==='nhat'))style=null;}
  for(const[re,k,v,nm]of[['lam dung|lam go','lam','dung','lam đứng'],['lam ngang','lam','ngang','lam ngang'],['bong gio','lam','bonggio','gạch bông gió'],['lan can kinh','rail','kinh','lan can kính'],['lan can sat','rail','sat','lan can sắt'],['con tien','rail','contien','lan can con tiện'],['nang luong mat troi|pin mat troi','solar',1,'pin mặt trời'],['cay xanh|nhieu cay|bon cay','cay',1,'cây xanh'],['vom','vom',1,'cửa vòm'],['phao chi','phao',1,'phào chỉ']])if(has(re)){const x=no(re);o[k]=x?(k==='lam'?'khong':k==='rail'?'sat':0):v;said.push((x?'bỏ ':'')+nm);}
  const near=(w)=>{for(const[c,id]of COLORW)if(new RegExp('('+w+')( ngoai| nha)?( sang| son)?( mau)? '+c+'\\b').test(s))return id;return null;};
  let c; if((c=near('tuong|son|mat tien|ngoai that'))||(c=near('mau')&&!/(mai|cua|ngoi)( mau)? /.test(s)?near('mau'):null)||(!cur&&(c=(s.match(/mau (\w+)/)||[])[1]&&near('mau')))){mat.wall=c;said.push('tường '+M[c].n.toLowerCase());}
  const rc=[['do','N01'],['xam','N02'],['den','N02'],['ghi','N02'],['nau','N03'],['xanh','N04']];for(const[w,id]of rc)if(new RegExp('(mai|ngoi)( ngoi)?( sang)?( mau)? '+w+'\\b').test(s)){mat.roof=id;said.push(M[id].n.toLowerCase());break;}
  const dc=[['den','D03'],['trang','D04'],['xanh','D05'],['go soi','D02'],['go','D01']];for(const[w,id]of dc)if(new RegExp('cua( chinh| so)?( sang)?( mau)? '+w+'\\b').test(s)){mat.door=id;if(id[2]>2)mat.frame=id;said.push('cửa '+M[id].n.toLowerCase());break;}
  for(const[re,id]of[['gach the do|gach do|gach moc|gach tran','O01'],['gach the trang','O02'],['op go','O03'],['op da|da marble','O05'],['be tong tran','O07'],['da che','O08']])if(has(re)){mat.accent=id;said.push('ốp '+M[id].n.toLowerCase());break;}
  for(const[re,id]of[['san go','G06'],['gach bong(?! gio)','G09'],['terrazzo','G04'],['cotto','G12'],['san da','G01']])if(new RegExp('\\b('+re+')').test(s)){mat.fl=id;if(re==='san go')mat.flb=id;said.push('sàn '+M[id].n.toLowerCase());break;}
  if((m=text.toUpperCase().match(/\b([GOWNDT]\d\d)\b/g)))for(const id of m)if(M[id]){const g={gach:'fl',op:'accent',opwc:'wcw',mai:'roof',cua:'door',son:'wall'}[M[id].grp];mat[g]=id;said.push(SLOTS[g][0].toLowerCase()+' '+id);}
  if((m=s.match(/(?:sinh nam|tuoi|nam sinh) (19\d\d|20\d\d)/)))year=+m[1];
  if(b.w)b.w=clamp(b.w,2.5,40); if(b.d)b.d=clamp(b.d,5,80);
  if(b.w&&b.d&&!cur){const A=b.w*b.d; b.sf??=b.d>=14?2:b.d>=11?1.2:0; b.sb??=b.d>=9?1:0; if(b.w>=9||/biet thu/.test(s)){b.sl=b.w>=9?1.5:0;b.sr=b.w>=9?1.5:0;b.sf=Math.max(b.sf,Math.min(4,b.d*.2));b.sb=Math.max(b.sb,1.5);} void A;}
  if(b.d&&b.gieng==null&&!cur)b.gieng=b.d>=15?1:0;
  return {b,o,mat,style,year,said};
}
function applyParsed(d,p){ if(p.style)applyStyle(d,p.style); Object.assign(d.o,p.o); Object.assign(d.mat,p.mat); const str=Object.keys(p.b).filter(k=>k!=='face'); Object.assign(d.b,p.b); d.b=sanBrief(d.b); return str.length?regen(d):[]; }

/* ---------- làm sạch dữ liệu từ ngoài (link, file, AI) ---------- */
const nn=(v,a,b,df)=>{v=typeof v==='string'?parseFloat(v):v;return Number.isFinite(v)?clamp(r2(v),a,b):df;}, st=(v,n)=>typeof v==='string'?v.slice(0,n):'';
function sanBrief(x){x=x||{};const q=newBrief(),o={w:nn(x.w,2.5,40,q.w),d:nn(x.d,5,80,q.d),wb:nn(x.wb,0,60,0),floors:Math.round(nn(x.floors,1,7,q.floors)),beds:Math.round(nn(x.beds,1,12,q.beds)),face:Math.round(nn(x.face,0,7,3))};
  o.sf=nn(x.sf,0,o.d-5,Math.min(2,o.d-5));o.sb=nn(x.sb,0,Math.max(0,o.d-o.sf-5),0);o.sl=nn(x.sl,0,Math.max(0,o.w-2.5),0);o.sr=nn(x.sr,0,Math.max(0,o.w-o.sl-2.5),0);
  for(const k of['gara','shop','tho','gieng','tmay','lamviec'])o[k]=x[k]?1:0;return o;}
function sanMat(d,v,df){return typeof v==='string'&&(M[v]||HEX.test(v)||(d.ct||[]).some(c=>c.id===v))?v:df;}
function sanRoom(d,r){ if(!r||!ROOMS[r.t])return null; const o={id:/^[a-z0-9]{3,12}$/.test(r.id)?r.id:uid(),t:r.t,n:st(r.n,40),x:nn(r.x,-20,80,0),y:nn(r.y,-20,80,0),w:nn(r.w,.6,40,3),d:nn(r.d,.6,60,3)};
  if(r.fl)o.fl=sanMat(d,r.fl,undefined);if(r.wc)o.wc=sanMat(d,r.wc,undefined);if([1,2].includes(r.win))o.win=r.win;if('nsew'.includes(r.dr||'x'))o.dr=r.dr;if(r.cl)o.cl=1;if(r.note)o.note=st(r.note,300);
  if(Array.isArray(r.f))o.f=r.f.slice(0,40).filter(f=>f&&FI[f.k]).map(f=>({k:f.k,x:nn(f.x,-2,60,1),y:nn(f.y,-2,60,1),r:((Math.round(nn(f.r,-9,9,0))%4)+4)%4})); return o; }
function san(x){ if(!x||typeof x!=='object'||!Array.isArray(x.fs))throw Error('Mã thiết kế không đúng');
  const d={v:1,id:/^[a-z0-9]{6,24}$/.test(x.id)?x.id:uid()+uid(),name:st(x.name,60)||'Nhà mới',rev:Math.round(nn(x.rev,1,1e6,1)),by:st(x.by,40),t:nn(x.t,0,4e12,0),price:nn(x.price,500,1e5,6000)};
  d.ct=(Array.isArray(x.ct)?x.ct:[]).slice(0,30).filter(c=>c&&/^C[a-z0-9]{3,8}$/.test(c.id)).map(c=>({id:c.id,n:st(c.n,60),code:st(c.code,40),kind:['tile','plain','marble','stone','wood','bong'].includes(c.kind)?c.kind:'tile',c1:HEX.test(c.c1)?c.c1:'#cccccc',c2:HEX.test(c.c2)?c.c2:'#eeeeee',sz:[nn(c.sz?.[0],.02,3,.6),nn(c.sz?.[1],.02,3,.6)],price:nn(c.price,0,1e5,0),grp:'rieng',...(typeof c.img==='string'&&c.img.length<60000&&/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(c.img)?{img:c.img}:{})}));
  applyStyle(d,STYLES[x.style]?x.style:'hiendai'); const o=x.o||{}; if(ROOFS[o.roof])d.o.roof=o.roof;if(RAILS[o.rail])d.o.rail=o.rail;if(LAMS[o.lam])d.o.lam=o.lam;for(const k of['khung','phao','vom','cay','bal','solar'])if(k in o)d.o[k]=o[k]?1:0;
  for(const k in d.mat)d.mat[k]=sanMat(d,x.mat?.[k],d.mat[k]); if(FURN[x.furn])d.furn=x.furn; d.b=sanBrief(x.b);
  d.fs=x.fs.slice(0,8).map((f,i)=>({h:nn(f?.h,2.4,6,3.4),r:(Array.isArray(f?.r)?f.r:[]).slice(0,60).map(r=>sanRoom(d,r)).filter(Boolean)})); if(!d.fs.length||!d.fs[0].r.length)regen(d); d.b.floors=d.fs.length;
  d.notes=(Array.isArray(x.notes)?x.notes:[]).slice(-60).map(n=>({w:st(n?.w,40),x:st(n?.x,600),t:nn(n?.t,0,4e12,0)})).filter(n=>n.x); return d; }

/* ---------- mã chia sẻ ---------- */
const b64u=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');};
const unb=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
async function pipe(u,T,limit){const rd=new Blob([u]).stream().pipeThrough(T).getReader(),out=[];let n=0;for(;;){const{done,value}=await rd.read();if(done)break;n+=value.length;if(limit&&n>limit){rd.cancel();throw Error('Mã quá lớn');}out.push(value);}const r=new Uint8Array(n);let p=0;for(const c of out){r.set(c,p);p+=c.length;}return r;}
async function encode(d){const x=clone(d);x.ct.forEach(c=>delete c.img);const u=new TextEncoder().encode(JSON.stringify(x));if(typeof CompressionStream==='function'){try{return '1'+b64u(await pipe(u,new CompressionStream('deflate-raw')));}catch(e){}}return '0'+b64u(u);}
async function decode(t){t=String(t).trim();const m=t.match(/#d=([01][\w-]+)/)||t.match(/^([01][\w-]{40,})$/);if(m){let u=unb(m[1].slice(1));if(m[1][0]==='1')u=await pipe(u,new DecompressionStream('deflate-raw'),2e6);return san(JSON.parse(new TextDecoder().decode(u)));}const a=t.indexOf('{'),z=t.lastIndexOf('}');if(a>=0&&z>a)return JSON.parse(t.slice(a,z+1));throw Error('Không tìm thấy mã thiết kế trong nội dung này');}
function diff(a,b){ const o=[],nm=(d,id)=>matOf(d,id).n; if(a.name!==b.name)o.push(`Tên: ${a.name} → ${b.name}`); if(a.style!==b.style)o.push('Phong cách: '+STYLES[b.style].n); if(a.o.roof!==b.o.roof)o.push('Mái: '+ROOFS[b.o.roof]);
  for(const k in b.mat)if(a.mat[k]!==b.mat[k])o.push(SLOTS[k][0]+': '+nm(b,b.mat[k])); if(a.furn!==b.furn)o.push('Nội thất: '+FURN[b.furn].n); if(a.b.w!==b.b.w||a.b.d!==b.b.d)o.push(`Đất: ${b.b.w} × ${b.b.d} m`);
  if(a.fs.length!==b.fs.length)o.push(`Số tầng: ${a.fs.length} → ${b.fs.length}`); for(const k of['rail','lam','khung','phao','vom','cay','bal','solar'])if(a.o[k]!==b.o[k]){o.push('Chi tiết mặt tiền thay đổi');break;}
  b.fs.forEach((f,i)=>{const A=new Map((a.fs[i]?.r||[]).map(r=>[r.id,r]));f.r.forEach(r=>{const q=A.get(r.id);if(!q){if(a.fs[i])o.push(`Tầng ${i+1}: thêm ${rname(r)}`);}else{A.delete(r.id);if(JSON.stringify(q)!==JSON.stringify(r))o.push(`Tầng ${i+1}: sửa ${rname(r)}`+(q.w!==r.w||q.d!==r.d?` (${r.w} × ${r.d} m)`:''));}});if(a.fs[i]&&b.fs[i])A.forEach(r=>o.push(`Tầng ${i+1}: xoá ${rname(r)}`));});
  const nn2=b.notes.length-a.notes.length;if(nn2>0)o.push(`${nn2} góp ý mới`); return o; }

/* ---------- lời nhắc cho Claude ---------- */
function aiPrompt(kind,extra,cur){ const L=o=>Object.entries(o).map(([k,v])=>k+'='+(v.n||v)).join(', ');
  return `Bạn là kiến trúc sư nhà ở Việt Nam. ${kind==='dat'?'Ảnh kèm theo là thửa đất hoặc sổ đỏ. Đọc kích thước, hướng, nhà giáp bên, đường trước mặt; chỗ nào không thấy rõ thì ước lượng và ghi vào "ghichu".':kind==='ve'?'Ảnh kèm theo là bản vẽ tay mặt bằng. Đọc từng tầng, từng phòng, kích thước ghi trên bản vẽ và chuyển thành toạ độ; thiếu kích thước thì ước lượng theo tỉ lệ và ghi vào "ghichu".':kind==='mau'?'Ảnh kèm theo là ngôi nhà mẫu mà chủ nhà thích. Nhận ra phong cách, kiểu mái, màu, vật liệu gần nhất trong danh mục.':'Hãy thực hiện yêu cầu dưới đây.'}
Yêu cầu của chủ nhà: ${extra||'(không có thêm)'}
${cur?'Thiết kế hiện tại: '+JSON.stringify({b:cur.b,style:cur.style,o:cur.o,mat:cur.mat,furn:cur.furn,fs:cur.fs.map(f=>f.r.map(r=>[r.t,r.n,r.x,r.y,r.w,r.d,r.id]))})+'\n':''}Chỉ trả về MỘT đối tượng JSON, không chữ nào khác. Mọi trường đều tuỳ chọn, chỉ ghi trường cần đổi:
{"name":"tên nhà","b":{"w":ngang đất m,"d":sâu đất m,"wb":ngang phía sau nếu khác,"sf":lùi trước,"sb":lùi sau,"sl":lùi trái,"sr":lùi phải,"floors":số tầng,"beds":số phòng ngủ,"gara":0/1,"shop":0/1,"tho":0/1,"gieng":0/1,"tmay":0/1,"lamviec":0/1,"face":0..7 (${DIRS.join(', ')})},
"style":"${Object.keys(STYLES).join('|')}","o":{"roof":"${Object.keys(ROOFS).join('|')}","rail":"${Object.keys(RAILS).join('|')}","lam":"${Object.keys(LAMS).join('|')}","khung":0/1,"phao":0/1,"vom":0/1,"cay":0/1,"bal":0/1,"solar":0/1},
"mat":{"wall":mã sơn hoặc ốp,"accent":mã ốp,"roof":mã mái,"door":mã cửa,"frame":mã cửa,"cot":mã sơn,"fl":mã gạch,"flb":mã gạch phòng ngủ,"flw":mã gạch WC,"wcw":mã ốp WC,"iw":mã sơn trong,"yard":mã gạch},"furn":"${L(FURN)}" (chỉ ghi mã),
"fs":[[["loại phòng","tên",x,y,rộng,sâu],...mỗi phòng],...mỗi tầng],"ghichu":"2-4 câu: đã hiểu gì, giả định gì, đề xuất gì"}
Quy tắc "fs": chỉ ghi khi cần đổi phòng, và khi ghi phải đủ mọi tầng. Đơn vị mét, x từ trái sang phải nhìn từ đường, y từ mặt tiền (0) về sau, gốc là góc trước-trái của khối nhà. Các phòng khít nhau, không chồng nhau, nằm trong ngang = w-sl-sr và sâu = d-sf-sb. Cầu thang mọi tầng cùng vị trí, tối thiểu 1.8 × 3. Mỗi phòng phải chạm hành lang hoặc phòng chung.
Loại phòng: ${L(ROOMS)}.
Mã vật liệu: ${Object.values(M).map(m=>m.id+'='+m.n).join(', ')}. Màu khác thì ghi dạng #rrggbb.`; }
function applyAI(d,x){ if(!x||typeof x!=='object')throw Error('Claude trả lời không đúng dạng'); if(x.v===1&&x.b&&Array.isArray(x.fs)&&x.fs[0]?.r)return {d:san(x),note:''}; const n=clone(d); if(STYLES[x.style]&&x.style!==n.style)applyStyle(n,x.style);
  if(x.o)Object.assign(n.o,x.o); if(x.mat)for(const k in n.mat)if(k in x.mat)n.mat[k]=sanMat(n,x.mat[k],n.mat[k]); if(FURN[x.furn])n.furn=x.furn; if(x.name)n.name=st(x.name,60);
  let warn=[]; const plan=Array.isArray(x.fs)&&x.fs.length&&Array.isArray(x.fs[0])&&x.fs[0].length; const old=JSON.stringify(n.b); if(x.b)n.b=sanBrief({...n.b,...x.b});
  if(plan){ const prev=new Map(d.fs.flatMap(f=>f.r).map(r=>[r.id,r])); n.fs=x.fs.slice(0,8).map((f,i)=>({h:d.fs[i]?.h||(i?3.4:3.9),r:(Array.isArray(f)?f:[]).filter(Array.isArray).map(a=>{const p=prev.get(a[6]);return {...(p&&p.t===a[0]?p:{}),t:a[0],n:a[1],x:a[2],y:a[3],w:a[4],d:a[5]};})})); }
  else if(JSON.stringify({...n.b,face:0})!==JSON.stringify({...JSON.parse(old),face:0})) warn=regen(n);
  return {d:san(n),note:[st(x.ghichu,900),...warn].filter(Boolean).join(' ')}; }
if(typeof module!=='undefined')module.exports={parse,gen,newDesign,analyze,autoF,stats,checks,encode,decode,san,applyParsed,applyAI,diff,fengshui,densMax,ROOMS,STYLES,rname,clone,regen,aiPrompt};
