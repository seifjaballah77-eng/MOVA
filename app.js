const $=s=>document.querySelector(s);const $$=s=>[...document.querySelectorAll(s)];
const year=new Date().getFullYear();
const events=[
 {id:"new-year",name:"رأس السنة الميلادية",category:"عالمية",date:new Date(year+1,0,1),symbol:"✧",description:"بداية جديدة، وأمنيات كثيرة تنتظر أن تتحقق."},
 {id:"independence-tn",name:"عيد الاستقلال التونسي",category:"وطنية",date:new Date(year+1,2,20),symbol:"⚑",description:"ذكرى وطنية نحتفي فيها بالحرية والانتماء."},
 {id:"mothers-day",name:"عيد الأم",category:"عالمية",date:new Date(year+1,2,21),symbol:"♡",description:"لحظة جميلة لنقول شكرًا لمن يمنحنا الحب."},
 {id:"earth-day",name:"يوم الأرض",category:"عالمية",date:new Date(year+1,3,22),symbol:"◎",description:"يوم نتذكر فيه مسؤوليتنا تجاه كوكبنا."},
 {id:"labour-day",name:"عيد العمال",category:"عالمية",date:new Date(year+1,4,1),symbol:"◇",description:"تحية لكل من يصنع فرقًا بعمله."},
 {id:"republic-tn",name:"عيد الجمهورية التونسية",category:"وطنية",date:new Date(year+1,6,25),symbol:"⚑",description:"مناسبة وطنية تونسية."},
 {id:"birthday",name:"يوم ميلادك",category:"شخصية",date:new Date(year+1,8,15),symbol:"✿",description:"عام جديد من الحكايات والذكريات."},
 {id:"halloween",name:"Halloween",category:"عالمية",date:new Date(year+1,9,31),symbol:"☾",description:"أجواء خريفية مليئة بالمرح."}
];
let customEvents=JSON.parse(localStorage.getItem("mova-custom")||"[]").map(e=>({...e,date:new Date(e.date)}));
let saved=new Set(JSON.parse(localStorage.getItem("mova-saved")||"[]"));let activeCategory="الكل";let listMode=false;
const allEvents=()=>[...events,...customEvents].filter(e=>e.date>new Date()).sort((a,b)=>a.date-b.date);
const fmtDate=d=>new Intl.DateTimeFormat(document.documentElement.lang==="ar"?"ar-TN":"fr-FR",{day:"numeric",month:"long",year:"numeric"}).format(d);
const remaining=d=>Math.max(0,d-new Date());
function timeParts(d){let n=remaining(d),days=Math.floor(n/86400000),hours=Math.floor(n%86400000/3600000),mins=Math.floor(n%3600000/60000),secs=Math.floor(n%60000/1000);return {days,hours,mins,secs};}
function renderHero(){let e=allEvents()[0];if(!e)return;$("#heroTitle").textContent=e.name;$("#heroDescription").textContent=e.description||"لحظة تستحق الانتظار.";$("#heroDate").textContent=fmtDate(e.date);$("#heroSave").textContent=saved.has(e.id)?"♥ محفوظ":"♡ حفظ";$("#heroSave").dataset.id=e.id;updateHeroTimer();}
function updateHeroTimer(){let e=allEvents()[0];if(!e)return;let t=timeParts(e.date);$("#days").textContent=String(t.days).padStart(2,"0");$("#hours").textContent=String(t.hours).padStart(2,"0");$("#minutes").textContent=String(t.mins).padStart(2,"0");$("#seconds").textContent=String(t.secs).padStart(2,"0");}
function renderCards(){let list=allEvents().filter(e=>activeCategory==="الكل"||e.category===activeCategory);$("#eventGrid").classList.toggle("list-view",listMode);$("#eventGrid").innerHTML=list.length?list.map(e=>{let t=timeParts(e.date);return `<article class="event-card" style="--event-glow:${e.category==="دينية"?"rgba(129,151,128,.2)":"rgba(216,189,134,.14")}"><div class="event-card-top"><span class="event-symbol">${e.symbol||"✦"}</span><span class="event-category">${e.category}</span><button class="save-event ${saved.has(e.id)?"saved":""}" data-save="${e.id}" aria-label="حفظ ${e.name}">${saved.has(e.id)?"♥":"♡"}</button></div><h3>${escapeHtml(e.name)}</h3><div class="event-date">${fmtDate(e.date)}</div><div class="event-timer">${t.days} <span>يوم</span> · ${String(t.hours).padStart(2,"0")}:${String(t.mins).padStart(2,"0")}:${String(t.secs).padStart(2,"0")}</div></article>`}).join(""):'<div class="empty-state">لا توجد مناسبات في هذا التصنيف حاليًا.</div>';$$("[data-save]").forEach(b=>b.addEventListener("click",()=>toggleSave(b.dataset.save)));}
function renderSaved(){let items=allEvents().filter(e=>saved.has(e.id));$("#savedEmpty").style.display=items.length?"none":"flex";$("#savedList").innerHTML=items.map(e=>`<span class="saved-item">${escapeHtml(e.name)} · ${fmtDate(e.date)}</span>`).join("");}
function toggleSave(id){saved.has(id)?saved.delete(id):saved.add(id);localStorage.setItem("mova-saved",JSON.stringify([...saved]));renderHero();renderCards();renderSaved();}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function renderCalendar(){let now=new Date(),y=now.getFullYear(),m=now.getMonth(),first=new Date(y,m,1).getDay(),days=new Date(y,m+1,0).getDate();$("#calendarMonth").textContent=new Intl.DateTimeFormat("ar-TN",{month:"long",year:"numeric"}).format(now);let html="";for(let i=0;i<first;i++)html+="<span></span>";for(let d=1;d<=days;d++){let today=d===now.getDate(),has=allEvents().some(e=>e.date.getFullYear()===y&&e.date.getMonth()===m&&e.date.getDate()===d);html+=`<span class="${today?"today":""} ${has?"has-event":""}">${d}</span>`;}$("#calendarDays").innerHTML=html;}
function openCreate(){$("#createDialog").showModal();}
$("#categoryList").addEventListener("click",e=>{let b=e.target.closest("[data-category]");if(!b)return;activeCategory=b.dataset.category;$$(".category").forEach(x=>x.classList.toggle("active",x===b));renderCards();});
$$("[data-view]").forEach(b=>b.addEventListener("click",()=>{listMode=b.dataset.view==="list";$$("[data-view]").forEach(x=>x.classList.toggle("selected",x===b));renderCards();}));
$("#heroSave").addEventListener("click",()=>toggleSave($("#heroSave").dataset.id));
$("#heroExplore").addEventListener("click",()=>$("#discover").scrollIntoView({behavior:"smooth"}));
$("#createOpen").addEventListener("click",openCreate);$("#mobileCreate").addEventListener("click",openCreate);
$("#createForm").addEventListener("submit",e=>{e.preventDefault();let name=$("#customName").value.trim(),date=$("#customDate").value;if(!name||!date)return;let d=new Date(date);if(d<=new Date()){alert("اختر تاريخًا في المستقبل.");return;}customEvents.push({id:"custom-"+Date.now(),name,category:$("#customCategory").value,date:d,description:$("#customDescription").value.trim()});localStorage.setItem("mova-custom",JSON.stringify(customEvents));$("#createDialog").close();e.target.reset();renderAll();});
$("#searchToggle").addEventListener("click",()=>{$("#searchOverlay").classList.add("open");$("#searchOverlay").setAttribute("aria-hidden","false");$("#searchInput").focus();});
$("#searchClose").addEventListener("click",()=>{$("#searchOverlay").classList.remove("open");$("#searchOverlay").setAttribute("aria-hidden","true");});
$("#searchOverlay").addEventListener("click",e=>{if(e.target===$("#searchOverlay"))$("#searchClose").click();});
$("#searchInput").addEventListener("input",e=>{let q=e.target.value.trim().toLowerCase();$("#eventGrid").innerHTML=allEvents().filter(x=>x.name.toLowerCase().includes(q)||x.category.toLowerCase().includes(q)).map(x=>`<article class="event-card"><div class="event-symbol">${x.symbol||"✦"}</div><h3>${escapeHtml(x.name)}</h3><div class="event-date">${fmtDate(x.date)}</div></article>`).join("")||'<p class="subheading">لم نعثر على مناسبة بهذا الاسم.</p>';});
$("#themeToggle").addEventListener("click",()=>{document.body.classList.toggle("light");localStorage.setItem("mova-theme",document.body.classList.contains("light")?"light":"dark");});
if(localStorage.getItem("mova-theme")==="light")document.body.classList.add("light");
$("#todayLabel").textContent=new Intl.DateTimeFormat("ar-TN",{weekday:"long",day:"numeric",month:"long"}).format(new Date());
function renderAll(){renderHero();renderCards();renderSaved();renderCalendar();}
renderAll();setInterval(()=>{updateHeroTimer();renderCards();},1000);

// MOVA calendar-aware countdown: complete calendar months, then remaining days and clock time.
function timeParts(target){
  const now=new Date(), end=new Date(target);
  if(end<=now)return {months:0,days:0,hours:0,mins:0,secs:0};
  const monthIndex=d=>d.getFullYear()*12+d.getMonth();
  const atMonth=(base,offset)=>{
    const d=new Date(base), day=d.getDate();
    d.setDate(1); d.setMonth(d.getMonth()+offset);
    const last=new Date(d.getFullYear(),d.getMonth()+1,0).getDate();
    d.setDate(Math.min(day,last));
    return d;
  };
  let months=monthIndex(end)-monthIndex(now);
  while(months>0 && atMonth(now,months)>end) months--;
  let remainder=end-atMonth(now,months);
  const days=Math.floor(remainder/86400000); remainder-=days*86400000;
  const hours=Math.floor(remainder/3600000); remainder-=hours*3600000;
  const mins=Math.floor(remainder/60000); remainder-=mins*60000;
  const secs=Math.floor(remainder/1000);
  return {months,days,hours,mins,secs};
}
function updateHeroTimer(){
  const e=allEvents()[0]; if(!e)return;
  const t=timeParts(e.date);
  $("#months").textContent=String(t.months).padStart(2,"0");
  $("#days").textContent=String(t.days).padStart(2,"0");
  $("#hours").textContent=String(t.hours).padStart(2,"0");
  $("#minutes").textContent=String(t.mins).padStart(2,"0");
  $("#seconds").textContent=String(t.secs).padStart(2,"0");
}
function renderCards(){
  const list=allEvents().filter(e=>activeCategory==="الكل"||e.category===activeCategory);
  $("#eventGrid").classList.toggle("list-view",listMode);
  $("#eventGrid").innerHTML=list.length?list.map(e=>{
    const t=timeParts(e.date);
    return `<article class="event-card" style="--event-glow:${e.category==="دينية"?"rgba(129,151,128,.2)":"rgba(216,189,134,.14)"}">
      <div class="event-card-top"><span class="event-symbol">${e.symbol||"✦"}</span><span class="event-category">${e.category}</span><button class="save-event ${saved.has(e.id)?"saved":""}" data-save="${e.id}" aria-label="حفظ ${escapeHtml(e.name)}">${saved.has(e.id)?"♥":"♡"}</button></div>
      <h3>${escapeHtml(e.name)}</h3><div class="event-date">${fmtDate(e.date)}</div>
      <div class="event-timer"><span>${t.months} شهر</span> · <span>${t.days} يوم</span> · ${String(t.hours).padStart(2,"0")}:${String(t.mins).padStart(2,"0")}:${String(t.secs).padStart(2,"0")}</div>
    </article>`;
  }).join(""):'<div class="empty-state">لا توجد مناسبات في هذا التصنيف حاليًا.</div>';
  $$("[data-save]").forEach(b=>b.addEventListener("click",()=>toggleSave(b.dataset.save)));
}

let activeDetailEvent=null;
function eventUrl(e){const base=location.href.split("#")[0];const params=new URLSearchParams({name:e.name,date:new Date(e.date).toISOString(),category:e.category||"شخصية",description:e.description||"",symbol:e.symbol||"✦"});return base+"#/event/"+encodeURIComponent(e.id)+"?"+params.toString();}
function routeEvent(){const m=location.hash.match(/^#\/event\/([^?]+)/);if(!m)return null;const id=decodeURIComponent(m[1]);const known=allEvents().find(e=>e.id===id);if(known)return known;const p=new URLSearchParams(location.hash.split("?")[1]||"");const name=p.get("name"),date=p.get("date");return name&&date&&!isNaN(new Date(date))?{id,name,date:new Date(date),category:p.get("category")||"شخصية",description:p.get("description")||"",symbol:p.get("symbol")||"✦"}:null;}
function openEvent(e){location.hash="/event/"+encodeURIComponent(e.id)+"?"+new URLSearchParams({name:e.name,date:new Date(e.date).toISOString(),category:e.category||"شخصية",description:e.description||"",symbol:e.symbol||"✦"}).toString();}
function detailTick(){if(!activeDetailEvent)return;const t=timeParts(activeDetailEvent.date);for(const [id,v] of Object.entries({detailMonths:t.months,detailDays:t.days,detailHours:t.hours,detailMinutes:t.mins,detailSeconds:t.secs}))$("#"+id).textContent=String(v).padStart(2,"0");}
function showDetail(e){activeDetailEvent=e;document.body.classList.add("event-open");$("#eventDetail").hidden=false;$("#detailTitle").textContent=e.name;$("#detailDescription").textContent=e.description||"لحظة تستحق الانتظار.";$("#detailCategory").textContent=e.category||"مناسبة";$("#detailDate").textContent=fmtDate(new Date(e.date));$("#detailSymbol").textContent=e.symbol||"✦";$("#detailSave").textContent=saved.has(e.id)?"♥ محفوظة":"♡ حفظ المناسبة";document.title=e.name+" — MOVA";detailTick();}
function syncEventRoute(){const e=routeEvent();if(e)showDetail(e);else{activeDetailEvent=null;$("#eventDetail").hidden=true;document.body.classList.remove("event-open");document.title="MOVA — Every moment matters";}}
function renderCards(){
 const list=allEvents().filter(e=>activeCategory==="الكل"||e.category===activeCategory);$("#eventGrid").classList.toggle("list-view",listMode);
 $("#eventGrid").innerHTML=list.length?list.map(e=>{const t=timeParts(e.date);return `<article class="event-card"><div class="event-card-top"><span class="event-symbol">${escapeHtml(e.symbol||"✦")}</span><span class="event-category">${escapeHtml(e.category)}</span><button class="save-event ${saved.has(e.id)?"saved":""}" data-save="${escapeHtml(e.id)}">${saved.has(e.id)?"♥":"♡"}</button></div><h3>${escapeHtml(e.name)}</h3><div class="event-date">${fmtDate(e.date)}</div><div class="event-timer"><span>${t.months} شهر</span> · <span>${t.days} يوم</span> · ${String(t.hours).padStart(2,"0")}:${String(t.mins).padStart(2,"0")}:${String(t.secs).padStart(2,"0")}</div><a class="event-open-link" href="${eventUrl(e)}" data-open-event="${escapeHtml(e.id)}">فتح صفحة المناسبة ←</a></article>`;}).join(""):'<div class="empty-state">لا توجد مناسبات في هذا التصنيف حاليًا.</div>';
 $$("[data-save]").forEach(b=>b.addEventListener("click",()=>toggleSave(b.dataset.save)));
 $$("[data-open-event]").forEach(a=>a.addEventListener("click",ev=>{ev.preventDefault();const e=allEvents().find(x=>x.id===a.dataset.openEvent);if(e)openEvent(e);}));
}
$("#heroExplore").addEventListener("click",()=>{const e=allEvents()[0];if(e)openEvent(e);});
$("#detailBack").addEventListener("click",()=>{location.hash="home";});
$("#detailSave").addEventListener("click",()=>{if(activeDetailEvent){toggleSave(activeDetailEvent.id);$("#detailSave").textContent=saved.has(activeDetailEvent.id)?"♥ محفوظة":"♡ حفظ المناسبة";}});
$("#detailShare").addEventListener("click",async()=>{if(!activeDetailEvent)return;const url=eventUrl(activeDetailEvent);try{await navigator.clipboard.writeText(url);$("#detailLinkHint").textContent="تم نسخ الرابط، يمكنك مشاركته الآن.";}catch(e){$("#detailLinkHint").textContent=url;}});
window.addEventListener("hashchange",syncEventRoute);syncEventRoute();setInterval(detailTick,1000);
