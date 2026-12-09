
(function(){
'use strict';
var by=function(id){return document.getElementById(id)};
var stage=by('contrast-stage'),holder=by('contrast-motif'),player=by('contrast-player'),play=by('contrast-play'),speed=by('contrast-speed'),size=by('contrast-size'),mode=by('contrast-mode'),time=by('contrast-time'),notice=by('contrast-notice'),count=by('contrast-count'),clock=by('contrast-clock'),expand=by('contrast-expand'),settings=by('contrast-settings'),opts=by('contrast-options'),reveal=by('contrast-reveal');
if(!stage)return;
const circle=(x,y,r,f='#000')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'"/>';
const ellipse=(x,y,rx,ry,f='#000')=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+f+'"/>';
const rect=(x,y,w,h,f='#000',rx=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'" fill="'+f+'"/>';
const path=(d,f='#000')=>'<path d="'+d+'" fill="'+f+'"/>';
const line=(x1,y1,x2,y2,w=9)=>'<path d="M'+x1+' '+y1+'L'+x2+' '+y2+'" stroke="#000" stroke-width="'+w+'" stroke-linecap="round" fill="none"/>';
const polygon=(p,f='#000')=>'<polygon points="'+p+'" fill="'+f+'"/>';
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const radial=(n,fn)=>repeat(n,i=>'<g transform="rotate('+(360*i/n)+' 100 100)">'+fn(i)+'</g>');
const star=(n,r1=88,r2=38)=>polygon(Array.from({length:n*2},(_,i)=>{const a=i*Math.PI/n-Math.PI/2,r=i%2?r2:r1;return (100+Math.cos(a)*r).toFixed(1)+','+(100+Math.sin(a)*r).toFixed(1)}).join(' '));
const shapes=[],figures=[];
const add=(a,name,art)=>a.push({name,art});
for(const n of [2,3,4,5])add(shapes,n+' ringe',repeat(n,i=>circle(100,100,88-i*76/n,i%2?'#fff':'#000'))+circle(100,100,8,n%2?'#fff':'#000'));
for(const n of [3,4,5,6])add(shapes,n+' lodrette striber',repeat(n,i=>rect(15+i*170/n,15,85/n,170)));
for(const n of [3,4,5,6])add(shapes,n+' vandrette striber',repeat(n,i=>rect(15,15+i*170/n,170,85/n)));
for(const n of [3,4,5,6])add(shapes,n+' x '+n+' skakmønster',repeat(n*n,i=>(Math.floor(i/n)+i%n)%2===0?rect(10+(i%n)*180/n,10+Math.floor(i/n)*180/n,180/n,180/n):''));
for(const n of [3,4,5,6])add(shapes,n+' prikker pr. række',repeat(n*n,i=>circle(20+(i%n)*160/(n-1),20+Math.floor(i/n)*160/(n-1),Math.min(16,54/n))));
for(const n of [4,5,6,8])add(shapes,n+'-takket stjerne',star(n));
for(const n of [4,6,8,10])add(shapes,n+' solstråler',circle(100,100,36)+radial(n,()=>rect(91,9,18,40,'#000',6)));
for(const n of [3,4,5])add(shapes,n+' trekanter',repeat(n,i=>'<g transform="translate('+((i-(n-1)/2)*160/n)+' 0)">'+polygon('100,27 '+(100-65/n)+',173 '+(100+65/n)+',173')+'</g>'));
for(const n of [3,4,5])add(shapes,n+' diamanter',repeat(n,i=>'<g transform="translate('+((i-(n-1)/2)*160/n)+' 0)">'+polygon('100,25 '+(100+70/n)+',100 100,175 '+(100-70/n)+',100')+'</g>'));
add(shapes,'Bølger',repeat(4,i=>'<path d="M12 '+(35+i*42)+' Q55 '+(5+i*42)+' 100 '+(35+i*42)+' T188 '+(35+i*42)+'" stroke="#000" stroke-width="14" fill="none" stroke-linecap="round"/>'));
add(shapes,'Zigzag',repeat(3,i=>'<path d="M12 '+(40+i*52)+' l30 -22 30 22 30 -22 30 22 30 -22 26 22" fill="none" stroke="#000" stroke-width="13" stroke-linejoin="round"/>'));
add(shapes,'Spiral','<path d="M100 100 C65 65 54 117 85 134 C131 161 164 112 143 73 C111 19 36 42 23 98 C6 169 99 208 163 160" fill="none" stroke="#000" stroke-width="17" stroke-linecap="round"/>');
add(shapes,'Kryds',rect(78,12,44,176)+rect(12,78,176,44));
add(shapes,'Diamant',polygon('100,8 192,100 100,192 8,100')+polygon('100,51 149,100 100,149 51,100','#fff'));
add(shapes,'Kvadrater',rect(12,12,176,176)+rect(40,40,120,120,'#fff')+rect(65,65,70,70));
const eyes=(x1=76,x2=124,y=91)=>circle(x1,y,8)+circle(x2,y,8);
const smile='<path d="M73 122 Q100 152 127 122" fill="none" stroke="#000" stroke-width="9" stroke-linecap="round"/>';
add(figures,'Smilende ansigt',circle(100,100,88)+circle(100,100,76,'#fff')+eyes()+smile);
add(figures,'Bamse',circle(40,39,30)+circle(160,39,30)+circle(100,105,78)+circle(100,105,65,'#fff')+eyes()+ellipse(100,121,15,10)+smile);
add(figures,'Kanin',ellipse(68,45,20,43)+ellipse(132,45,20,43)+ellipse(68,42,8,29,'#fff')+ellipse(132,42,8,29,'#fff')+circle(100,121,63)+circle(100,121,51,'#fff')+eyes(80,120,110)+circle(100,130,8));
add(figures,'Kat',polygon('28,72 29,14 78,43 122,43 171,14 172,72')+ellipse(100,112,81,75)+ellipse(100,114,65,60,'#fff')+eyes(75,125,94)+polygon('89,115 111,115 100,130')+line(15,110,48,116,6)+line(15,139,48,132,6)+line(152,116,185,110,6)+line(152,132,185,139,6));
add(figures,'Ugle',ellipse(100,108,77,82)+polygon('31,58 28,10 80,44 120,44 172,10 169,58')+circle(67,83,29,'#fff')+circle(133,83,29,'#fff')+circle(67,83,12)+circle(133,83,12)+polygon('88,111 112,111 100,137','#fff')+ellipse(100,155,37,23,'#fff'));
add(figures,'Fisk',ellipse(93,100,72,48)+polygon('141,100 192,44 192,156')+circle(59,88,10,'#fff')+path('M29 112 Q47 131 68 111','#fff'));
add(figures,'Sommerfugl',ellipse(53,61,42,48)+ellipse(147,61,42,48)+ellipse(57,139,35,38)+ellipse(143,139,35,38)+ellipse(100,105,12,73)+circle(53,61,17,'#fff')+circle(147,61,17,'#fff')+circle(57,139,12,'#fff')+circle(143,139,12,'#fff')+line(100,42,79,12,6)+line(100,42,121,12,6));
add(figures,'Bi',ellipse(64,58,39,28)+ellipse(136,58,39,28)+ellipse(100,116,60,74)+rect(47,83,106,14,'#fff')+rect(44,119,112,15,'#fff')+rect(63,155,74,13,'#fff')+circle(100,49,26)+line(90,35,70,12,6)+line(110,35,130,12,6));
add(figures,'Mariehøne',ellipse(100,111,76,79)+circle(100,37,31)+rect(96,44,8,145,'#fff')+circle(63,89,13,'#fff')+circle(137,89,13,'#fff')+circle(63,143,13,'#fff')+circle(137,143,13,'#fff'));
add(figures,'Hval',path('M15 104 Q16 50 91 61 Q135 62 146 91 Q158 79 183 65 L177 109 Q165 124 146 122 Q137 168 75 168 Q12 164 15 104Z')+circle(48,100,8,'#fff')+path('M72 48 Q39 24 61 12 Q79 13 83 46 Q94 8 111 19 Q123 35 89 49Z'));
add(figures,'Elefant',ellipse(94,103,63,52)+ellipse(134,81,43,44)+ellipse(125,87,27,34,'#fff')+rect(47,126,22,55)+rect(104,126,22,55)+path('M156 78 Q184 83 181 130 Q184 155 164 163 Q147 168 144 153 Q163 158 163 128 L154 103Z')+circle(152,75,6));
add(figures,'Fugl',ellipse(91,115,65,48)+circle(135,64,36)+polygon('162,57 190,69 162,81')+polygon('41,105 7,57 60,82')+ellipse(83,116,32,19,'#fff')+circle(145,57,7,'#fff')+line(84,150,78,180,7)+line(108,150,113,180,7));
add(figures,'Hjerte',path('M100 180 C79 160 8 115 8 63 C8 11 71 4 100 52 C129 4 192 11 192 63 C192 115 121 160 100 180Z'));
add(figures,'Måne',circle(100,100,88)+circle(143,67,75,'#fff')+('<g transform="translate(104 4) scale(.43)">'+star(5)+'</g>'));
add(figures,'Blomst',radial(8,()=>ellipse(100,42,20,36))+circle(100,100,31)+circle(100,100,17,'#fff'));
add(figures,'Træ',circle(100,57,50)+circle(57,91,40)+circle(143,91,40)+rect(86,100,28,85));
add(figures,'Hus',polygon('8,90 100,8 192,90')+rect(31,83,138,101)+rect(81,123,38,61,'#fff')+rect(42,99,27,28,'#fff')+rect(131,99,27,28,'#fff'));
add(figures,'Sejlbåd',polygon('100,10 100,119 18,119')+polygon('110,33 181,119 110,119')+path('M10 132 H190 L163 177 H38Z'));
add(figures,'Bil',rect(15,91,170,57,'#000',18)+polygon('42,94 65,48 135,48 160,94')+polygon('61,87 75,61 96,61 96,87','#fff')+polygon('105,61 125,61 141,87 105,87','#fff')+circle(52,151,23)+circle(148,151,23)+circle(52,151,10,'#fff')+circle(148,151,10,'#fff'));
add(figures,'Regnbue',repeat(4,i=>'<path d="M'+(12+i*20)+' 152 A'+(88-i*20)+' '+(88-i*20)+' 0 0 1 '+(188-i*20)+' 152" stroke="#000" stroke-width="10" fill="none"/>'));
add(figures,'Paraply',path('M10 99 A90 90 0 0 1 190 99 Q167 77 145 99 Q122 77 100 99 Q77 77 55 99 Q32 77 10 99Z')+'<path d="M100 91 V165 Q100 193 125 178" stroke="#000" stroke-width="10" fill="none" stroke-linecap="round"/>');
add(figures,'Balloner',ellipse(57,65,35,48)+ellipse(143,65,35,48)+ellipse(100,48,32,43)+line(57,111,100,185,5)+line(143,111,100,185,5)+line(100,91,100,185,5));

add(figures,'Hund',ellipse(38,88,28,58)+ellipse(162,88,28,58)+circle(100,105,73)+circle(100,105,60,'#fff')+eyes(76,124,94)+ellipse(100,124,15,10)+smile);
add(figures,'Panda',circle(43,37,29)+circle(157,37,29)+circle(100,108,77)+circle(100,108,67,'#fff')+ellipse(70,91,24,30)+ellipse(130,91,24,30)+circle(73,91,9,'#fff')+circle(127,91,9,'#fff')+ellipse(100,126,14,9));
add(figures,'Pingvin',ellipse(100,112,68,82)+ellipse(100,125,43,59,'#fff')+circle(100,54,49)+circle(82,52,10,'#fff')+circle(118,52,10,'#fff')+polygon('86,72 114,72 100,91','#fff')+ellipse(72,187,25,9)+ellipse(128,187,25,9));
add(figures,'Skildpadde',ellipse(95,104,72,56)+circle(169,91,24)+ellipse(45,53,18,24)+ellipse(45,156,18,24)+ellipse(128,53,18,24)+ellipse(128,156,18,24)+circle(177,83,5,'#fff')+ellipse(95,104,42,30,'#fff')+ellipse(95,104,26,17));
add(figures,'Snegl',path('M12 145 Q23 110 75 119 H139 Q138 67 161 58 Q190 52 190 96 L190 155 H12Z')+circle(77,98,57)+circle(77,98,41,'#fff')+circle(77,98,25)+circle(77,98,10,'#fff')+circle(170,82,6,'#fff')+line(156,65,146,34,6)+line(176,63,187,34,6));
add(figures,'Raket',path('M100 8 Q148 49 143 122 L129 147 H71 L57 122 Q52 49 100 8Z')+circle(100,76,23,'#fff')+polygon('59,105 25,155 71,147')+polygon('141,105 175,155 129,147')+polygon('75,155 100,195 125,155'));
add(figures,'Lastbil',rect(9,43,112,103)+rect(124,85,47,61)+polygon('171,85 194,112 194,146 171,146')+rect(133,95,33,24,'#fff')+circle(48,151,23)+circle(157,151,23)+circle(48,151,10,'#fff')+circle(157,151,10,'#fff'));
add(figures,'Sky',circle(45,113,35)+circle(83,83,48)+circle(135,99,42)+circle(164,125,28)+rect(45,113,119,42));
add(figures,'Æble',path('M100 60 C28 18 2 89 30 151 Q56 204 100 177 Q144 204 170 151 C198 89 172 18 100 60Z')+line(100,63,107,21,9)+ellipse(131,27,24,12));
add(figures,'Kop',rect(24,49,116,117,'#000',20)+circle(149,99,38)+circle(149,99,23,'#fff')+rect(29,60,101,15,'#fff')+rect(16,177,168,12));
for(const n of [2,3,4,5])add(shapes,n+' diagonale bånd','<g transform="rotate(45 100 100)">'+repeat(n,i=>rect(15+i*170/n,0,85/n,200))+'</g>');
for(const n of [4,5,6,7,8,9])add(shapes,n+' kronblade',radial(n,()=>ellipse(100,49,17,36))+circle(100,100,22));
for(const n of [2,3,4,5])add(shapes,n+' rækker halvmåner',repeat(n,i=>circle(100,25+i*150/(n-1),20)+circle(110,20+i*150/(n-1),15,'#fff')));

const all=shapes.concat(figures);
var isTV=document.body.classList.contains('contrast-tv');
var direction='right',deck=all.slice(),idx=0,frame=0,last=null,elapsed=0,phase=0,stillElapsed=0,playing=false,expanded=isTV,menuTimer=0,geom={w:0,h:0,s:0},storageKey='contrast-player-v2';
function mix(a){var b=a.slice();for(var i=b.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),v=b[i];b[i]=b[j];b[j]=v}return b}
function validDirection(d){return ['right','left','down','up'].indexOf(d)>=0}
function setDirection(d){if(!validDirection(d))return;direction=d;phase=0;updateDirections();move();save()}
function updateDirections(){Array.prototype.forEach.call(document.querySelectorAll('[data-contrast-dir]'),function(b){b.setAttribute('aria-pressed',String(b.getAttribute('data-contrast-dir')===direction))})}
function save(){try{localStorage.setItem(storageKey,JSON.stringify({direction:direction,speed:speed.value,size:size.value,mode:mode.value,time:time.value}))}catch(e){}}
function load(){try{var p=JSON.parse(localStorage.getItem(storageKey)||'{}');if(validDirection(p.direction))direction=p.direction;[speed,size,mode,time].forEach(function(e){var k=e.id.slice(9);if(Array.prototype.some.call(e.options,function(o){return o.value===p[k]}))e.value=p[k]})}catch(e){}}
function display(){var m=deck[idx];if(!m)return;holder.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">'+m.art+'</svg>';stage.setAttribute('aria-label','Sort-hvidt motiv: '+m.name);count.textContent=(idx+1)+' / '+deck.length+' · '+m.name}
function shuffleDeck(){var a=mode.value==='shapes'?shapes:mode.value==='figures'?figures:all;deck=mix(a);idx=0;display()}
function next(delta){idx=(idx+delta+deck.length)%deck.length;display()}
function measure(){var w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;var s=Math.max(1,Math.floor(Math.min(w,h)*Number(size.value)));geom={w:w,h:h,s:s};holder.style.width=s+'px';holder.style.height=s+'px';move()}
function move(){var w=geom.w,h=geom.h,s=geom.s;if(!w||!h)return;var x=(w-s)/2,y=(h-s)/2;
 if(Number(speed.value)>0&&(playing||phase!==0)){if(direction==='right')x=-s+(w+s)*phase;else if(direction==='left')x=w-(w+s)*phase;else if(direction==='down')y=-s+(h+s)*phase;else y=h-(h+s)*phase}
 holder.style.transform='translate3d('+x.toFixed(2)+'px,'+y.toFixed(2)+'px,0)';}
function clockUpdate(){var n=Math.max(0,Math.ceil(Number(time.value)-elapsed));clock.textContent=Math.floor(n/60)+':'+('0'+n%60).slice(-2)}
function showMenu(){clearTimeout(menuTimer);player.classList.remove('contrast-clean')}
function scheduleHide(){clearTimeout(menuTimer);if(expanded&&playing)menuTimer=setTimeout(function(){if(!opts.contains(document.activeElement)&&document.activeElement!==settings){player.classList.add('contrast-clean');if(isTV)reveal.focus();else if(document.activeElement&&document.activeElement.blur)document.activeElement.blur()}},3500)}
function hideSettings(){opts.hidden=true;settings.setAttribute('aria-expanded','false')}
function pause(msg){playing=false;cancelAnimationFrame(frame);frame=0;last=null;play.textContent='Start';notice.textContent=msg||'';showMenu();clockUpdate();move()}
function tick(t){if(!playing)return;var dt=last===null?0:Math.min((t-last)/1000,.1);last=t;elapsed+=dt;
 if(elapsed>=Number(time.value)){phase=0;pause('Tid til en pause. Tryk Start, hvis I vil fortsætte.');return}
 var p=Number(speed.value);if(p>0){phase+=dt/p;if(phase>=1){phase=phase%1;if(mode.value!=='single')next(1)}}else{stillElapsed+=dt;if(stillElapsed>=8){stillElapsed=0;if(mode.value!=='single')next(1)}}
 move();clockUpdate();frame=requestAnimationFrame(tick)}
function start(){if(playing){pause();return}if(elapsed>=Number(time.value)){elapsed=0;phase=0;stillElapsed=0}last=null;playing=true;notice.textContent='';play.textContent='Pause';if(expanded){hideSettings();scheduleHide()}measure();frame=requestAnimationFrame(tick)}
function fullscreen(on){expanded=on;player.classList.toggle('contrast-expanded',on);document.body.classList.toggle('contrast-lock',on);expand.setAttribute('aria-pressed',String(on));expand.textContent=on?'Luk fuldskærm':'Fuldskærm';showMenu();if(on&&playing){hideSettings();scheduleHide()}requestAnimationFrame(measure)}
function actualFullscreen(){var root=document.documentElement;try{var req=root.requestFullscreen||root.webkitRequestFullscreen;if(req){var p=req.call(root);if(p&&p.catch)p.catch(function(){})}}catch(e){}}
play.addEventListener('click',start);
by('contrast-prev').addEventListener('click',function(){next(-1)});
by('contrast-next').addEventListener('click',function(){next(1)});
settings.addEventListener('click',function(){opts.hidden=!opts.hidden;settings.setAttribute('aria-expanded',String(!opts.hidden));if(opts.hidden)scheduleHide();else showMenu()});
expand.addEventListener('click',function(){if(isTV){actualFullscreen();hideSettings();scheduleHide()}else fullscreen(!expanded)});
reveal.addEventListener('click',function(){showMenu();play.focus();scheduleHide()});
stage.addEventListener('click',function(){if(expanded){if(player.classList.contains('contrast-clean')){showMenu();scheduleHide()}else if(playing){hideSettings();player.classList.add('contrast-clean')}}});
Array.prototype.forEach.call(document.querySelectorAll('[data-contrast-dir]'),function(b){b.addEventListener('click',function(){setDirection(b.getAttribute('data-contrast-dir'))})});
speed.addEventListener('change',function(){phase=0;stillElapsed=0;move();save()});
size.addEventListener('change',function(){measure();save()});
mode.addEventListener('change',function(){if(mode.value!=='single')shuffleDeck();save()});
time.addEventListener('change',function(){elapsed=0;clockUpdate();save()});
document.addEventListener('keydown',function(e){
 if(!isTV&&!expanded)return;
 var k=e.key||'',code=e.keyCode;
 if(player.classList.contains('contrast-clean')&&(k==='Enter'||k==='Escape'||k.indexOf('Arrow')===0||[13,27,37,38,39,40,461].indexOf(code)>=0)){e.preventDefault();showMenu();play.focus();scheduleHide();return}
 if(k==='Escape'||code===461){if(isTV){pause();play.focus()}else{fullscreen(false)}return}
 if(!isTV)return;
 if(k==='MediaPlayPause'||code===179){e.preventDefault();start();return}
 var key=k||({37:'ArrowLeft',38:'ArrowUp',39:'ArrowRight',40:'ArrowDown'}[code]);
 if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].indexOf(key)<0||document.activeElement.tagName==='SELECT')return;
 var buttons=Array.prototype.filter.call(player.querySelectorAll('button,select'),function(b){return b.offsetWidth&&b.offsetHeight&&b!==reveal});
 var active=document.activeElement,rect=active.getBoundingClientRect(),cx=rect.left+rect.width/2,cy=rect.top+rect.height/2,best=null,score=Infinity;
 buttons.forEach(function(b){if(b===active)return;var r=b.getBoundingClientRect(),dx=r.left+r.width/2-cx,dy=r.top+r.height/2-cy,primary=key==='ArrowLeft'?-dx:key==='ArrowRight'?dx:key==='ArrowUp'?-dy:dy,secondary=key==='ArrowLeft'||key==='ArrowRight'?Math.abs(dy):Math.abs(dx);if(primary>3&&primary+secondary*3<score){score=primary+secondary*3;best=b}});
 if(best){e.preventDefault();best.focus()}else if(buttons.indexOf(active)<0){e.preventDefault();play.focus()}
});
document.addEventListener('visibilitychange',function(){if(document.hidden&&playing)pause()});
window.addEventListener('resize',measure);
if(typeof ResizeObserver!=='undefined')new ResizeObserver(measure).observe(stage);
function reset(){if(playing)pause();elapsed=0;phase=0;clockUpdate();if(expanded&&!isTV)fullscreen(false);move()}
window.ContrastPlay={onView:function(v){if(v==='kontrast')requestAnimationFrame(measure);else reset()},reset:reset};
load();updateDirections();if(mode.value!=='single')shuffleDeck();else display();clockUpdate();measure();
if(isTV){hideSettings();expand.textContent='TV-fuldskærm';if(!window.matchMedia||!window.matchMedia('(prefers-reduced-motion: reduce)').matches)start();else play.focus()}
})();
