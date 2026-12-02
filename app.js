(()=>{"use strict";
const D=window.DATA,API=window.API_URL,$=s=>document.querySelector(s),app=$("#app");
const LS={g(k,d){try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}},s(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const post=b=>fetch(API,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:b}).then(r=>r.text()).then(t=>{try{return JSON.parse(t)}catch(e){throw new Error("Sunucu geçerli yanıt vermedi (Apps Script adresi veya erişim ayarı hatalı olabilir)")}});
const st=()=>{const q=LS.g("ae_q",[]).length,e=$("#pend");if(e)e.textContent=q?" · Bekleyen kayıt: "+q:""};
/* Bildirim (sağ üst), yükleniyor ekranı ve sayfa geçişi */
let bc=0;
const busy=(on,t)=>{bc=Math.max(0,bc+(on?1:-1));if(on&&t)$("#bt").textContent=t;$("#busy").classList.toggle("on",bc>0)};
const toast=(m,k)=>{const d=document.createElement("div");d.className="toast "+(k||"");d.textContent=m;$("#toasts").appendChild(d);const x=()=>{d.classList.add("out");setTimeout(()=>d.remove(),950)};d.onclick=x;setTimeout(x,3000)};
const nav=(fn,t)=>{busy(1,t||"Sayfa açılıyor…");setTimeout(()=>{busy(0);fn();scrollTo({top:0,behavior:"smooth"})},300)};
document.addEventListener("touchstart",()=>{},{passive:true});
const TX={login:"Giriş yapılıyor…",adminAll:"Veriler yükleniyor…",saveTest:"Cevapların kaydediliyor…",saveMizac:"Ölçek kaydediliyor…",adminPing:"Bağlantı test ediliyor…"};
async function call(action,data,queue){const bg=action==="saveTel";if(!bg)busy(1,TX[action]||"İşleniyor…");try{return await call0(action,data,queue)}finally{if(!bg)busy(0)}}
/* Hibrit kayıt: bağlantı yoksa localStorage kuyruğuna yaz, bağlantı gelince gönder */
async function call0(action,data,queue){const b=JSON.stringify(Object.assign({action},data));
 const keep=()=>{const q=LS.g("ae_q",[]);q.push(b);LS.s("ae_q",q);st()};
 try{const r=await post(b);if(r&&r.ok===false){LS.s("ae_err",r.err||"Sunucu hatası");if(queue)keep()}return r}
 catch(e){LS.s("ae_err",String(e.message||e));if(queue){keep();return{ok:true,queued:true}}return{ok:false,err:String(e.message||"Bağlantı kurulamadı")}}}
let flushing=false;
async function flush(){const q=LS.g("ae_q",[]);if(!q.length||flushing)return;flushing=true;const rest=[];
 for(const b of q){try{const r=await post(b);if(r&&r.ok===false){LS.s("ae_err",r.err||"Sunucu hatası");rest.push(b)}}catch(e){rest.push(b)}}
 LS.s("ae_q",rest.concat(LS.g("ae_q",[]).slice(q.length)));flushing=false;st()}
addEventListener("online",flush);setInterval(flush,30000);flush();

/* Kelimeler */
const CAT=[];let cur,n=0;
D.kelime.split("\n").forEach(l=>{if(l[0]==="#"){cur={ad:l.slice(1),w:[]};CAT.push(cur)}else if(l.trim()){const p=l.split("|");cur.w.push({t:p[0],a:p[1],i:n++})}});
const ALL=CAT.reduce((a,c)=>a.concat(c.w),[]);
const UNI=ALL.filter((w,i,a)=>a.findIndex(x=>x.a===w.a)===i);
const QW=Array.from({length:20},(_,i)=>UNI[Math.floor(i*UNI.length/20)]);
let U=null,ADM=null,AD=null,MT=null,timer=null;
document.documentElement.style.setProperty("--logo","url("+window.LOGO+")");
{const fi=document.createElement("link");fi.rel="icon";fi.href=window.LOGO;document.head.appendChild(fi)}
function setHero(ar,tr){const h=$("#hero");if(!ar){h.style.display="none";return}h.style.display="";h.innerHTML=`<div><small>Mizaçtan Kelimeye</small><h1>${esc(tr)}</h1></div><p class="ar" dir="rtl" lang="ar">${ar}</p>`}

/* Sesli telaffuz: önce /assets/audio/k{n}.mp3, yoksa Web Speech (ar-SA) */
function say(w){if(MT)MT.ses++;let d=0;
 const f=()=>{if(d++)return;try{speechSynthesis.cancel();const s=new SpeechSynthesisUtterance(w.a);s.lang="ar-SA";speechSynthesis.speak(s)}catch(e){}};
 try{const a=new Audio("assets/audio/k"+(w.i+1)+".mp3");a.onerror=f;const p=a.play();if(p&&p.catch)p.catch(f)}catch(e){f()}}

function msg(t,s){setHero("مَرْحَبًا","Mizaçtan Kelimeye");app.innerHTML=`<section class="card"><h1>${esc(t)}</h1>${s?`<p>${esc(s)}</p>`:""}<button class="btn" data-a="out">Çıkış</button></section>`}
function out(){clearInterval(timer);MT=null;U=null;ADM=null;AD=null;login()}

function login(){setHero();
 document.body.classList.add("lg");app.innerHTML=`<div class="split"><section class="lf"><form class="lbox" id="lf"><h1 class="an a1">Giriş</h1><p class="hint an a2">Öğrenci kodunu ve öğretmeninden aldığın şifreyi gir.</p><label class="an a3">Öğrenci kodu<input id="k" autocomplete="off" placeholder="OGRENCI-01"></label><label class="an a4">Şifre<span class="pw"><input id="p" type="password" placeholder="Şifren"><button type="button" class="eye" id="eye">Göster</button></span></label><button class="btn an a5" id="go" type="submit">Giriş yap</button><p class="msg" id="m"></p><a href="#" class="lnk an a6" id="adm">Yönetici girişi</a></form></section><aside class="rp"><div class="rin"><img class="logo an a3" src="${window.LOGO}" alt="Safvan Anadolu İmam Hatip Lisesi"><p class="wel ar an a5" dir="rtl" lang="ar">أَهْلًا وَسَهْلًا</p><p class="hand an a6">Hoş geldiniz</p></div></aside></div>`;$("#lf").onsubmit=e=>e.preventDefault();$("#eye").onclick=()=>{const p=$("#p"),h=p.type==="password";p.type=h?"text":"password";$("#eye").textContent=h?"Gizle":"Göster"};
 $("#go").onclick=async()=>{$("#m").textContent="Bağlanılıyor…";const r=await call("login",{kod:$("#k").value.trim().toUpperCase(),pin:$("#p").value.trim()});
  if(!r.ok){$("#m").textContent=r.err||"Hata";toast("Giriş başarısız: "+(r.err||"Hata"),"err");return}toast("Giriş başarılı","ok");document.body.classList.remove("lg");U=r;nav(route)};
 $("#adm").onclick=e=>{e.preventDefault();adminLogin()}}

function route(){const f=U.faz,dny=U.grup==="DNY",done=t=>"Bu test tamamlandı. Teşekkürler!";if(f==="FAZ_0_MIZAC")return U.mizac?msg("Mizaç ölçeğini tamamladın. Teşekkürler!"):scale();if(U.grup==="HAVUZ")return msg("Şu an aktif bir sınav bulunmamaktadır.");
 if(f==="FAZ_1_ONTEST"){if(dny&&!U.mizac)return scale();return U.done.on?msg(done()):intro("on","Arapça Ön Test")}
 if(f==="FAZ_2_UYGULAMA"){if(!dny)return msg("Şu an aktif bir sınav bulunmamaktadır.");return U.mizac?modul():msg("Mizaç ölçeğin eksik; lütfen öğretmenine haber ver.")}
 if(f==="FAZ_3_SONTEST")return U.done.son?msg(done()):intro("son","Arapça Son Test");
 if(f==="FAZ_4_KALICILIK")return U.done.kal?msg(done()):intro("kal","Arapça Kalıcılık Testi");
 msg("Şu an aktif bir sınav bulunmamaktadır.")}

/* ---- 27 maddelik mizaç ölçeği ---- */
const NM=["YAPARAK","OYUN","KLASIK"];
function scale(){setHero("اِسْتِبَانَةٌ","Öğrenme Mizacı Ölçeği");
 app.innerHTML=`<section class="card"><h1>Öğrenme Mizacı Ölçeği</h1><div class="bar sticky"><i id="pb" style="width:0"></i></div><p class="hint">1 Hiç Katılmıyorum · 2 Katılmıyorum · 3 Kararsızım · 4 Katılıyorum · 5 Tamamen Katılıyorum. Tüm maddeler zorunludur.</p>${D.madde.map((t,i)=>`<fieldset class="q"><legend>${i+1}. ${esc(t)}</legend><div class="lk">${[1,2,3,4,5].map(v=>`<label><input type="radio" name="m${i}" value="${v}"><span>${v}</span></label>`).join("")}</div><div class="ends"><span>Hiç Katılmıyorum</span><span>Tamamen Katılıyorum</span></div></fieldset>`).join("")}<button class="btn" id="sv" disabled>Gönder</button></section>`;
 const upd=()=>{const c=app.querySelectorAll("input:checked").length;$("#pb").style.width=(c/27*100)+"%";$("#sv").disabled=c<27};
 app.querySelectorAll("input").forEach(i=>i.onchange=upd);
 $("#sv").onclick=()=>{const m=D.madde.map((_,i)=>+$(`input[name=m${i}]:checked`).value);
  const d=[0,9,18].map(s=>m.slice(s,s+9).reduce((a,b)=>a+b,0)),mx=Math.max.apply(null,d),tied=[0,1,2].filter(i=>d[i]===mx);
  tied.length>1?tie(tied,m,d):fin(m,d,tied[0])}}
function tie(t,m,d){setHero("سُؤَالٌ","Son bir soru");const L=["Gerçek hayattan bir görevi doğrudan uygulamayı","Puanlı ve etkileşimli bir dil oyunuyla başlamayı","Kelime listesini ve gramer kuralını incelemeyi"];
 app.innerHTML=`<section class="card"><h1>Son bir soru</h1><p>Yeni bir Arapça konuya başlarken ilk olarak hangisini seçersin?</p>${t.map(i=>`<label><input type="radio" name="t" value="${i}"> ${L[i]}</label>`).join("")}<button class="btn" id="tb" disabled>Tamam</button></section>`;
 app.querySelectorAll("input").forEach(i=>i.onchange=()=>$("#tb").disabled=false);
 $("#tb").onclick=()=>{const x=+$("input[name=t]:checked").value;d[x]++;fin(m,d,x)}}
function fin(m,d,x){const s=Array.from({length:9},(_,i)=>m.reduce((a,v,j)=>a+(D.tip[j]===i+1?v:0),0));
 const o=s.map((v,i)=>[i+1,v]).sort((a,b)=>b[1]-a[1]||a[0]-b[0]);
 call("saveMizac",{kod:U.kod,m,d,baskin:NM[x],alt:o[0][0],kanat:o[1][0]},true).then(r=>{const k=r.queued||r.ok===false;toast(k?"Ölçek cihazda saklandı, sonra gönderilecek":"Ölçek kaydedildi",k?"err":"ok")});U.mizac=NM[x];nav(route)}

/* ---- 20 soruluk test (Fisher-Yates + soru başı süre) ---- */
function intro(t,ad){setHero("اِخْتِبَارٌ",ad);app.innerHTML=`<section class="card"><h1>${ad}</h1><p>20 soru, her soru 5 puan. Soruları sırayla yanıtla; geri dönüş yoktur.</p><button class="btn" id="st">Başla</button></section>`;$("#st").onclick=()=>nav(()=>test(t),"Test hazırlanıyor…")}
function test(tur){
 const Q=QW.map(w=>({w,o:shuffle([w].concat(shuffle(UNI.filter(x=>x.a!==w.a&&x.t!==w.t)).slice(0,3)))})),R=[];let i=0,t0;
 const show=()=>{const q=Q[i];t0=performance.now();
  app.innerHTML=`<section class="card"><div class="bar"><i style="width:${i*5}%"></i></div><p class="hint">Soru ${i+1} / 20</p><h2>“${esc(q.w.t)}” Arapçada hangisidir?</h2><div class="opts">${q.o.map((x,k)=>`<button class="opt ar" dir="rtl" lang="ar" data-k="${k}">${x.a}</button>`).join("")}</div><button class="btn" id="nx" disabled>${i===19?"Bitir":"Sonraki"}</button></section>`;
  let sel=-1;app.querySelectorAll(".opt").forEach(b=>b.onclick=()=>{sel=+b.dataset.k;app.querySelectorAll(".opt").forEach(x=>x.classList.toggle("on",x===b));$("#nx").disabled=false});
  $("#nx").onclick=()=>{R.push({s:+((performance.now()-t0)/1000).toFixed(1),d:q.o[sel]===q.w?1:0,c:q.o[sel].a});i++;i<20?show():end()}};
 const end=async()=>{const puan=R.reduce((a,r)=>a+r.d*5,0),ort=+(R.reduce((a,r)=>a+r.s,0)/20).toFixed(1);
  await call("saveTest",{kod:U.kod,tur,puan,ort,s:R.map(r=>r.s),d:R.map(r=>r.d),c:R.map(r=>r.c)},true);U.done[tur]=true;st();const bek=LS.g("ae_q",[]).length;toast(bek?"Cevaplar sunucuya gönderilemedi, cihazda saklandı":"Test kaydedildi",bek?"err":"ok");LS.g("ae_q",[]).length?msg("Test tamamlandı.","Cevapların bu bilgisayarda saklandı ancak sunucuya henüz gönderilemedi. Lütfen sayfayı kapatmadan öğretmenine haber ver."):msg("Test tamamlandı. Teşekkürler!")};
 show()}

/* ---- Uygulama modülü (mizaca atanan) + sessiz telemetri ---- */
const MOD={YAPARAK:["Yaparak Yaşayarak Öğrenme","Kartı oku, sesli dinle, kendi cümlende kullan; sonra “Tamamladım” de."],OYUN:["Oyun Temelli Öğrenme","Her tamamladığın kart sana puan kazandırır."],KLASIK:["Gramer–Kelime Odaklı Çalışma","Kategorilere ayrılmış listeden kelimeleri incele ve tekrar et."]};
function modul(){const mer=U.mizac;setHero("دَرْسٌ",MOD[mer][0]);MT={t:0,ses:0,done:{}};
 app.innerHTML=`<section class="card mod-${mer}"><h1>${MOD[mer][0]}</h1><p>${MOD[mer][1]}</p><p class="hand" id="sc"></p>${CAT.map(c=>`<h2>${esc(c.ad)}</h2><div class="grid">${c.w.map(w=>`<div class="wc"><span class="tr">${esc(w.t)}</span><span class="ar" dir="rtl" lang="ar">${w.a}</span><span><button class="btn2" data-s="${w.i}">Dinle</button><button class="btn2" data-c="${w.i}">Tamamladım</button></span></div>`).join("")}</div>`).join("")}<button class="btn" data-a="out">Çıkış</button></section>`;
 const sv=()=>call("saveTel",{kod:U.kod,sure:MT.t,ses:MT.ses,yuzde:+(Object.keys(MT.done).length/ALL.length*100).toFixed(1),ilk:""},false);
 clearInterval(timer);let k=0;timer=setInterval(()=>{if(!document.hidden)MT.t++;if(++k%20===0)sv()},1000)}

/* ---- Yönetici portalı ---- */
function adminLogin(){setHero("لَوْحَةُ الْإِدَارَةِ","Yönetici Portalı");document.body.classList.remove("lg");app.innerHTML=`<section class="card narrow"><h1>Yönetici Portalı</h1><label>Şifre<input id="ap" type="password"></label><button class="btn" id="ag">Giriş</button><p class="msg" id="m"></p></section>`;
 $("#ag").onclick=async()=>{ADM=$("#ap").value;const r=await call("adminAll",{pw:ADM});if(!r.ok){$("#m").textContent=r.err||"Hata";toast("Giriş başarısız: "+(r.err||"Hata"),"err");return}AD=r;toast("Yönetici girişi başarılı","ok");nav(()=>panel("og"))}}
const same=(a,b)=>String(a)===String(b);
const T=(k,t)=>AD.testler.find(x=>same(x.kod,k)&&x.tur===t);
const FZ=["FAZ_0_MIZAC","FAZ_1_ONTEST","FAZ_2_UYGULAMA","FAZ_3_SONTEST","FAZ_4_KALICILIK"];
const TT=["on","son","kal"];
const tabOg=()=>`<h2>Öğrenci / şifre ekle</h2><label>Her satıra bir kayıt: <b>KOD ŞİFRE</b><textarea id="bulk" rows="6" placeholder="OGRENCI-01 1234&#10;OGRENCI-02 5678&#10;KONTROL-01 4321"></textarea></label><p class="hint">KONTROL ile başlayan kodlar kontrol grubu olur; diğerleri HAVUZ'da kalır, deney/kontrol ayrımını ölçekten sonra Mizaç Seçimi sekmesinden yaparsın. Kod zaten kayıtlıysa şifresi güncellenir.</p><button class="btn" data-a="add">Kaydet</button><p class="msg" id="am"></p><h2>Kayıtlı (${AD.students.length})</h2><table><tr><th>Kod<th>Şifre<th>Grup<th></tr>${AD.students.map(s=>`<tr><td>${esc(s.kod)}<td>${esc(s.pin)}<td><select data-g="${esc(s.kod)}"><option${s.grup==="DNY"?" selected":""}>DNY</option><option${s.grup==="KNT"?" selected":""}>KNT</option><option${s.grup==="HAVUZ"?" selected":""}>HAVUZ</option></select><td><button class="btn2" data-a="reset" data-k="${esc(s.kod)}">Test kilidini sıfırla</button><button class="btn2" data-a="del" data-k="${esc(s.kod)}">Sil</button></tr>`).join("")}</table>`;
const tabAn=()=>`<h2>Başarı ve süre</h2><table><tr><th>Kod<th>Grup<th>Mizaç<th>Ön<th>Son<th>Kalıcılık<th>Ort. sn</tr>${AD.students.map(s=>{const z=TT.map(t=>T(s.kod,t)),m=AD.mizac.find(x=>same(x.kod,s.kod)),o=z.filter(Boolean).map(x=>+x.ort_sure);
 return`<tr><td><a href="#" class="lnk" data-a="det" data-k="${esc(s.kod)}">${esc(s.kod)}</a><td>${esc(s.grup)}<td>${m?m.baskin:"-"}${z.map(x=>"<td>"+(x?x.puan:"-")).join("")}<td>${o.length?(o.reduce((a,b)=>a+b,0)/o.length).toFixed(1):"-"}</tr>`}).join("")}</table><div id="dt"></div><button class="btn" data-a="print">Raporu Yazdır / PDF Olarak Kaydet</button>`;
function det(k){const m=AD.mizac.find(x=>same(x.kod,k)),tl=AD.tel.find(x=>same(x.kod,k));
 let h=`<h2>Karne: ${esc(k)}</h2><p>Mizaç: ${m?`${m.baskin} (Tip ${m.alt_tip}, kanat Tip ${m.kanat_alt_tip})`:"-"} · Modül süresi: ${tl?tl.modul_sure_sn:0} sn · Ses dinleme: ${tl?tl.ses_tiklama_sayisi:0} · Tamamlanan kart: %${tl?tl.tamamlanan_kart_yuzdesi:0}</p>`;
 TT.forEach(t=>{const x=T(k,t);if(x)h+=`<h3>${t} testi — ${x.puan} puan</h3><table><tr><th>#<th>Cevap<th>D/Y<th>sn</tr>${Array.from({length:20},(_,i)=>`<tr><td>${i+1}<td class="ar">${x["q"+(i+1)+"_cevap"]}<td>${x["q"+(i+1)+"_dogru"]?"Doğru":"Yanlış"}<td>${x["q"+(i+1)+"_sure_sn"]}</tr>`).join("")}</table>`});
 $("#dt").innerHTML=h}
const tabEx=()=>`<h2>Veri dışa aktarma</h2><button class="btn" data-a="csv1">SPSS/Excel Özet CSV</button> <button class="btn" data-a="csv2">Ham Madde CSV (M1–M27)</button><p class="hint">UTF-8 BOM'lu, noktalı virgül ayraçlı dosyalar indirilir.</p>`;
const dg=()=>`<h2>Bağlantı durumu</h2><p>Bekleyen kayıt: ${LS.g("ae_q",[]).length}${LS.g("ae_err","")?" · Son hata: "+esc(LS.g("ae_err","")):""}</p><button class="btn" data-a="ping">Bağlantıyı test et</button> <button class="btn" data-a="flush">Bekleyenleri şimdi gönder</button>`;
const tabAy=()=>dg()+tabAy0();
const tabAy0=()=>`<h2>Faz kilidi</h2>${FZ.map(f=>`<label><input type="radio" name="fz" value="${f}"${AD.faz===f?" checked":""}>${f}</label>`).join("")}<button class="btn" data-a="faz">Fazı uygula</button><h2>Yönetici şifresi</h2><label>Eski şifre<input id="po" type="password"></label><label>Yeni şifre<input id="pn" type="password"></label><button class="btn" data-a="pw">Şifreyi değiştir</button><p class="msg" id="am"></p>`;
const CN=["YAPARAK","OYUN","KLASIK"];let SEL=new Set();
const seRows=()=>AD.mizac.filter(m=>AD.students.some(s=>same(s.kod,m.kod))).map(m=>{const s=AD.students.find(x=>same(x.kod,m.kod)),p=[+m.p_yaparak,+m.p_oyun,+m.p_klasik],o=p.slice().sort((a,b)=>b-a);return{kod:m.kod,grup:s.grup,baskin:m.baskin,p,tip:m.alt_tip,fark:o[0]-o[1]}});
const selUpd=()=>{const r=seRows();CN.forEach(c=>{const e=$("#sc-"+c);if(e){const n=r.filter(x=>x.baskin===c&&SEL.has(String(x.kod))).length;e.textContent=n+" / 10 seçili";e.className="cnt"+(n===10?" full":"")}});const t=$("#sc-top");if(t)t.textContent=SEL.size+" öğrenci seçili"};
const tabSe=()=>{const r=seRows(),top=AD.students.length;return`<h2>Mizaç dağılımı ve seçim</h2><p class="hint">Kayıtlı ${top} öğrenci · ölçeği tamamlayan ${r.length} · bekleyen ${top-r.length}. “Fark”, en yüksek ile ikinci puan arasındaki farktır; büyükse mizaç profili daha nettir.</p><p><b id="sc-top"></b></p><button class="btn2" data-a="suggest">Her gruptan en net 10'u öner</button><button class="btn2" data-a="clear">Seçimi temizle</button><br><button class="btn" data-a="toDNY">Seçilenleri Deney (DNY) yap</button> <button class="btn2" data-a="toKNT">Seçilenleri Kontrol (KNT) yap</button><p class="msg" id="am"></p>${CN.map(c=>{const l=r.filter(x=>x.baskin===c).sort((x,y)=>y.fark-x.fark);return`<h2>${c} <span class="cnt" id="sc-${c}"></span> <small>(${l.length} kişi)</small></h2><table><tr><th><th>Kod<th>Grup<th>Yaparak<th>Oyun<th>Klasik<th>Alt tip<th>Fark</tr>${l.map(x=>`<tr><td><input type="checkbox" data-sel="${esc(x.kod)}"${SEL.has(String(x.kod))?" checked":""}><td>${esc(x.kod)}<td>${esc(x.grup)}<td>${x.p[0]}<td>${x.p[1]}<td>${x.p[2]}<td>${x.tip}<td>${x.fark}</tr>`).join("")}</table>`}).join("")}`};
const TABS={og:["Öğrenciler",tabOg],se:["Mizaç Seçimi",tabSe],an:["Analiz ve Rapor",tabAn],ex:["Dışa Aktar",tabEx],ay:["Ayarlar",tabAy]};
function panel(t){setHero("لَوْحَةُ الْإِدَارَةِ","Yönetici Portalı");app.innerHTML=`<nav class="tabs">${Object.keys(TABS).map(k=>`<button class="tab${k===t?" on":""}" data-a="tab" data-k="${k}">${TABS[k][0]}</button>`).join("")}<button class="tab" data-a="out">Çıkış</button></nav><section class="card" id="tb">${TABS[t][1]()}</section>`;app.dataset.t=t;if(t==="se")selUpd()}
async function reload(t,m){const r=await call("adminAll",{pw:ADM});if(r.ok)AD=r;panel(t);if(m){if($("#am"))$("#am").textContent=m;toast(m,/hata|geçersiz|en az|gönderilemedi/i.test(m)?"err":"ok")}}
const csv=rows=>"\uFEFF"+rows.map(r=>r.map(v=>`"${String(v==null?"":v).replace(/"/g,'""')}"`).join(";")).join("\r\n");
function dl(name,text){const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([text],{type:"text/csv;charset=utf-8"}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
function csvSum(){const hd=["ogrenci_kodu","grup","sinif","p_yaparak","p_oyun","p_klasik","baskin_merkez","alt_tip","kanat_alt_tip","on_puan","son_puan","kal_puan","ort_soru_suresi_sn"];
 TT.forEach(t=>{for(let i=1;i<=20;i++)hd.push(`${t}_q${i}_sure_sn`)});
 const rows=AD.students.map(s=>{const m=AD.mizac.find(x=>same(x.kod,s.kod))||{},z=TT.map(t=>T(s.kod,t)),o=z.filter(Boolean).map(x=>+x.ort_sure);
  const r=[s.kod,s.grup,s.sinif,m.p_yaparak,m.p_oyun,m.p_klasik,m.baskin,m.alt_tip,m.kanat_alt_tip].concat(z.map(x=>x?x.puan:""),[o.length?(o.reduce((a,b)=>a+b,0)/o.length).toFixed(1):""]);
  z.forEach(x=>{for(let i=1;i<=20;i++)r.push(x?x["q"+i+"_sure_sn"]:"")});return r});
 dl("ozet_spss.csv",csv([hd].concat(rows)))}
function csvRaw(){const hd=["ogrenci_kodu"].concat(D.madde.map((_,i)=>"M"+(i+1)));
 dl("ham_madde.csv",csv([hd].concat(AD.mizac.map(m=>[m.kod].concat(D.madde.map((_,i)=>m["M"+(i+1)]))))))}

app.onclick=async e=>{const b=e.target.closest("[data-a],[data-s],[data-c]");if(!b)return;const d=b.dataset;
 if(d.s!==undefined)return say(ALL[+d.s]);
 if(d.c!==undefined){MT.done[d.c]=1;b.classList.add("ok");b.textContent="Tamamlandı";const sc=$("#sc");if(sc&&U.mizac==="OYUN")sc.textContent="Puan: "+Object.keys(MT.done).length*10;return}
 const a=d.a;if(a==="out")return out();
 if(a==="det"){e.preventDefault();return det(d.k)}
 if(!AD)return;
 if(a==="tab")return nav(()=>panel(d.k));
 if(a==="clear"){SEL=new Set();return panel("se")}
 if(a==="suggest"){SEL=new Set();CN.forEach(c=>seRows().filter(x=>x.baskin===c).sort((x,y)=>y.fark-x.fark).slice(0,10).forEach(x=>SEL.add(String(x.kod))));toast("Her gruptan en net 10 öğrenci önerildi","ok");return panel("se")}
 if(a==="toDNY"||a==="toKNT"){const g=a==="toDNY"?"DNY":"KNT",l=[...SEL];if(!l.length){toast("Önce öğrenci seç","err");return}const c=CN.map(k=>k+": "+seRows().filter(x=>SEL.has(String(x.kod))&&x.baskin===k).length).join(", ");if(!confirm(l.length+" öğrenci "+g+" grubuna alınacak ("+c+"). Onaylıyor musun?"))return;const r=await call("adminGrupToplu",{pw:ADM,list:l,grup:g});return reload("se",r.ok?r.guncellenen+" öğrenci "+g+" grubuna alındı.":r.err)}
 if(a==="print")return nav(()=>{window.print();toast("Yazdırma penceresi açıldı. PDF olarak kaydedebilirsiniz.","ok")},"Rapor hazırlanıyor…");
 if(a==="csv1"){csvSum();return toast("Özet CSV indirildi","ok")}if(a==="csv2"){csvRaw();return toast("Ham madde CSV indirildi","ok")}
 if(a==="flush"){busy(1,"Kayıtlar gönderiliyor…");await flush();busy(0);const n=LS.g("ae_q",[]).length;return reload("ay",n?n+" kayıt hâlâ gönderilemedi.":"Bekleyen tüm kayıtlar gönderildi.")}
 if(a==="ping"){toast("Bağlantı test ediliyor…");const p=await call("adminPing",{pw:ADM});toast(p.ok?"Bağlantı başarılı":"Bağlantı başarısız: "+(p.err||""),p.ok?"ok":"err");$("#am").textContent=p.ok?`Bağlantı tamam. E-Tablo: ${p.tablo} · Kod sürümü: ${p.surum} · Sekmeler: ${p.sekmeler.join(", ")}`:p.err;return}
 let r;
 if(a==="add"){const list=$("#bulk").value.split("\n").map(l=>l.trim().split(/[\s,;]+/)).filter(x=>x[0]).map(x=>{const kod=x[0].toUpperCase();return{kod,pin:x[1]||"",grup:/^KONTROL/.test(kod)?"KNT":"HAVUZ"}});
  r=await call("adminAdd",{pw:ADM,list});return reload("og",r.ok?`${r.eklenen} yeni, ${r.guncellenen} güncellenen kayıt.`:r.err)}
 if(a==="del"&&confirm("Öğrenci ve tüm verileri silinsin mi?")){await call("adminDel",{pw:ADM,kod:d.k});return reload("og")}
 if(a==="reset"&&confirm("Bu öğrencinin test kilitleri sıfırlansın mı?")){await call("adminReset",{pw:ADM,kod:d.k});return reload("og")}
 if(a==="faz"){const f=$("input[name=fz]:checked");if(!f)return;r=await call("adminFaz",{pw:ADM,faz:f.value});return reload("ay",r.ok?"Faz güncellendi.":r.err)}
 if(a==="pw"){const y=$("#pn").value;if(y.length<6){$("#am").textContent="Yeni şifre en az 6 karakter olmalı.";toast("Yeni şifre en az 6 karakter olmalı","err");return}
  r=await call("adminPw",{pw:$("#po").value,yeni:y});if(r.ok)ADM=y;$("#am").textContent=r.ok?"Şifre değiştirildi.":r.err;toast(r.ok?"Şifre değiştirildi":(r.err||"Hata"),r.ok?"ok":"err")}};
app.onchange=async e=>{const sl=e.target.dataset&&e.target.dataset.sel;if(sl!==undefined){e.target.checked?SEL.add(sl):SEL.delete(sl);return selUpd()}const g=e.target.dataset&&e.target.dataset.g;if(g&&AD){const r=await call("adminGrup",{pw:ADM,kod:g,grup:e.target.value});toast(r.ok?"Grup güncellendi":"Grup güncellenemedi",r.ok?"ok":"err")}};
login();
})();
