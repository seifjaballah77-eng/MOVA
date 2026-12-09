const $=s=>document.querySelector(s);const $$=s=>[...document.querySelectorAll(s)];
const year=new Date().getFullYear();
let chosenCountry=JSON.parse(localStorage.getItem("mova-country")||"null");
const events=[
 {id:"new-year",name:"رأس السنة الميلادية",category:"عالمية",date:new Date(year+1,0,1),symbol:"✧",description:"بداية جديدة، وأمنيات كثيرة تنتظر أن تتحقق."},
 {id:"independence-tn",name:"عيد الاستقلال التونسي",category:"وطنية",date:new Date(year+1,2,20),symbol:"⚑",description:"ذكرى وطنية نحتفي فيها بالحرية والانتماء."},
 {id:"mothers-day",name:"عيد الأم",category:"عالمية",date:new Date(year+1,2,21),symbol:"♡",description:"لحظة جميلة لنقول شكرًا لمن يمنحنا الحب."},
 {id:"earth-day",name:"يوم الأرض",category:"عالمية",date:new Date(year+1,3,22),symbol:"◎",description:"يوم نتذكر فيه مسؤوليتنا تجاه كوكبنا."},
 {id:"labour-day",name:"عيد العمال",category:"عالمية",date:new Date(year+1,4,1),symbol:"◇",description:"تحية لكل من يصنع فرقًا بعمله."},
 {id:"republic-tn",name:"عيد الجمهورية التونسية",category:"وطنية",date:new Date(year+1,6,25),symbol:"⚑",description:"مناسبة وطنية تونسية."},
 {id:"halloween",name:"Halloween",category:"عالمية",date:new Date(year+1,9,31),symbol:"☾",description:"أجواء خريفية مليئة بالمرح."}
];
let customEvents=JSON.parse(localStorage.getItem("mova-custom")||"[]").map(e=>({...e,date:new Date(e.date)}));
let saved=new Set(JSON.parse(localStorage.getItem("mova-saved")||"[]"));let activeCategory="الكل";let listMode=false;
const BIRTHDAY_KEY="mova-birthday";
function getBirthdayDate(){
 const raw=localStorage.getItem(BIRTHDAY_KEY);if(!raw)return null;
 const m=String(raw).match(/^(\d{4})-(\d{2})-(\d{2})$/);if(!m)return null;
 const y=Number(m[1]),mo=Number(m[2])-1,d=Number(m[3]),check=new Date(y,mo,d);
 return check.getFullYear()===y&&check.getMonth()===mo&&check.getDate()===d?{month:mo,day:d,raw}:null;
}
function nextBirthday(){
 const birth=getBirthdayDate();if(!birth)return null;
 const now=new Date();let y=now.getFullYear();
 const makeDate=year=>new Date(year,birth.month,Math.min(birth.day,new Date(year,birth.month+1,0).getDate()));
 let next=makeDate(y);const todayStart=new Date(now.getFullYear(),now.getMonth(),now.getDate());if(next<todayStart)next=makeDate(y+1);return next;
}
function birthdayEvent(){
 const date=nextBirthday();return date?{id:"birthday",name:"يوم ميلادك",category:"شخصية",date,symbol:"✿",description:"عام جديد من الحكايات والذكريات."}:null;
}
const allEvents=()=>{const birthday=birthdayEvent();return [...events,...customEvents,...(birthday?[birthday]:[])].filter(e=>e.id==="birthday"||e.date>new Date()).filter(e=>e.category!=="وطنية"||(chosenCountry&&String(e.id).startsWith("country-"+chosenCountry[0]+"-"))).sort((a,b)=>a.date-b.date);};
const fmtDate=d=>new Intl.DateTimeFormat(document.documentElement.lang==="ar"?"ar-TN":"fr-FR",{day:"numeric",month:"long",year:"numeric"}).format(d);
const remaining=d=>Math.max(0,d-new Date());
function timeParts(target){
 const end=new Date(target),now=new Date();
 if(!Number.isFinite(end.getTime())||end<=now)return {months:0,days:0,hours:0,mins:0,secs:0};
 const monthIndex=d=>d.getFullYear()*12+d.getMonth();
 const addMonths=(base,count)=>{
  const d=new Date(base),day=d.getDate();
  d.setDate(1);d.setMonth(d.getMonth()+count);
  const last=new Date(d.getFullYear(),d.getMonth()+1,0).getDate();
  d.setDate(Math.min(day,last));return d;
 };
 let months=monthIndex(end)-monthIndex(now);
 while(months>0&&addMonths(now,months)>end)months--;
 const afterMonths=addMonths(now,months);
 let rest=Math.max(0,end-afterMonths);
 const days=Math.floor(rest/86400000);rest-=days*86400000;
 const hours=Math.floor(rest/3600000);rest-=hours*3600000;
 const mins=Math.floor(rest/60000);rest-=mins*60000;
 const secs=Math.floor(rest/1000);
 return {months,days,hours,mins,secs};
}
function renderHero(){let e=allEvents()[0];if(!e)return;$("#heroTitle").textContent=e.name;$("#heroDescription").textContent=e.description||"لحظة تستحق الانتظار.";$("#heroDate").textContent=fmtDate(e.date);$("#heroSave").textContent=saved.has(e.id)?"♥ محفوظ":"♡ حفظ";$("#heroSave").dataset.id=e.id;updateHeroTimer();}
function updateHeroTimer(){
 const e=allEvents()[0];if(!e)return;
 const t=timeParts(e.date);
 const values={months:t.months,days:t.days,hours:t.hours,minutes:t.mins,seconds:t.secs};
 Object.entries(values).forEach(([id,value])=>{const node=document.getElementById(id);if(node)node.textContent=String(value).padStart(2,"0")});
}
function renderCards(){let list=allEvents().filter(e=>activeCategory==="الكل"||e.category===activeCategory);$("#eventGrid").classList.toggle("list-view",listMode);$("#eventGrid").innerHTML=list.length?list.map(e=>{let t=timeParts(e.date);return `<article class="event-card" style="--event-glow:${e.category==="دينية"?"rgba(129,151,128,.2)":"rgba(216,189,134,.14)"}"><div class="event-card-top"><span class="event-symbol">${e.symbol||"✦"}</span><span class="event-category">${e.category}</span><button class="save-event ${saved.has(e.id)?"saved":""}" data-save="${e.id}" aria-label="حفظ ${e.name}">${saved.has(e.id)?"♥":"♡"}</button></div><h3>${escapeHtml(e.name)}</h3><div class="event-date">${fmtDate(e.date)}</div><div class="event-timer">${t.days} <span>يوم</span> · ${String(t.hours).padStart(2,"0")}:${String(t.mins).padStart(2,"0")}:${String(t.secs).padStart(2,"0")}</div></article>`}).join(""):'<div class="empty-state">لا توجد مناسبات في هذا التصنيف حاليًا.</div>';$$("[data-save]").forEach(b=>b.addEventListener("click",()=>toggleSave(b.dataset.save)));}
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
renderAll();setInterval(()=>{updateHeroTimer();renderCards();},1000);setInterval(()=>{const e=allEvents()[0];if(e)updateHeroMilliseconds(e.date);},37);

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
  updateHeroMilliseconds(e.date);
}
function updateHeroMilliseconds(target){
  const node=$("#milliseconds"); if(!node)return;
  const end=new Date(target).getTime();
  const left=Number.isFinite(end)?Math.max(0,end-Date.now()):0;
  node.textContent=String(Math.floor(left%1000)).padStart(3,"0");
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
$("#railCreate")?.addEventListener("click",openCreate);
$(".rail-link[href^='#']").forEach(link=>link.addEventListener("click",()=>{$(".rail-link[href^='#']").forEach(x=>x.classList.toggle("active",x===link));}));
window.addEventListener("wheel",e=>{
 if(e.ctrlKey||e.target.closest("dialog,.country-card,.search-box"))return;
 const detail=$("#eventDetail");
 if(detail&&!detail.hidden){detail.scrollTop+=e.deltaY;e.preventDefault();return;}
 window.scrollBy({top:e.deltaY,left:0,behavior:"auto"});e.preventDefault();
},{passive:false});
$("#heroExplore").addEventListener("click",()=>{const e=allEvents()[0];if(e)openEvent(e);});
$("#detailBack").addEventListener("click",()=>{location.hash="home";});
$("#detailSave").addEventListener("click",()=>{if(activeDetailEvent){toggleSave(activeDetailEvent.id);$("#detailSave").textContent=saved.has(activeDetailEvent.id)?"♥ محفوظة":"♡ حفظ المناسبة";}});
$("#detailShare").addEventListener("click",async()=>{if(!activeDetailEvent)return;const url=eventUrl(activeDetailEvent);try{await navigator.clipboard.writeText(url);$("#detailLinkHint").textContent="تم نسخ الرابط، يمكنك مشاركته الآن.";}catch(e){$("#detailLinkHint").textContent=url;}});
window.addEventListener("hashchange",syncEventRoute);syncEventRoute();setInterval(detailTick,1000);

/* MOVA country setup + reliable timer refresh */
const MOVA_COUNTRIES=[
["TN","تونس","Tunisia","Tunisie","ar","🇹🇳","20-3|عيد الاستقلال|⚑;25-7|عيد الجمهورية|🇹🇳;17-12|عيد الثورة|✊"],["DZ","الجزائر","Algeria","Algérie","ar","🇩🇿","5-7|عيد الاستقلال|🇩🇿;1-11|ذكرى الثورة|✊"],["MA","المغرب","Morocco","Maroc","ar","🇲🇦","30-7|عيد العرش|👑;18-11|عيد الاستقلال|🇲🇦;14-1|رأس السنة الأمازيغية|🌿"],["EG","مصر","Egypt","Égypte","ar","🇪🇬","23-7|عيد الثورة|🇪🇬;25-4|تحرير سيناء|🏛️"],["LY","ليبيا","Libya","Libye","ar","🇱🇾","24-12|عيد الاستقلال|🇱🇾"],["SD","السودان","Sudan","Soudan","ar","🇸🇩","1-1|عيد الاستقلال|🇸🇩"],["MR","موريتانيا","Mauritania","Mauritanie","ar","🇲🇷","28-11|عيد الاستقلال|🇲🇷"],["SO","الصومال","Somalia","Somalie","ar","🇸🇴","1-7|عيد الاستقلال|🇸🇴"],["DJ","جيبوتي","Djibouti","Djibouti","ar","🇩🇯","27-6|عيد الاستقلال|🇩🇯"],["KM","جزر القمر","Comoros","Comores","ar","🇰🇲","6-7|عيد الاستقلال|🇰🇲"],["SA","السعودية","Saudi Arabia","Arabie saoudite","ar","🇸🇦","23-9|اليوم الوطني|🇸🇦"],["AE","الإمارات","United Arab Emirates","Émirats arabes unis","ar","🇦🇪","2-12|عيد الاتحاد|🇦🇪"],["QA","قطر","Qatar","Qatar","ar","🇶🇦","18-12|اليوم الوطني|🇶🇦"],["KW","الكويت","Kuwait","Koweït","ar","🇰🇼","25-2|العيد الوطني|🇰🇼"],["OM","عُمان","Oman","Oman","ar","🇴🇲","18-11|اليوم الوطني|🇴🇲"],["JO","الأردن","Jordan","Jordanie","ar","🇯🇴","25-5|عيد الاستقلال|🇯🇴"],["LB","لبنان","Lebanon","Liban","ar","🇱🇧","22-11|عيد الاستقلال|🇱🇧"],["IQ","العراق","Iraq","Irak","ar","🇮🇶","3-10|العيد الوطني|🇮🇶"],["PS","فلسطين","Palestine","Palestine","ar","🇵🇸","15-11|إعلان الاستقلال|🇵🇸"],["YE","اليمن","Yemen","Yémen","ar","🇾🇪","22-5|عيد الوحدة|🇾🇪"],["US","الولايات المتحدة","United States","États-Unis","en","🇺🇸","4-7|Independence Day|🇺🇸"],["CA","كندا","Canada","Canada","en","🇨🇦","1-7|Canada Day|🍁"],["MX","المكسيك","Mexico","Mexique","es","🇲🇽","16-9|Día de la Independencia|🇲🇽"],["BR","البرازيل","Brazil","Brésil","pt","🇧🇷","7-9|Independence Day|🇧🇷"],["AR","الأرجنتين","Argentina","Argentine","es","🇦🇷","9-7|Independence Day|🇦🇷"],["CO","كولومبيا","Colombia","Colombie","es","🇨🇴","20-7|Independence Day|🇨🇴"],["GB","المملكة المتحدة","United Kingdom","Royaume-Uni","en","🇬🇧",""],["FR","فرنسا","France","France","fr","🇫🇷","14-7|Fête nationale|🇫🇷"],["DE","ألمانيا","Germany","Allemagne","de","🇩🇪","3-10|Tag der Deutschen Einheit|🇩🇪"],["IT","إيطاليا","Italy","Italie","it","🇮🇹","2-6|Festa della Repubblica|🇮🇹"],["ES","إسبانيا","Spain","Espagne","es","🇪🇸","12-10|Fiesta Nacional|🇪🇸"],["PT","البرتغال","Portugal","Portugal","pt","🇵🇹","10-6|Dia de Portugal|🇵🇹"],["NL","هولندا","Netherlands","Pays-Bas","nl","🇳🇱","27-4|Koningsdag|👑"],["BE","بلجيكا","Belgium","Belgique","fr","🇧🇪","21-7|Fête nationale|🇧🇪"],["CH","سويسرا","Switzerland","Suisse","de","🇨🇭","1-8|Nationalfeiertag|🇨🇭"],["SE","السويد","Sweden","Suède","sv","🇸🇪","6-6|Nationaldagen|🇸🇪"],["NO","النرويج","Norway","Norvège","no","🇳🇴","17-5|Constitution Day|🇳🇴"],["GR","اليونان","Greece","Grèce","el","🇬🇷","25-3|Independence Day|🇬🇷"],["PL","بولندا","Poland","Pologne","pl","🇵🇱","3-5|Constitution Day|🇵🇱"],["TR","تركيا","Turkey","Turquie","tr","🇹🇷","29-10|Republic Day|🇹🇷"],["IN","الهند","India","Inde","hi","🇮🇳","15-8|Independence Day|🇮🇳"],["PK","باكستان","Pakistan","Pakistan","ur","🇵🇰","14-8|Independence Day|🇵🇰"],["BD","بنغلاديش","Bangladesh","Bangladesh","bn","🇧🇩","26-3|Independence Day|🇧🇩"],["CN","الصين","China","Chine","zh","🇨🇳","1-10|National Day|🇨🇳"],["JP","اليابان","Japan","Japon","ja","🇯🇵","11-2|建国記念の日|🇯🇵"],["ID","إندونيسيا","Indonesia","Indonésie","id","🇮🇩","17-8|Hari Kemerdekaan|🇮🇩"],["AU","أستراليا","Australia","Australie","en","🇦🇺","26-1|Australia Day|🇦🇺"],["NZ","نيوزيلندا","New Zealand","Nouvelle-Zélande","en","🇳🇿","6-2|Waitangi Day|🇳🇿"],
["ET","إثيوبيا","Ethiopia","Éthiopie","am","🇪🇹","2-3|عيد النصر في عدوة|⚔️;28-5|اليوم الوطني|🇪🇹"],["ER","إريتريا","Eritrea","Érythrée","en","🇪🇷","24-5|عيد الاستقلال|🇪🇷"],["SZ","إسواتيني","Eswatini","Eswatini","en","🇸🇿","6-9|عيد الاستقلال|🇸🇿"],["CF","أفريقيا الوسطى","Central African Republic","République centrafricaine","fr","🇨🇫","1-12|عيد الجمهورية|🇨🇫;13-8|عيد الاستقلال|🇨🇫"],["AO","أنغولا","Angola","Angola","pt","🇦🇴","11-11|عيد الاستقلال|🇦🇴"],["UG","أوغندا","Uganda","Ouganda","en","🇺🇬","9-10|عيد الاستقلال|🇺🇬"],["BJ","بنين","Benin","Bénin","fr","🇧🇯","1-8|عيد الاستقلال|🇧🇯"],["BW","بوتسوانا","Botswana","Botswana","en","🇧🇼","30-9|عيد الاستقلال|🇧🇼"],["BF","بوركينا فاسو","Burkina Faso","Burkina Faso","fr","🇧🇫","5-8|عيد الاستقلال|🇧🇫;11-12|عيد الجمهورية|🇧🇫"],["BI","بوروندي","Burundi","Burundi","fr","🇧🇮","1-7|عيد الاستقلال|🇧🇮"],["TD","تشاد","Chad","Tchad","fr","🇹🇩","11-8|عيد الاستقلال|🇹🇩"],["TZ","تنزانيا","Tanzania","Tanzanie","sw","🇹🇿","26-4|عيد الاتحاد|🇹🇿;9-12|عيد الاستقلال|🇹🇿"],["TG","توغو","Togo","Togo","fr","🇹🇬","27-4|عيد الاستقلال|🇹🇬"],["CV","الرأس الأخضر","Cabo Verde","Cap-Vert","pt","🇨🇻","5-7|عيد الاستقلال|🇨🇻"],["RW","رواندا","Rwanda","Rwanda","en","🇷🇼","1-7|عيد الاستقلال|🇷🇼;4-7|يوم التحرير|🇷🇼"],["ZM","زامبيا","Zambia","Zambie","en","🇿🇲","24-10|عيد الاستقلال|🇿🇲"],["ZW","زيمبابوي","Zimbabwe","Zimbabwe","en","🇿🇼","18-4|عيد الاستقلال|🇿🇼"],["CI","ساحل العاج","Ivory Coast","Côte d’Ivoire","fr","🇨🇮","7-8|عيد الاستقلال|🇨🇮"],["ST","ساو تومي وبرينسيب","Sao Tome and Principe","Sao Tomé-et-Principe","pt","🇸🇹","12-7|عيد الاستقلال|🇸🇹"],["SN","السنغال","Senegal","Sénégal","fr","🇸🇳","4-4|عيد الاستقلال|🇸🇳"],["SL","سيراليون","Sierra Leone","Sierra Leone","en","🇸🇱","27-4|عيد الاستقلال|🇸🇱"],["SC","سيشل","Seychelles","Seychelles","en","🇸🇨","29-6|اليوم الوطني|🇸🇨"],["GA","الغابون","Gabon","Gabon","fr","🇬🇦","17-8|عيد الاستقلال|🇬🇦"],["GM","غامبيا","Gambia","Gambie","en","🇬🇲","18-2|عيد الاستقلال|🇬🇲"],["GH","غانا","Ghana","Ghana","en","🇬🇭","6-3|عيد الاستقلال|🇬🇭"],["GN","غينيا","Guinea","Guinée","fr","🇬🇳","2-10|عيد الاستقلال|🇬🇳"],["GQ","غينيا الاستوائية","Equatorial Guinea","Guinée équatoriale","es","🇬🇶","12-10|عيد الاستقلال|🇬🇶"],["GW","غينيا بيساو","Guinea-Bissau","Guinée-Bissau","pt","🇬🇼","24-9|عيد الاستقلال|🇬🇼"],["CM","الكاميرون","Cameroon","Cameroun","fr","🇨🇲","20-5|اليوم الوطني|🇨🇲"],["CD","الكونغو الديمقراطية","DR Congo","RD Congo","fr","🇨🇩","30-6|عيد الاستقلال|🇨🇩"],["CG","الكونغو برازافيل","Republic of the Congo","Congo","fr","🇨🇬","15-8|عيد الاستقلال|🇨🇬"],["KE","كينيا","Kenya","Kenya","sw","🇰🇪","12-12|عيد الاستقلال|🇰🇪"],["LR","ليبيريا","Liberia","Libéria","en","🇱🇷","26-7|عيد الاستقلال|🇱🇷"],["LS","ليسوتو","Lesotho","Lesotho","en","🇱🇸","4-10|عيد الاستقلال|🇱🇸"],["ML","مالي","Mali","Mali","fr","🇲🇱","22-9|عيد الاستقلال|🇲🇱"],["MG","مدغشقر","Madagascar","Madagascar","fr","🇲🇬","26-6|عيد الاستقلال|🇲🇬"],["MW","ملاوي","Malawi","Malawi","en","🇲🇼","6-7|عيد الاستقلال|🇲🇼"],["MU","موريشيوس","Mauritius","Maurice","en","🇲🇺","12-3|عيد الاستقلال|🇲🇺"],["MZ","موزمبيق","Mozambique","Mozambique","pt","🇲🇿","25-6|عيد الاستقلال|🇲🇿"],["NA","ناميبيا","Namibia","Namibie","en","🇳🇦","21-3|عيد الاستقلال|🇳🇦"],["NE","النيجر","Niger","Niger","fr","🇳🇪","3-8|عيد الاستقلال|🇳🇪;18-12|عيد الجمهورية|🇳🇪"],["NG","نيجيريا","Nigeria","Nigéria","en","🇳🇬","1-10|عيد الاستقلال|🇳🇬"],["ZA","جنوب أفريقيا","South Africa","Afrique du Sud","en","🇿🇦","27-4|يوم الحرية|🇿🇦"],["SS","جنوب السودان","South Sudan","Soudan du Sud","en","🇸🇸","9-7|عيد الاستقلال|🇸🇸"]
];

let lang=chosenCountry?(chosenCountry[4]==="ar"?"ar":chosenCountry[4]==="fr"?"fr":"en"):"ar";
const countryLang=c=>c[4]==="ar"?"ar":c[4]==="fr"?"fr":"en";
function showCountryList(q=""){let arr=MOVA_COUNTRIES.filter(c=>(c[1]+" "+c[2]+" "+c[3]+" "+c[0]).toLowerCase().includes(q.toLowerCase()));$("#countryResults").innerHTML=arr.map(c=>'<button class="country-option" data-country="'+c[0]+'"><span>'+c[5]+'</span><span>'+c[lang==="ar"?1:lang==="fr"?3:2]+'</span></button>').join("")||"<p>لا توجد نتائج</p>";$$("[data-country]").forEach(b=>b.onclick=()=>setCountry(b.dataset.country))}
function setCountry(code){chosenCountry=MOVA_COUNTRIES.find(c=>c[0]===code);if(!chosenCountry)return;lang=countryLang(chosenCountry);localStorage.setItem("mova-country",JSON.stringify(chosenCountry));document.documentElement.lang=countryLang(chosenCountry);document.documentElement.dir=countryLang(chosenCountry)==="ar"?"rtl":"ltr";$("#countryGate").hidden=true;$("#countryChange").hidden=false;$("#countryFlag").textContent=chosenCountry[5];$("#countryName").textContent=chosenCountry[countryLang(chosenCountry)==="ar"?1:countryLang(chosenCountry)==="fr"?3:2];applyCountryEvents();applyMovaLocale();renderAll();$("#todayLabel").textContent=new Intl.DateTimeFormat(document.documentElement.lang==="ar"?"ar-TN":document.documentElement.lang==="fr"?"fr-FR":"en-US",{weekday:"long",day:"numeric",month:"long"}).format(new Date());if(!getBirthdayDate())setTimeout(openBirthdaySetup,300)}
function applyCountryEvents(){events.splice(0,events.length,...events.filter(e=>!String(e.id).startsWith("country-")));if(!chosenCountry)return;const y=new Date().getFullYear(),h=(chosenCountry[6]||"").split(";").filter(Boolean);h.forEach((item,i)=>{const a=item.split("|"),md=a[0].split("-").map(Number);if(md.length!==2||!md[0]||!md[1])return;let d=new Date(y,md[1]-1,md[0]);if(d<=new Date())d=new Date(y+1,md[1]-1,md[0]);const id="country-"+chosenCountry[0]+"-"+i;events.push({id,name:a[1],category:"وطنية",date:d,symbol:a[2]||chosenCountry[5],description:"مناسبة وطنية في "+chosenCountry[1]})})}

function openBirthdaySetup(){
 const input=$("#birthdayDate");if(input)input.value=localStorage.getItem(BIRTHDAY_KEY)||"";
 const dialog=$("#birthdayDialog");if(dialog&&!dialog.open)dialog.showModal();
}
$("#birthdaySetupOpen").addEventListener("click",openBirthdaySetup);
$("#birthdayForm").addEventListener("submit",e=>{
 e.preventDefault();const value=$("#birthdayDate").value;if(!value)return;
 const birth=new Date(value+"T00:00:00"),today=new Date();today.setHours(0,0,0,0);
 if(!Number.isFinite(birth.getTime())||birth>today){alert("أدخل تاريخ ميلاد صحيحًا في الماضي.");return;}
 localStorage.setItem(BIRTHDAY_KEY,value);$("#birthdayDialog").close();renderAll();
 if(location.hash.startsWith("#/event/birthday")){const ev=birthdayEvent();if(ev)showDetail(ev);}
});

$("#countrySearch").addEventListener("input",e=>showCountryList(e.target.value));
$("#countryChange").onclick=()=>{lang=chosenCountry?countryLang(chosenCountry):"ar";$("#gateTitle").textContent=lang==="ar"?"اختر بلدك":lang==="fr"?"Choisissez votre pays":"Choose your country";$("#gateHint").textContent=lang==="ar"?"ستظهر المناسبات واللغة المناسبة لك":lang==="fr"?"Les fêtes et la langue seront adaptées à votre pays.":"Your country's holidays and app language will be personalized.";$("#countrySearch").placeholder=lang==="ar"?"ابحث عن بلدك...":lang==="fr"?"Rechercher un pays...":"Search countries...";$("#countryGate").hidden=false;showCountryList("")};
if(!chosenCountry){$("#countryGate").hidden=false;$("#countryChange").hidden=true;showCountryList("")}else{setCountry(chosenCountry[0])}
function celebrateMova(e){if(document.querySelector(".celebration-overlay"))return;let layer=document.createElement("div");layer.className="celebration-overlay";layer.innerHTML='<div class="celebration-message"><span>'+e.symbol+' 🎊 ✨</span><strong>'+e.name+'</strong><p>وصلت اللحظة التي انتظرتها!</p></div>';for(let i=0;i<55;i++){let p=document.createElement("i");p.className="confetti-piece";p.style.left=Math.random()*100+"%";p.style.animationDelay=Math.random()*2+"s";p.style.setProperty("--drift",(Math.random()*180-90)+"px");layer.appendChild(p)}document.body.appendChild(layer);setTimeout(()=>layer.remove(),6500)}
let celebrationDone={};function movaRefresh(){updateHeroTimer();renderCards();if(typeof detailTick==="function")detailTick();document.querySelectorAll(".event-card").forEach(card=>{let title=card.querySelector("h3")?.textContent,e=allEvents().find(x=>x.name===title);if(!e)return;let left=new Date(e.date)-new Date();card.classList.toggle("mova-month-near",left>864e5&&left<=30*864e5);card.classList.toggle("mova-day-near",left>0&&left<=864e5)});allEvents().forEach(e=>{let left=new Date(e.date)-new Date(),key=e.id+new Date(e.date).toDateString();if(left<=0&&!celebrationDone[key]){celebrationDone[key]=true;celebrateMova(e)}})}
setInterval(movaRefresh,1000);

/* Add common fixed-date observances and Hijri events after the selected country is known. */
function addMovaSharedAndHijri(){
 const y=new Date().getFullYear();
 const fixed=[["mova-labour","عيد العمال العالمي",5,1,"🛠️"],["mova-africa","يوم أفريقيا",5,25,"🌍"],["mova-christmas","عيد الميلاد المجيد",12,25,"🎄"]];
 fixed.forEach(a=>{let d=new Date(y,a[2]-1,a[3]);if(d<=new Date())d=new Date(y+1,a[2]-1,a[3]);if(!events.some(e=>e.id===a[0]))events.push({id:a[0],name:a[1],category:"عالمية",date:d,symbol:a[4],description:a[1]})});
 const islamicCodes=["TN","DZ","MA","EG","LY","SD","MR","SO","DJ","KM","SA","AE","QA","KW","OM","JO","LB","IQ","PS","YE","PK","BD","AF","IR","ID","MY","TR"];
 if(!chosenCountry||!islamicCodes.includes(chosenCountry[0]))return;
 const dates=[[10,1,"عيد الفطر المبارك","🌙"],[12,10,"عيد الأضحى المبارك","🐑"],[1,1,"رأس السنة الهجرية","🌙"],[3,12,"المولد النبوي الشريف","🕌"]];
 dates.forEach((a,i)=>{for(let yr=y;yr<=y+2;yr++){let found=null;try{for(let d=new Date(yr,0,1);d<new Date(yr+1,0,1);d.setDate(d.getDate()+1)){let p=new Intl.DateTimeFormat("en-u-ca-islamic-umalqura",{month:"numeric",day:"numeric"}).formatToParts(d);if(Number(p.find(x=>x.type==="month").value)===a[0]&&Number(p.find(x=>x.type==="day").value)===a[1]){found=new Date(d);break}}}catch(e){}if(found&&found>new Date()){let id="mova-hijri-"+i+"-"+yr;if(!events.some(e=>e.id===id))events.push({id,name:a[2],category:"دينية",date:found,symbol:a[3],description:a[2]+" — التاريخ تقديري وقد يختلف حسب رؤية الهلال."})}}});
}
addMovaSharedAndHijri();

let movaEmojiChosen="🎉";
const emojiInput=document.querySelector("#customSymbol");
if(emojiInput){emojiInput.addEventListener("input",e=>movaEmojiChosen=e.target.value||"🎉");document.querySelector("#createForm").addEventListener("submit",()=>{setTimeout(()=>{if(customEvents.length){customEvents[customEvents.length-1].symbol=movaEmojiChosen;localStorage.setItem("mova-custom",JSON.stringify(customEvents));renderAll()}movaEmojiChosen="🎉"},0)})}

function applyMovaLocale(){
 const fr=lang==="fr",en=lang!=="ar"&&!fr;
 const words=fr?{discover:"Découvrir",calendar:"Calendrier",saved:"Mes moments",tagline:"Chaque instant a sa date.",intro:"Découvrez les événements à venir et créez vos comptes à rebours.",next:"Prochain événement",waiting:"On l’attend ensemble",show:"Voir l’événement",save:"Enregistrer",explore:"Explorer les événements",all:"Tout",religious:"Religieux",global:"Mondial",national:"National",personal:"Personnel",sports:"Sport",study:"Études",upcoming:"À venir",cards:"Cartes",list:"Liste",calendarTitle:"Calendrier des moments",create:"Créer un compte à rebours",mySaved:"Mes favoris",empty:"Aucun événement enregistré.",search:"Rechercher un événement...",back:"Retour aux événements",share:"Copier le lien",createTitle:"Nouveau compte à rebours"}:{discover:"Discover",calendar:"Calendar",saved:"My moments",tagline:"Every moment has a date.",intro:"Discover what's coming and create countdowns for moments you await.",next:"Coming next",waiting:"Counting down together",show:"View event",save:"Save",explore:"Explore events",all:"All",religious:"Religious",global:"Global",national:"National",personal:"Personal",sports:"Sports",study:"Study",upcoming:"Coming moments",cards:"Cards",list:"List",calendarTitle:"Moments calendar",create:"Create countdown",mySaved:"Saved moments",empty:"No saved moments yet.",search:"Search events...",back:"Back to events",share:"Copy event link",createTitle:"New countdown"};
 if(lang==="ar")return;
 const nav=$$(".top-links a");if(nav[0])nav[0].textContent=words.discover;if(nav[1])nav[1].textContent=words.calendar;if(nav[2])nav[2].textContent=words.saved;
 const welcome=$(".welcome-row h1");if(welcome)welcome.textContent=words.tagline;const sub=$(".welcome-row .subheading");if(sub)sub.textContent=words.intro;
 const pill=$(".hero-topline .pill");if(pill)pill.textContent=words.next;const kicker=$(".hero-kicker");if(kicker)kicker.textContent=words.waiting;
 $("#heroExplore").textContent=words.show;$("#heroSave").textContent=words.save;const discoverHeading=$("#discover .section-heading h2");if(discoverHeading)discoverHeading.textContent=words.explore;
 const catKeys=["all","religious","global","national","personal","sports","study"];$$("[data-category]").forEach((b,i)=>{let span=b.querySelector("span:last-child");if(span)span.textContent=words[catKeys[i]]});
 const up=$("#all-events .section-heading h2");if(up)up.textContent=words.upcoming;$$("[data-view]").forEach(b=>b.textContent=words[b.dataset.view]);
 const cal=$("#calendar .section-heading h2");if(cal)cal.textContent=words.calendarTitle;$("#createOpen").textContent=words.create;$("#mobileCreate").title=words.create;
 const savedTitle=$("#my-moments h2");if(savedTitle)savedTitle.textContent=words.mySaved;$("#savedEmpty p").textContent=words.empty;
 $("#searchInput").placeholder=words.search;$("#detailBack").textContent=words.back;$("#detailShare").textContent=words.share;
 const name=$("#createForm label");if(name)$("#createForm h2").textContent=words.createTitle;
}
