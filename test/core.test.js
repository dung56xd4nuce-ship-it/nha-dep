const fs=require('fs'),vm=require('vm');const src=fs.readFileSync(__dirname+'/../app/data.js','utf8')+fs.readFileSync(__dirname+'/../app/core.js','utf8');
const m={exports:{}};vm.runInNewContext(src,{module:m,TextEncoder,TextDecoder,CompressionStream,DecompressionStream,Blob,btoa,atob,console,Uint8Array});const E=m.exports;
let bad=0,cnt=0;const lines={};
for(const w of[3.5,4,4.5,5,6,7,8,10,12,15])for(const d of[9,12,16,20,25])for(const floors of[1,2,3,5])for(const beds of[2,4])for(const x of[{},{gara:1},{shop:1,tmay:1}]){
 const sl=w>=10?1.5:0;const D=E.newDesign({w,d,sf:d>=14?2:0,sb:d>=14?1:0,sl,sr:sl,floors,beds,gieng:d>=15?1:0,...x});const S=E.stats(D);cnt++;
 const c=E.checks(D,S).filter(c=>c.l===2&&!/Mật độ/.test(c.t));if(c.length){bad++;c.forEach(q=>{const k=q.t.replace(/\d+/g,'#');(lines[k]??=[]).push([w,d,floors,beds,JSON.stringify(x)].join(' '))});}
 for(const A of S.As)A.rs.forEach((r,i)=>{E.autoF(A,i);if(r.w<.6||r.d<.6||!(A.area[i]>0))(lines['zero '+r.t]??=[]).push([w,d,floors,beds,JSON.stringify(x)].join(' '))});
}
console.log(cnt,'cấu hình, lỗi:',bad);for(const k in lines)console.log(k,lines[k].length,lines[k].slice(0,3));
for(const t of['Nhà phố 5x20m 3 tầng 4 phòng ngủ có gara, phòng thờ, giếng trời, mái Thái, hướng Đông Nam, sơn màu kem','đất 100m2 mặt tiền 5m xây 1 trệt 2 lầu kiểu tân cổ điển, không cần thang máy','biệt thự 12 x 18 hai tầng 1 tum hiện đại ốp gỗ tường trắng cửa đen','nhà cấp 4 mái nhật 8x15 3pn mái ngói xám, gia chủ sinh năm 1993'])console.log(JSON.stringify(E.parse(t)));
const D=E.newDesign({});for(const t of['thêm 1 tầng','bỏ phòng thờ','đổi tường sang màu xanh rêu','mái thái ngói đỏ','sàn G09','lan can kính'])console.log(t,JSON.stringify(E.parse(t,D)));
(async()=>{const c=await E.encode(D);const Q=await E.decode('https://x/#d='+c);console.log('mã',c.length,JSON.stringify(Q)===JSON.stringify(E.san(D)),E.diff(D,Q));console.log(E.fengshui(1993,true).nm,E.fengshui(1993,false).nm);const s=E.stats(D);console.log('GFA',s.gfa,s.per,'ty',s.cost/1e9);console.log(E.checks(D,s))})();
if(Object.keys(lines).some(k=>k.startsWith('zero')))process.exitCode=1;
