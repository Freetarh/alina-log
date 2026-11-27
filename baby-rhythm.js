/* Alina · day-by-day log and shared sleep/wake tracker. Local calendar-day boundaries. */
(function(){
"use strict";
const $=id=>document.getElementById(id);
const esc=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const day=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
const parseDay=s=>new Date(s+"T12:00:00");
const addDays=(s,n)=>{const d=parseDay(s);d.setDate(d.getDate()+n);return day(d);};
const start=s=>new Date(s+"T00:00:00").getTime();
const weekStart=s=>{const d=parseDay(s);d.setDate(d.getDate()-(d.getDay()+6)%7);return day(d)};
const localDateTime=d=>{const x=new Date(d);return day(x)+"T"+String(x.getHours()).padStart(2,"0")+":"+String(x.getMinutes()).padStart(2,"0");};
const clock=d=>new Date(d).toLocaleTimeString("da-DK",{hour:"2-digit",minute:"2-digit"});
const niceDate=s=>parseDay(s).toLocaleDateString("da-DK",{weekday:"long",day:"numeric",month:"long"});
const shortDay=s=>parseDay(s).toLocaleDateString("da-DK",{day:"numeric",month:"short"});
const duration=ms=>{const mins=Math.max(0,Math.round(ms/60000));return mins>=60?Math.floor(mins/60)+" t "+String(mins%60).padStart(2,"0")+" min":mins+" min";};
const birth=Date.parse("2026-10-06T00:00:00");
const valid=t=>Number.isFinite(t);
let api=null,sessions=[],selectedDay=day(new Date()),week=weekStart(selectedDay),last=0,loading=false,epoch=0,
 editingId=null,loaded=false,mutationBusy=false,activeView="",notices={sovn:"",dage:""};
const ctx=()=>api?.getState()||{};
const sleepStart=s=>Date.parse(s.started_at);
const sleepEnd=(s,now=Date.now())=>s.ended_at?Date.parse(s.ended_at):Math.min(now,sleepStart(s)+86400000);
function activeSession(){return sessions.find(s=>!s.ended_at)||null;}
function allSessions(){return [...sessions].filter(s=>valid(sleepStart(s))).sort((a,b)=>sleepStart(a)-sleepStart(b));}
function awakeWindows(now=Date.now()){
 const sorted=allSessions(),out=[];
 for(let i=0;i<sorted.length;i++){
  const s=sorted[i];if(!s.ended_at)continue;
  const a=Date.parse(s.ended_at),next=sorted[i+1];
  const b=next?sleepStart(next):now;
  // A missing week of logs must not be interpreted as days of proven wakefulness.
  if(valid(a)&&valid(b)&&b>a&&b-a<=18*3600000)out.push({start:a,end:b,ongoing:!next});
 }
 return out;
}
function dayStats(iso,entries=ctx().entries||[],records=sessions,now=Date.now()){
 const a=start(iso),b=start(addDays(iso,1)),limit=Math.min(now,b);
 const inDay=entries.filter(e=>{const t=Date.parse(e.at);return valid(t)&&t>=a&&t<b;});
 const bottles=inDay.filter(e=>e.kind==="bottle"),breasts=inDay.filter(e=>e.kind==="breast"),diapers=inDay.filter(e=>e.kind==="diaper");
 const slept=(records||[]).reduce((sum,s)=>{
  const from=Date.parse(s.started_at),to=s.ended_at?Date.parse(s.ended_at):Math.min(now,from+86400000);
  return sum+(valid(from)&&valid(to)?Math.max(0,Math.min(limit,to)-Math.max(a,from)):0);
 },0);
 // Include only wake windows between observed sleep sessions, not assumed awake time.
 const sorted=[...(records||[])].filter(s=>valid(Date.parse(s.started_at))).sort((x,y)=>Date.parse(x.started_at)-Date.parse(y.started_at));
 let awake=0;const wakes=[];
 sorted.forEach((s,i)=>{
  if(!s.ended_at)return;
  const from=Date.parse(s.ended_at),next=sorted[i+1],to=next?Date.parse(next.started_at):now;
  if(valid(from)&&valid(to)&&to>from&&to-from<=18*3600000){
   const clipped=Math.max(0,Math.min(limit,to)-Math.max(a,from));
   if(clipped){awake+=clipped;wakes.push({start:from,end:to,ongoing:!next});}
  }
 });
 return {iso,entries:inDay,bottles:bottles.length,ml:bottles.reduce((sum,e)=>sum+(Number(e.taken)||0),0),
  breasts:breasts.length,breastMinutes:breasts.reduce((sum,e)=>sum+(Number(e.minutes)||0),0),
  diapers:diapers.length,wet:diapers.filter(e=>e.diaper==="Våd"||e.diaper==="Begge").length,
  dirty:diapers.filter(e=>e.diaper==="Afføring"||e.diaper==="Begge").length,
  slept,awake,wakes,
  sleeps:(records||[]).filter(s=>{const x=Date.parse(s.started_at),y=s.ended_at?Date.parse(s.ended_at):Math.min(now,x+86400000);return valid(x)&&valid(y)&&x<limit&&y>a;}),
  startedSleeps:(records||[]).filter(s=>{const t=Date.parse(s.started_at);return valid(t)&&t>=a&&t<b;}).length};
}
function summaryForDate(iso=day(new Date())){
 if(!loaded)return null;
 return dayStats(iso);
}
function statusText(now=Date.now()){
 const active=activeSession();
 if(active)return {mode:"sleeping",since:sleepStart(active),duration:now-sleepStart(active)};
 const lastEnded=allSessions().filter(s=>s.ended_at).sort((a,b)=>Date.parse(b.ended_at)-Date.parse(a.ended_at))[0];
 if(lastEnded&&now-Date.parse(lastEnded.ended_at)>=0&&now-Date.parse(lastEnded.ended_at)<=18*3600000)
  return {mode:"awake",since:Date.parse(lastEnded.ended_at),duration:now-Date.parse(lastEnded.ended_at)};
 return {mode:"unknown",since:null,duration:0};
}
function paintStatus(){
 const root=$("sleep-state");if(!root)return;
 const s=statusText(),isAsleep=s.mode==="sleeping",isAwake=s.mode==="awake";
 root.innerHTML='<div class="sleep-state-icon" aria-hidden="true">'+(isAsleep?"☾":isAwake?"☀":"◌")+'</div>'+
  '<div class="sleep-state-copy"><span class="sleep-state-label">'+(isAsleep?"Alina sover":isAwake?"Alina er vågen":"Ingen aktiv søvnregistrering")+'</span>'+
  '<strong id="sleep-live-clock">'+(s.mode==="unknown"?"–":duration(s.duration))+'</strong>'+
  '<span class="sleep-state-desc">'+(s.mode==="unknown"?"Start søvn, når hun falder i søvn":(isAsleep?"Sover siden ":"Vågen siden ")+clock(s.since))+'</span></div>';
 $("sleep-start").classList.toggle("hidden",isAsleep);
 $("sleep-stop").classList.toggle("hidden",!isAsleep);
}
function tick(){
 if(activeView!=="sovn"||!loaded)return;
 const c=$("sleep-live-clock"),s=statusText();
 if(c)c.textContent=s.mode==="unknown"?"–":duration(s.duration);
}
function paintWeek(){
 const area=$("rhythm-week");if(!area)return;
 const end=addDays(week,6),today=day(new Date());
 $("rhythm-week-title").textContent=shortDay(week)+" – "+shortDay(end);
 const days=Array.from({length:7},(_,i)=>addDays(week,i));
 area.innerHTML=days.map(d=>{
  const dt=parseDay(d),stat=dayStats(d),chosen=selectedDay===d;
  return '<button type="button" class="rhythm-day'+(chosen?' is-active':'')+(d===today?' is-today':'')+'" data-rhythm-day="'+d+'" aria-pressed="'+chosen+'" aria-label="'+esc(niceDate(d))+'">'+
   '<span class="rhythm-weekday">'+dt.toLocaleDateString("da-DK",{weekday:"short"})+'</span>'+
   '<strong>'+dt.getDate()+'</strong><span class="rhythm-day-hint">'+
   (stat.ml?stat.ml+" ml":stat.breasts?stat.breasts+" amn.":stat.slept?duration(stat.slept):"·")+'</span></button>';
 }).join("");
 paintDay();
}
function entryLabel(e){
 switch(e.kind){
  case "bottle":return ["Flaske", (Number(e.taken)||0)+" ml"+(e.milk?" · "+e.milk:"")];
  case "breast":return ["Amning",(Number(e.minutes)||0)+" min"+(e.side?" · "+e.side:"")];
  case "diaper":return ["Ble",e.diaper||"Registreret"];
  case "weight":return ["Vægt",(Number(e.grams)||0).toLocaleString("da-DK")+" g"];
  default:return ["Registrering",""];
 }
}
function paintDay(){
 const stats=dayStats(selectedDay),out=$("rhythm-day-detail");if(!out)return;
 const dateLabel=niceDate(selectedDay);
 const chart=[
  {label:"Flaske",value:stats.ml.toLocaleString("da-DK")+" ml",sub:stats.bottles+" flasker",tone:"blue"},
  {label:"Amning",value:stats.breasts+" gange",sub:duration(stats.breastMinutes),tone:"pink"},
  {label:"Bleer",value:stats.diapers+" stk.",sub:stats.wet+" våde · "+stats.dirty+" afføring",tone:"yellow"},
  {label:"Søvn",value:stats.sleeps.length?duration(stats.slept):"–",sub:stats.startedSleeps+" søvnperioder startet",tone:"lavender"},
  {label:"Vågentid",value:stats.awake?duration(stats.awake):"–",sub:"Beregnet mellem loggede søvnperioder",tone:"mint"}
 ];
 const a=start(selectedDay),b=start(addDays(selectedDay,1)),now=Date.now();
 const timeline=[];
 for(const e of stats.entries){const label=entryLabel(e);timeline.push({at:Date.parse(e.at),
  tag:label[0],line:label[1],notes:e.note||"",tone:e.kind==="bottle"?"blue":e.kind==="breast"?"pink":e.kind==="diaper"?"yellow":"mint"});}
 for(const s of stats.sleeps){
  const from=Date.parse(s.started_at),to=s.ended_at?Date.parse(s.ended_at):Math.min(now,from+86400000);
  const x=Math.max(from,a),y=Math.min(to,b,now);
  if(y>x)timeline.push({at:x,tag:"Søvn",line:clock(x)+"–"+clock(y)+" · "+duration(y-x)+(s.ended_at?"":" · I gang"),
   notes:s.note||"",tone:"lavender"});
 }
 for(const wake of stats.wakes){
  const x=Math.max(a,wake.start),y=Math.min(b,wake.end,now);
  if(y>x)timeline.push({at:x,tag:"Vågen",line:clock(x)+"–"+clock(y)+" · "+duration(y-x)+(wake.ongoing?" · Løbende":""),
    tone:"mint"});
 }
 timeline.sort((x,y)=>x.at-y.at||(x.tag==="Søvn"?-1:1));
 out.innerHTML='<div class="rhythm-detail-title"><div><span class="rhythm-eyebrow">Dagsoversigt</span><h3>'+esc(dateLabel)+'</h3></div>'+
  '<button type="button" class="btn soft" data-rhythm-open-sleep>Registrér søvn</button></div>'+
  '<div class="rhythm-kpis">'+chart.map(x=>'<div class="rhythm-kpi '+x.tone+'"><span>'+x.label+'</span><strong>'+esc(x.value)+'</strong>'+
  '<small>'+esc(x.sub)+'</small></div>').join("")+'</div>'+
  '<div class="rhythm-timeline-head"><strong>Dagens tidslinje</strong><span>'+timeline.length+' hændelser</span></div>'+
  (timeline.length?'<div class="rhythm-timeline">'+timeline.map(x=>
   '<div class="rhythm-event '+x.tone+'"><span class="rhythm-event-time">'+clock(x.at)+'</span>'+
   '<div><strong>'+esc(x.tag)+'</strong><p>'+esc(x.line)+'</p>'+(x.notes?'<small>'+esc(x.notes)+'</small>':"")+'</div></div>'
  ).join("")+'</div>':'<p class="rhythm-empty">Ingen registreringer denne dag endnu.</p>')+
  '<p class="rhythm-explain">Søvn tælles på den dato, hvor timerne ligger, også over midnat. Vågentid beregnes kun ud fra kendte søvnperioder; huller i loggen er ikke automatisk vågentid.</p>';
}
function paintSleep(){
 if(!$("sleep-state"))return;
 paintStatus();
 const now=day(new Date()),stats=dayStats(now);
 $("sleep-day-summary").innerHTML='<div class="sleep-summary-kpi"><span>Søvn i dag</span><strong>'+duration(stats.slept)+'</strong></div>'+
  '<div class="sleep-summary-kpi"><span>Vågentid registreret</span><strong>'+(stats.awake?duration(stats.awake):"–")+'</strong></div>';
 const sorted=allSessions().slice().reverse().slice(0,14);
 $("sleep-sessions").innerHTML=sorted.length?sorted.map(s=>{
  const from=Date.parse(s.started_at),to=s.ended_at?Date.parse(s.ended_at):Date.now();
  return '<article class="sleep-history-item"><div><strong>'+esc(shortDay(day(new Date(from))))+' · '+clock(from)+
   '–'+(s.ended_at?clock(to):"sover")+'</strong><span>'+esc(duration(Math.max(0,to-from)))+(s.ended_at?"":" · I gang")+'</span>'+
   (s.note?'<small>'+esc(s.note)+'</small>':"")+'</div><div class="sleep-history-actions">'+
   (s.ended_at?'<button type="button" class="tiny-btn" data-sleep-edit="'+esc(s.id)+'">Ret</button>'+
   '<button type="button" class="tiny-btn" data-sleep-delete="'+esc(s.id)+'">Slet</button>':
   '<span class="sleep-live-pill">Aktiv</span><button type="button" class="tiny-btn" data-sleep-delete="'+esc(s.id)+'">Slet fejlstart</button>')+
   '</div></article>';
 }).join(""):'<p class="rhythm-empty">Ingen søvn er registreret endnu.</p>';
}
function alertMessage(view,text,error=false){
 notices[view]=text;
 const element=$(view==="sovn"?"sleep-notice":"rhythm-notice");
 if(element){element.textContent=text;element.classList.toggle("error",Boolean(error));}
}
function seedScreens(){
 $("rhythm-browser").innerHTML=
 '<div class="panel rhythm-panel"><div class="sectionhead"><h2>Alina · dag for dag</h2><button type="button" class="btn soft" id="rhythm-refresh">Opdater</button></div>'+
 '<p class="subtle small">Vælg en dag for at se alle registreringer fra amning, flasker, bleer og søvn.</p>'+
 '<div class="rhythm-week-controls"><button type="button" class="btn" id="rhythm-prev" aria-label="Forrige uge">‹</button>'+
 '<strong id="rhythm-week-title"></strong><button type="button" class="btn" id="rhythm-next" aria-label="Næste uge">›</button>'+
 '<button type="button" class="btn soft" id="rhythm-today">I dag</button></div>'+
 '<div id="rhythm-week" class="rhythm-week" role="group" aria-label="Vælg dag"></div>'+
 '<div id="rhythm-day-detail"></div><p id="rhythm-notice" role="status" class="notice"></p></div>';
 $("sleep-module").innerHTML=
 '<div class="panel sleep-panel"><div class="sectionhead"><h2>Alinas søvn</h2>'+
 '<button type="button" class="btn soft" id="sleep-refresh">Opdater</button></div>'+
 '<p class="subtle small">Start, når Alina falder i søvn. Tryk »Vågen nu«, når hun vågner. Timeren deles mellem jeres telefoner.</p>'+
 '<div id="sleep-state" class="sleep-state"></div>'+
 '<div class="sleep-main-actions"><button type="button" id="sleep-start" class="btn primary">☾ Start søvn</button>'+
 '<button type="button" id="sleep-stop" class="btn primary hidden">☀ Vågen nu · stop søvn</button></div>'+
 '<div id="sleep-day-summary" class="sleep-day-summary"></div>'+
 '<p class="rhythm-explain">Vågenperioder beregnes fra registreret opvågning til næste søvnstart. Pauser uden registreringer er ikke nødvendigvis vågentid.</p>'+
 '<p id="sleep-notice" role="status" class="notice"></p></div>'+
 '<details id="sleep-editor" class="panel sleep-editor"><summary id="sleep-editor-title">Efterregistrér / ret en søvnperiode</summary>'+
 '<form id="sleep-form"><div class="field"><label for="sleep-from">Faldt i søvn</label><input type="datetime-local" required id="sleep-from"></div>'+
 '<div class="field"><label for="sleep-to">Vågnede</label><input type="datetime-local" required id="sleep-to"></div>'+
 '<div class="field"><label for="sleep-note">Note (valgfri)</label><input maxlength="400" id="sleep-note" placeholder="Fx efter gåtur"></div>'+
 '<div class="row"><button class="btn primary" type="submit" id="sleep-save">Gem søvn</button>'+
 '<button class="btn soft" type="button" id="sleep-cancel">Annuller</button></div></form></details>'+
 '<div class="panel"><div class="sectionhead"><h2>Seneste søvnperioder</h2><button type="button" class="btn plain" id="sleep-open-days">Se dag for dag</button></div>'+
 '<div id="sleep-sessions"></div></div>';
}
async function load(force=false){
 const {family}=ctx();
 if(!family||loading||(!force&&Date.now()-last<16000))return;
 const generation=epoch;loading=true;
 const rangeStart=addDays(week,-2),rangeEnd=addDays(week,10);
 try{
  const [inside,active]=await Promise.all([
   api.client.from("alina_sleep_sessions").select("*").eq("family_id",family.id)
    .gte("started_at",new Date(start(rangeStart)).toISOString()).lt("started_at",new Date(start(rangeEnd)).toISOString())
    .order("started_at",{ascending:false}).limit(300),
   api.client.from("alina_sleep_sessions").select("*").eq("family_id",family.id).is("ended_at",null).limit(1)
  ]);
  if(inside.error)throw inside.error;if(active.error)throw active.error;
  if(generation!==epoch||ctx().family?.id!==family.id)return;
  const all=[...(inside.data||[]),...(active.data||[])],uniq=new Map(all.map(s=>[s.id,s]));
  sessions=[...uniq.values()].sort((a,b)=>sleepStart(a)-sleepStart(b));
  loaded=true;last=Date.now();render();api.onData?.();
 }catch(e){const v=activeView==="sovn"?"sovn":"dage";if(generation===epoch)alertMessage(v,"Kunne ikke hente søvnloggen: "+(e?.message||String(e)),true);}
 finally{if(generation===epoch)loading=false;}
}
function render(){if(activeView==="dage")paintWeek();if(activeView==="sovn")paintSleep();}
function recentTime(value){return valid(value)&&value>=birth&&value<=Date.now()+120000;}
async function otherOverlaps(from,to,ignoreId=null){
 const {family}=ctx();
 const candidate=await api.client.from("alina_sleep_sessions").select("id,started_at,ended_at")
  .eq("family_id",family.id).gte("started_at",new Date(from-86400000).toISOString())
  .lt("started_at",new Date(to).toISOString()).limit(200);
 if(candidate.error)throw candidate.error;
 const active=await api.client.from("alina_sleep_sessions").select("id,started_at,ended_at").eq("family_id",family.id).is("ended_at",null).limit(1);
 if(active.error)throw active.error;
 return [...(candidate.data||[]),...(active.data||[])].some(s=>s.id!==ignoreId &&
  Date.parse(s.started_at)<to && (s.ended_at?Date.parse(s.ended_at):Date.now())>from);
}
async function startSleep(){
 if(mutationBusy)return;
 mutationBusy=true;
 try{
  await load(true);
  if(activeSession())throw new Error("Der er allerede en igangværende søvnperiode.");
  const {family,user}=ctx();
  const newStart=new Date().toISOString();
  const res=await api.client.from("alina_sleep_sessions").insert({family_id:family.id,created_by:user.id,started_at:newStart}).select("id").single();
  if(res.error)throw res.error;
  last=0;await load(true);alertMessage("sovn","Søvnstart gemt og delt med familien.");api.onData?.();
 }catch(e){alertMessage("sovn","Kunne ikke starte søvn: "+(e?.message||String(e)),true);}
 finally{mutationBusy=false;}
}
async function stopSleep(){
 if(mutationBusy)return;mutationBusy=true;
 try{
  await load(true);
  const s=activeSession();if(!s)throw new Error("Ingen aktiv søvn. Den kan være afsluttet fra den anden telefon.");
  const end=new Date(),ms=end.getTime()-sleepStart(s);
  if(ms<=0||ms>86400000)throw new Error("Den aktive registrering er over 24 timer. Ret den via manuel registrering eller slet og opret perioden igen.");
  const {family}=ctx();
  const res=await api.client.from("alina_sleep_sessions").update({ended_at:end.toISOString(),updated_at:end.toISOString()})
   .eq("family_id",family.id).eq("id",s.id).is("ended_at",null).select("id");
  if(res.error)throw res.error;
  if(!res.data?.length)throw new Error("Søvnen er allerede stoppet fra en anden telefon.");
  last=0;await load(true);alertMessage("sovn","Alina er registreret vågen. Sovetid: "+duration(ms));api.onData?.();
 }catch(e){alertMessage("sovn","Kunne ikke stoppe søvn: "+(e?.message||String(e)),true);}
 finally{mutationBusy=false;}
}
function cancelEdit(){
 editingId=null;$("sleep-editor").open=false;$("sleep-form").reset();
 $("sleep-editor-title").textContent="Efterregistrér / ret en søvnperiode";
}
function editSleep(id){
 const s=sessions.find(x=>x.id===id);if(!s||!s.ended_at)return;
 editingId=id;$("sleep-from").value=localDateTime(s.started_at);$("sleep-to").value=localDateTime(s.ended_at);
 $("sleep-note").value=s.note||"";$("sleep-editor-title").textContent="Ret søvnperiode";
 $("sleep-editor").open=true;$("sleep-editor").scrollIntoView({behavior:"smooth",block:"start"});
}
async function saveSleep(e){
 e.preventDefault();if(mutationBusy)return;mutationBusy=true;
 const button=$("sleep-save");button.disabled=true;
 try{
  const from=Date.parse($("sleep-from").value),to=Date.parse($("sleep-to").value),notes=$("sleep-note").value.trim();
  if(!recentTime(from)||!recentTime(to))throw new Error("Datoer skal ligge mellem Alinas fødsel og nu.");
  if(to<=from)throw new Error("Vågnetid skal ligge efter søvnstart.");
  if(to-from>86400000)throw new Error("En søvnperiode kan ikke være over 24 timer.");
  if(await otherOverlaps(from,to,editingId))throw new Error("Tidsrummet overlapper en anden søvnregistrering.");
  const {family,user}=ctx(),record={started_at:new Date(from).toISOString(),ended_at:new Date(to).toISOString(),note:notes,updated_at:new Date().toISOString()};
  let res;
  if(editingId){
   res=await api.client.from("alina_sleep_sessions").update(record).eq("family_id",family.id).eq("id",editingId).select("id").single();
  }else{
   res=await api.client.from("alina_sleep_sessions").insert({...record,family_id:family.id,created_by:user.id}).select("id").single();
  }
  if(res.error)throw res.error;
  cancelEdit();
  last=0;await load(true);
  alertMessage("sovn","Søvnperioden er gemt. Den vises også i dagsoversigten.");api.onData?.();
 }catch(error){alertMessage("sovn","Kunne ikke gemme søvn: "+(error?.message||String(error)),true);}
 finally{mutationBusy=false;button.disabled=false;}
}
async function deleteSleep(id){
 if(mutationBusy)return;
 const s=sessions.find(x=>x.id===id);if(!s)return;
 if(!confirm("Slet denne søvnperiode for begge forældre?"+(!s.ended_at?" En aktiv timer bliver også stoppet.":"")))return;
 mutationBusy=true;
 try{
  const {family}=ctx();
  const res=await api.client.from("alina_sleep_sessions").delete().eq("family_id",family.id).eq("id",id);
  if(res.error)throw res.error;
  last=0;await load(true);
  alertMessage("sovn","Søvnperioden er slettet.");api.onData?.();
 }catch(e){alertMessage("sovn","Kunne ikke slette søvn: "+(e?.message||String(e)),true);}
 finally{mutationBusy=false;}
}
function moveWeek(delta){
 week=addDays(week,delta*7);
 selectedDay=day(new Date())>=week&&day(new Date())<=addDays(week,6)?day(new Date()):week;
 render();void load(true);
}
function init(options){
 api=options;seedScreens();
 $("rhythm-prev").addEventListener("click",()=>moveWeek(-1));
 $("rhythm-next").addEventListener("click",()=>moveWeek(1));
 $("rhythm-today").addEventListener("click",()=>{selectedDay=day(new Date());week=weekStart(selectedDay);render();void load(true);});
 $("rhythm-refresh").addEventListener("click",()=>void load(true));
 $("rhythm-browser").addEventListener("click",e=>{
  const dayBtn=e.target.closest("[data-rhythm-day]");
  if(dayBtn){selectedDay=dayBtn.dataset.rhythmDay;paintWeek();return;}
  if(e.target.closest("[data-rhythm-open-sleep]"))api.go("sovn");
 });
 $("sleep-start").addEventListener("click",()=>void startSleep());
 $("sleep-stop").addEventListener("click",()=>void stopSleep());
 $("sleep-refresh").addEventListener("click",()=>void load(true));
 $("sleep-form").addEventListener("submit",saveSleep);
 $("sleep-cancel").addEventListener("click",cancelEdit);
 $("sleep-open-days").addEventListener("click",()=>api.go("dage"));
 $("sleep-sessions").addEventListener("click",e=>{
  const edit=e.target.closest("[data-sleep-edit]"),del=e.target.closest("[data-sleep-delete]");
  if(edit)editSleep(edit.dataset.sleepEdit);
  if(del)void deleteSleep(del.dataset.sleepDelete);
 });
 render();
}
function onView(view){
 activeView=view;
 if(view==="dage"||view==="sovn"){
  if(view==="sovn"){selectedDay=day(new Date());week=weekStart(selectedDay);}
  render();void load(true);
 }else if(view==="hjem"){
  selectedDay=day(new Date());week=weekStart(selectedDay);
  void load(true);
 }
}
function refresh(){
 if(activeView==="dage"||activeView==="sovn"){render();void load();}
}
function reset(){
 epoch++;sessions=[];selectedDay=day(new Date());week=weekStart(selectedDay);
 last=0;loading=false;loaded=false;activeView="";editingId=null;mutationBusy=false;
 notices={sovn:"",dage:""};
 if(api){
  cancelEdit();
  $("rhythm-week").innerHTML="";$("rhythm-day-detail").innerHTML="";
  $("sleep-sessions").innerHTML="";$("sleep-day-summary").innerHTML="";
  $("sleep-notice").textContent="";$("rhythm-notice").textContent="";
  paintStatus();
 }
}
window.BabyRhythm={init,onView,refresh,reset,tick,summaryForDate,
 reference:{dayStats,weekStart,addDays,duration,awakeWindows}};
})();