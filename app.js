const $=id=>document.getElementById(id);
const KEY='mySalaryRecordsV1', SET='mySalarySettingsV1';
const defaults={daily:410,monthly:0,hours:8,holiday:2,ot1:1,ot15:1.5,ot2:2,ot3:3};
let settings={...defaults,...JSON.parse(localStorage.getItem(SET)||'{}')};
let records=JSON.parse(localStorage.getItem(KEY)||'[]');
const money=n=>'฿'+(Number(n)||0).toLocaleString('th-TH',{minimumFractionDigits:2,maximumFractionDigits:2});
const val=id=>Math.max(0,Number($(id).value)||0);
const monthNow=new Date().toISOString().slice(0,7);
$('monthPick').value=monthNow;$('date').value=new Date().toISOString().slice(0,10);
function loadSettings(){[['sDaily','daily'],['sMonthly','monthly'],['sHours','hours'],['sHoliday','holiday'],['sOt1','ot1'],['sOt15','ot15'],['sOt2','ot2'],['sOt3','ot3']].forEach(([id,k])=>$(id).value=settings[k]);$('dailyRate').value=settings.daily;$('monthlySalary').value=settings.monthly;$('holidayMultiplier').value=settings.holiday;}
function calc(r){
 const hourly=(r.payType==='monthly'?r.monthlySalary/30:r.dailyRate)/settings.hours;
 const base=r.payType==='monthly'?(r.dayType==='holiday'?0:r.monthlySalary/30):(r.dayType==='holiday'?r.dailyRate*r.holidayMultiplier:r.dailyRate);
 const ot=hourly*(r.ot1*settings.ot1+r.ot15*settings.ot15+r.ot2*settings.ot2+r.ot3*settings.ot3);
 const gross=base+ot+r.meal+r.otMeal+r.shift+r.bonus;
 return {...r,base,ot,gross,net:gross-r.deduction};
}
function save(){localStorage.setItem(KEY,JSON.stringify(records));}
function addRecord(){
 const r={id:crypto.randomUUID?crypto.randomUUID():String(Date.now()),date:$('date').value,payType:$('payType').value,dayType:$('dayType').value,hours:val('hours'),dailyRate:val('dailyRate')||settings.daily,monthlySalary:val('monthlySalary')||settings.monthly,holidayMultiplier:val('holidayMultiplier')||settings.holiday,ot1:val('ot1'),ot15:val('ot15'),ot2:val('ot2'),ot3:val('ot3'),meal:val('meal'),otMeal:val('otMeal'),shift:val('shift'),bonus:val('bonus'),deduction:val('deduction'),note:$('note').value.trim()};
 if(!r.date){alert('กรุณาเลือกวันที่');return}
 records.push(calc(r));save();render();$('note').value='';['ot1','ot15','ot2','ot3','meal','otMeal','shift','bonus','deduction'].forEach(id=>$(id).value=0);alert('บันทึกรายการแล้ว');
}
function current(){return records.filter(r=>r.date&&r.date.slice(0,7)===$('monthPick').value)}
function render(){
 const a=current(), normal=a.filter(r=>r.dayType==='normal'),hol=a.filter(r=>r.dayType==='holiday');
 const gross=a.reduce((s,r)=>s+(r.gross||0),0),ded=a.reduce((s,r)=>s+r.deduction,0),net=gross-ded;
 $('netTotal').textContent=money(net);$('grossTotal').textContent=money(gross);$('normalDays').textContent=normal.length+' วัน';$('holidayDays').textContent=hol.length+' วัน';$('workHours').textContent=a.reduce((s,r)=>s+r.hours,0)+' ชม.';
 $('recordList').innerHTML=a.length?a.slice().sort((x,y)=>y.date.localeCompare(x.date)).map(r=>`<div class="record"><div class="row"><b>${r.date} · ${r.dayType==='holiday'?'วันหยุด':'วันธรรมดา'}</b><b class="amount">${money(r.net)}</b></div><div class="muted">${r.payType==='daily'?'รายวัน':'เงินเดือน'} · ${r.hours} ชม. · OT ${(r.ot1+r.ot15+r.ot2+r.ot3)} ชม. ${r.note?'· '+escapeHtml(r.note):''}</div><div class="row" style="margin-top:7px"><span class="muted">รายรับ ${money(r.gross)} | หัก ${money(r.deduction)}</span><button class="small danger" onclick="removeRecord('${r.id}')">ลบ</button></div></div>`).join(''):'<div class="empty">ยังไม่มีรายการในเดือนนี้</div>';
 const totals={base:a.reduce((s,r)=>s+r.base,0),ot:a.reduce((s,r)=>s+r.ot,0),meal:a.reduce((s,r)=>s+r.meal,0),otMeal:a.reduce((s,r)=>s+r.otMeal,0),shift:a.reduce((s,r)=>s+r.shift,0),bonus:a.reduce((s,r)=>s+r.bonus,0)};
 $('summaryList').innerHTML=[['ค่าแรงพื้นฐาน',totals.base],['ค่า OT',totals.ot],['ค่าข้าว',totals.meal],['ค่าข้าว OT',totals.otMeal],['ค่ากะ',totals.shift],['เบี้ยขยัน/โบนัส',totals.bonus]].map(([k,v])=>`<div class="summaryline"><span>${k}</span><b>${money(v)}</b></div>`).join('');
 $('sumGross').textContent=money(gross);$('sumDeduct').textContent=money(ded);$('sumNet').textContent=money(net);
}
function escapeHtml(s){return s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
window.removeRecord=id=>{if(confirm('ลบรายการนี้หรือไม่?')){records=records.filter(r=>r.id!==id);save();render();}};
document.querySelectorAll('.tab').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('.tab').forEach(x=>x.classList.toggle('active',x===b));document.querySelectorAll('.tabpage').forEach(x=>x.classList.toggle('active',x.id===b.dataset.tab));}));
$('monthPick').addEventListener('change',render);$('saveBtn').addEventListener('click',addRecord);
$('payType').addEventListener('change',()=>{$('monthlySalary').disabled=$('payType').value!=='monthly';$('dailyRate').disabled=$('payType').value!=='daily';});
$('saveSettings').addEventListener('click',()=>{settings={daily:val('sDaily'),monthly:val('sMonthly'),hours:val('sHours')||8,holiday:val('sHoliday'),ot1:val('sOt1'),ot15:val('sOt15'),ot2:val('sOt2'),ot3:val('sOt3')};localStorage.setItem(SET,JSON.stringify(settings));loadSettings();alert('บันทึกการตั้งค่าแล้ว');});
$('exportBtn').addEventListener('click',()=>{const a=current();if(!a.length){alert('ไม่มีข้อมูลสำหรับส่งออก');return}const cols=['date','payType','dayType','hours','dailyRate','monthlySalary','base','ot1','ot15','ot2','ot3','ot','meal','otMeal','shift','bonus','gross','deduction','net','note'];const csv=[cols.join(','),...a.map(r=>cols.map(k=>'"'+String(r[k]??'').replace(/"/g,'""')+'"').join(','))].join('\r\n');const blob=new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'});const url=URL.createObjectURL(blob);const link=document.createElement('a');link.href=url;link.download='my-salary-'+$('monthPick').value+'.csv';link.click();URL.revokeObjectURL(url);});
$('clearBtn').addEventListener('click',()=>{if(confirm('ยืนยันลบข้อมูลบันทึกและการตั้งค่าทั้งหมด?')){records=[];settings={...defaults};save();localStorage.setItem(SET,JSON.stringify(settings));loadSettings();render();}});
loadSettings();$('payType').dispatchEvent(new Event('change'));render();
if('serviceWorker'in navigator && location.protocol.startsWith('http'))navigator.serviceWorker.register('./sw.js').catch(()=>{});
