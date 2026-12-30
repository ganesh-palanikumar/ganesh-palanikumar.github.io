// Draw only live light and pixel details. The original illustration stays intact.
function studioLights(canvas){
 const c=canvas.getContext('2d');
 if(!c)return ()=>{};
 // Fixed coordinates keep the constellations still between frames.
 let seed=43;
 const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 const scatter=(count,x,y,w,h)=>Array.from({length:count},()=>[x+rand()*w,y+rand()*h,rand()*6.283,rand()]);
 const stars=scatter(70,350,10,1180,270);
 const lights=scatter(80,530,460,500,61);
 const dust=scatter(24,1170,335,368,155);
 const flare=[[889,124],[1032,61],[1163,250],[1355,115],[1405,94],[1306,85],[758,123],[1107,32],[939,222],[1512,198]];
 const {cos,sin,round,PI}=Math;
 function dot(x,y,color,a,w=1,h=w){
  c.globalAlpha=Math.min(1,Math.max(0,a));
  c.fillStyle=color;
  c.fillRect(round(x*.5),round(y*.5),w,h);
 }
 function bloom(x,y,r,color,a){
  const g=c.createRadialGradient(x/2,y/2,0,x/2,y/2,r/2);
  g.addColorStop(0,color);g.addColorStop(1,'transparent');
  c.globalAlpha=a;c.fillStyle=g;c.fillRect((x-r)/2,(y-r)/2,r,r);
 }
 function star(x,y,r,a){
  const length=round(r);
  dot(x-length*2,y,'#ffdc98',a*.9,2*length+1,1);
  dot(x,y-length*2,'#ffdc98',a*.9,1,2*length+1);
  dot(x-2,y-2,'#fff9cd',a,3,3);
 }
 function meteor(t,start,period,x,y,dx,dy){
  const u=(t+period-start)%period/1.25;
  if(u>1)return;
  const strength=sin(u*PI)**.7;
  for(let i=0;i<38;i++){
   const v=u-i*.008;
   if(v<0)break;
   dot(x+dx*v,y+dy*v,i<6?'#fffddd':'#8dd7ff',strength*(1-i/38)**1.55,2,1);
  }
  const px=x+dx*u,py=y+dy*u;
  bloom(px,py,20,'#a4eaff',strength*.65);star(px,py,3,strength);
 }
 const glyphs={
  writing:['0110110','1111111','1111111','0111110','0011100','0001000'],
  games:['0011111111100','0111111111110','1110111110111','1100011101101','1110111110111','1111100011111','1110000000111','1100000000011'],
  engineering:['0010001000100','0100001000010','1000010000001','0100010000010','0010100000100']
 };
 function face(t,mode){
  const blink=t%5.3;
  if(!mode&&(blink<3.15||blink>3.42))return;
  // Cover just the original eyes during a blink or an interaction.
  dot(1579,384,'#0e3342',1,36,12);
  if(!mode){
   for(const x of [1584,1628])dot(x,397,'#adffea',1,9,2);
   return;
  }
  const pattern=glyphs[mode],p=mode==='writing'?4:3;
  pattern.forEach((line,y)=>[...line].forEach((v,x)=>{
   if(v==='1')dot(1614+(x-line.length/2)*2*p,395+(y-pattern.length/2)*2*p,mode==='writing'?'#ffaa8f':'#a5ffdf',1,p);
  }));
 }
 return function paint(t,mode){
  c.clearRect(0,0,992,397);
  c.globalCompositeOperation='lighter';
  for(const [x,y,p,s] of stars){
   const a=(.5+.5*sin(t*(1.5+s)+p))**4;
   dot(x,y,'#bddbff',a*.7,s>.68?2:1);
  }
  flare.forEach(([x,y],i)=>{
   const pulse=(.5+.5*cos(t*2.2+i*2.7))**8;
   if(pulse<.03)return;
   bloom(x,y,26,'#ffcd70',pulse*.38);star(x,y,4+4*pulse,pulse);
  });
  bloom(1294,174,95,'#ffcc82',.12+.04*sin(t*1.3));
  meteor(t,.85,12.1,1180,50,-331,173);
  meteor(t,6.3,15.9,1515,136,-223,135);
  for(const [x,y,p,s] of lights){
   const a=(.5+.5*sin(p+t*(1.1+s)))**4;
   dot(x,y,s<.25?'#77cbff':'#ffb451',a*.62,2,1);
  }
  // Sparse headlights along two of the roads in the valley.
  for(let k=0;k<5;k++){
   const u=(t*.032+k*.216)%1;
   const x=k%2?697+u*329:958-u*290,y=k%2?517-16*u:479+12*u;
   dot(x,y,k%2?'#ff7750':'#fff4bc',.87,2,1);dot(x-4,y,'#ffdbad',.48);
  }
  bloom(1448,339,122,'#ffa64a',.24+.035*sin(t*1.6));
  bloom(1406,531,136,'#ff9633',.085+.018*cos(t*2));
  for(const [x,y,p,s] of dust){
   const v=(t*(.045+s*.055)+p)%1;
   const px=x+13*sin(t*.75+p),py=y+35-91*v;
   const a=sin(v*PI)**2;
   if(s>.72)bloom(px,py,10,'#ffc57a',a*.46);
   dot(px,py,'#ffd489',a*.83,s>.6?2:1);
  }
  // Two columns of steam curl apart as they cool.
  for(let k=0;k<2;k++)for(let i=0;i<36;i++){
   const u=i/36,phase=10*u-2.8*t+k*2.7;
   const x=1434+(k?5:-5)+(4+u*13)*sin(phase)+8*u*sin(t*1.5+u*5);
   dot(x,459-96*u,'#ffddba',.25*(1-u**1.4)*(.7+.3*sin(phase*1.8)),2+round(3*u),2);
  }
  c.globalCompositeOperation='source-over';
  face(t,mode);
  c.globalCompositeOperation='lighter';
  bloom(1614,395,76,'#00dccf',mode ? .23 : .065+.025*cos(t*2.7));
  dot(1567,355+(t*21%85),'#72ffe5',.075,48,1);
  c.globalAlpha=1;c.globalCompositeOperation='source-over';
 };
}

export function initStudio(frame,dialog){
 const $=s=>frame.querySelector(s);
 $('.studioTools').hidden=false;
 const sky=$('.highSky');
 for(let i=0;i<52;i++){
  const star=document.createElementNS(sky.namespaceURI,'use');
  star.setAttribute('href',i%10?'#pinprick':'#gleam');
  star.setAttribute('x',((i*43+7)%101)+'%');
  star.setAttribute('y',((i*i*19+i*33+11)%77)+'%');
  star.setAttribute('opacity',.17+i%7*.095);
  star.style.animationDelay=-(i*13%48)/10+'s';
  sky.append(star);
 }
 const page=document.body,scene=$('.scene'),layers=scene.querySelectorAll('.studioArt');
 const objects=$('#deskObjects'),discover=$('#discover'),toggle=$('#studioMotion');
 const draw=studioLights($('#night'));
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const nextFrame=window.requestAnimationFrame.bind(window);
 let running=!motion.matches;
 try{if(localStorage.getItem('studio-motion')==='paused')running=false}catch{}
 let visible=false,mode='',clock=0,previous=0,timer=0,pending=false;
 const effects=new Set();
 const animate=(el,frames,duration=580,delay=0)=>{
  if(!running||!el?.animate)return;
  const animation=el.animate(frames,{duration,delay,fill:'backwards',easing:'cubic-bezier(.2,.82,.24,1)'});
  effects.add(animation);
  animation.oncancel=animation.onfinish=()=>effects.delete(animation);
 };
 function step(now){
  timer=0;
  if(!visible||!running||document.hidden||dialog.open){previous=0;return}
  if(!previous||now-previous>=43){
   if(previous)clock+=Math.min(100,now-previous)*.001;
   previous=now;draw(clock,mode);
  }
  timer=nextFrame(step);
 }
 const resume=()=>{if(!timer&&running&&visible&&!document.hidden&&!dialog.open)timer=nextFrame(step)};
 new IntersectionObserver(entries=>{
  visible=entries[0].isIntersecting;
  resume();
 }).observe(scene);
 document.addEventListener('visibilitychange',resume);
 dialog.addEventListener('close',resume);
 const updateMode=()=>{
  mode=objects.querySelector('a:is(:focus-visible,:hover)')?.dataset.link||'';
  if(!running)draw(clock,mode);
 };
 for(const name of ['pointerover','pointerout','focusin','focusout'])objects.addEventListener(name,()=>nextFrame(updateMode));
 function explore(enabled){
  discover.setAttribute('aria-pressed',enabled);
  objects.classList.toggle('exploring',enabled);
  discover.querySelector('span').textContent=enabled?'Hide labels':'Explore desk';
 }
 discover.onclick=()=>explore(!objects.classList.contains('exploring'));
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&objects.classList.contains('exploring')&&!dialog.open){
   explore(false);discover.focus({preventScroll:true});
  }
 });
 document.addEventListener('click',e=>{
  if(!discover.contains(e.target)&&!toggle.contains(e.target)&&objects.classList.contains('exploring'))explore(false);
 });
 // Wrap just the landscape to crop the drift inside its original frame.
 const river=$('#games .river'),vignette=document.createElement('div');
 vignette.className='valley';
 river.replaceWith(vignette);vignette.append(river);
 const leaves=document.createElement('div');leaves.className='leaves';leaves.ariaHidden='true';
 for(let i=0;i<11;i++){
  const leaf=document.createElement('i');
  leaf.style.cssText='left:'+(18+i*7)+'%;animation-delay:-'+((i*3.23)%9)+'s;animation-duration:'+(7+(i%4))+'s';
  leaves.append(leaf);
 }
 vignette.append(leaves);
 const windows=[$('.featureArt'),vignette,$('.shelf .spine')].filter(Boolean);
 const words=$('.introCopy');
 function position(){
  pending=false;
  const y=Math.max(0,scrollY),h=innerHeight;
  if(!running)return;
  const box=scene.getBoundingClientRect();
  if(box.bottom>=-5){
   const f=Math.min(1,Math.max(0,y/box.height));
   const mobile=scene.clientWidth<=720;
   const dy=f*(mobile?Math.min(56,box.height*.073):box.height*.22);
   const shift='translate3d(0,'+dy.toFixed(2)+'px,0) scale('+(1+f*(mobile ? .046 : .085)).toFixed(4)+')';
   layers.forEach(layer=>layer.style.transform=shift);
   words.style.transform='translate3d(0,'+(-32*f)+'px,0)';
   words.style.opacity=String(1-Math.min(.76,f*f*2));
   scene.style.setProperty('--evensong',Math.max(0,f-.2).toFixed(3));
  }
  for(const el of windows){
   const rect=el.getBoundingClientRect();
   if(rect.top>h+80||rect.bottom< -80)continue;
   const travel=Math.min(1,Math.max(-1,((h-rect.top)/(h+rect.height)-.5)*2));
   el.style.setProperty('--drift',travel.toFixed(4));
  }
 }
 const schedule=()=>{if(!pending){pending=true;nextFrame(position)}};
 window.addEventListener('scroll',schedule,{passive:true});
 window.addEventListener('resize',schedule);
 new ResizeObserver(schedule).observe(frame);
 function motionState(){
  page.classList.toggle('studioMoves',running);
  toggle.title=running?'Pause motion':'Play motion';
  toggle.setAttribute('aria-label',toggle.title);
  toggle.querySelector('use').setAttribute('href',running?'#pause':'#play');
  if(!running){
   for(const fx of effects)fx.cancel();
   cancelAnimationFrame(timer);timer=previous=0;
   layers.forEach(layer=>layer.style.transform='');
   words.style.transform=words.style.opacity='';
   scene.style.removeProperty('--evensong');
   windows.forEach(el=>el.style.removeProperty('--drift'));
  }
  draw(clock,mode);position();resume();
 }
 toggle.onclick=()=>{
  running=!running;
  try{localStorage.setItem('studio-motion',running?'playing':'paused')}catch{}
  motionState();
 };
 motion.addEventListener('change',e=>{if(e.matches){running=false;motionState()}});
 motionState();
 // Keep initial fragment navigation and browser scroll restoration instant.
 document.fonts.ready.then(()=>nextFrame(()=>page.classList.add('studioReady')));
 if(!location.hash&&scrollY<10){
  [...words.children].forEach((el,i)=>animate(el,[{opacity:.1,translate:'0 15px'},{opacity:1,translate:'0 0'}],600,70*i));
 }
 // Only animate once the item enters the viewport. No hidden initial states.
 const seen=new WeakSet();
 const reveal=new IntersectionObserver(entries=>{
  for(const entry of entries){
   if(!entry.isIntersecting)continue;
   const el=entry.target;
   reveal.unobserve(el);
   if(seen.has(el))continue;
   seen.add(el);
   if(!running||entry.boundingClientRect.top<innerHeight*.15)continue;
   if(el.classList.contains('sectionHead')){
    animate(el,[{opacity:.3,translate:'-15px 0'},{opacity:1,translate:'0 0'}],530);
    animate(el.querySelector('.pix'),[{translate:'0 0'},{translate:'0 -7px',offset:.4},{translate:'0 0'}],450,160);
    continue;
   }
   const card=el.matches('.workCard,.print');
   const index=card?[...el.parentNode.children].indexOf(el):0;
   const delay=innerWidth<740?0:index*75;
   if(el.matches('.featureArt,.valley,.print')){
    animate(el,[{clipPath:'inset(0 0 12% 0 round 8px)',translate:'0 26px',opacity:.22},
     {clipPath:'inset(0 0 0% 0 round 8px)',translate:'0 0',opacity:1}],760,delay);
   }else{
    animate(el,[{translate:'0 '+(card?34:24)+'px',opacity:.18},{translate:'0 0',opacity:1}],660,delay);
   }
  }
 },{rootMargin:'0px 0px -2% 0px'});
 const watch=area=>area.querySelectorAll('.sectionHead,.workCard,.essay>*,.upcoming,.gameLayout>*,.shelf>*,.print,.series h3,.aboutGrid>*').forEach(el=>{
  if(!seen.has(el))reveal.observe(el);
 });
 watch(frame);
 const cards=document.querySelectorAll('.dusk .workCard');
 for(const card of cards){
  card.addEventListener('pointermove',e=>{
   if(!running||e.pointerType!=='mouse')return;
   const b=card.getBoundingClientRect();
   card.style.setProperty('--px',Math.round(e.clientX-b.left)+'px');
   card.style.setProperty('--py',Math.round(e.clientY-b.top)+'px');
  });
  card.addEventListener('pointerenter',e=>{
   if(e.pointerType!=='mouse')return;
   const icon=card.querySelector('.pix');
   const poses=card.dataset.panel==='areq'?['translate(0)','translate(8px,-6px) rotate(7deg)','translate(0)']:
    ['translateY(0)','translateY(-6px) rotate(-6deg)','translateY(0) rotate(3deg)','translateY(0)'];
   animate(icon,poses.map(transform=>({transform})),610);
  });
 }
}
