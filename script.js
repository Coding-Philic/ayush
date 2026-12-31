// Ayush Verma portfolio details, academics, projects, and skills.
const contact = { email: 'ayushmanu9580@gmail.com', phone: '+91 95804 17795' };
const projects = [
  ['Market Research Study','Consumer Behavior','Primary survey of 120+ local buyers analyzing brand preference, pricing sensitivity and everyday retail buying triggers across consumer categories.'],
  ['SWOT & Brand Audit','Strategic Management','Competitive SWOT evaluation of regional FMCG positioning, identifying distribution gaps, brand recall drivers and practical market expansion opportunities.'],
  ['Campus Event Ops','Operations & Coordination','End-to-end budgeting, schedule planning and team coordination for college events—ensuring timely execution and smooth guest handling.'],
  ['Sales & Margin Tracker','Financial Accounting','Structured spreadsheet workbook with pivot summaries, expense ratios, inventory checks and quarterly sales projections.'],
  ['Business Pitch Deck','Entrepreneurship','Go-to-market plan for a student-focused service idea covering customer segments, pricing tiers, operational workflow and break-even timelines.'],
  ['HR & Team Case Study','Organizational Behavior','Case study on workplace communication, active listening, conflict resolution and team motivation strategies in fast-paced environments.'],
  ['Retail Operations Study','Supply Chain & Ops','Store-level workflow analysis mapping stock replenishment, shelf visibility, queue management and customer turnaround times.'],
  ['Customer Feedback Audit','Service Management','Structured post-purchase feedback analysis converting buyer responses and complaints into actionable service quality improvements.'],
  ['Digital Outreach Plan','Business Communication','Local business promotion strategy combining clear customer messaging, content schedules and lead-response tracking.']
];
const services = [
  ['Pursuing BBA — Khwaja Moinuddin Chishti Language University','Undergraduate Degree · Ongoing','Currently pursuing Bachelor of Business Administration (BBA), building strong foundations in management principles, business communication, accounting, marketing and operations.','M12 3l9 4.5-9 4.5-9-4.5L12 3zM5 10.5v5c0 2 3.1 3.5 7 3.5s7-1.5 7-3.5v-5'],
  ['Intermediate — Bhagwaan Bux Singh Inter College','UP Board · Completed 2024','Completed senior secondary education under the UP Board in 2024, strengthening analytical reasoning, academic discipline and written communication.','M4 19.5A2.5 2.5 0 0 1 6.5 17H20M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z'],
  ['High School — St. Gabriel’s Convent School','CBSE Board · Completed 2022','Completed high school under the CBSE Board in 2022, developing fluency in English and Hindi alongside consistent timekeeping and teamwork habits.','M22 10v6M2 10l10-5 10 5-10 5zM6 12v5c3 3 9 3 12 0v-5'],
  ['Future Goal — Growth in Management Field','Career Focus · Leadership & Operations','Focused on growing into the management field by combining structured planning, dependable follow-through and collaborative team coordination.','M3 3v18h18M8 16v-4m5 4V5m5 11V9'],
  ['Open to Opportunities in Any Field','Adaptable · Quick Learner','Always willing to learn new skills and step into any industry or role where honesty, hard work, politeness and active problem-solving add value.','M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm0 6v4l3 3'],
  ['Personal Profile & Background','DOB: 27/02/2004 · Indian','Son of Manoj Kumar. Single, fluent in English and Hindi. Friendly, helpful, outgoing and tactful—able to work independently in busy settings or as part of a team.','M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z']
];
const skills = [
  ['Time Management','Good timekeeper & punctual delivery','Core Strength'],['Team Collaboration','Effective in team & solo settings','Core Strength'],
  ['Problem Solving','Active listener & tactful approach','Core Strength'],['Management Basics','Planning, coordination & operations','BBA Focus'],
  ['Communication','Friendly, polite & clear speaker','English & Hindi'],['Adaptability','Willing to learn skills in any field','Core Strength'],
  ['MS Excel & Office','Spreadsheets, trackers & reports','Proficient'],['Presentations & Research','Case studies, audits & pitch decks','Proficient']
];
const toolkit = [
  ['Management','Teamwork','Timekeeping','Active Listening','Problem Solving','Adaptability','Coordination','Planning','Customer Care'],
  ['MS Excel','PowerPoint','MS Word','Google Sheets','Google Docs','Canva','English','Hindi','Research','Reporting']
];
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const clamp = x => Math.max(0, Math.min(1,x));
const smooth = x => (x=clamp(x), x*x*(3-2*x));
const lerp = (a,b,k) => a+(b-a)*k;
const motion = matchMedia('(prefers-reduced-motion: reduce), (max-height:500px)');
const icon = path => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+path+'"/></svg>';

// The same portrait and lighting are clipped into five independently moving pieces.
const shapes = [
 [[0,0],[188,0],[417,632],[307,1000],[0,1000]],
 [[201,0],[487,0],[638,469],[428,617]],
 [[498,0],[788,0],[653,456]],
 [[803,0],[1000,0],[1000,1000],[849,1000],[666,487]],
 [[431,652],[651,509],[833,1000],[319,1000]]
];
const travel = [[-27,4,-10],[-11,-45,-12],[3,-51,5],[27,-5,12],[5,14,5]];
// Cut corners along the edges and join with quadratic curves.
function rounded(points) {
  const near = (p,q) => {
    const t = Math.min(.28,11/Math.hypot(p[0]-q[0],(p[1]-q[1])*.5));
    return p.map((n,j)=>lerp(n,q[j],t));
  };
  return points.map((p,i)=>{
    const n=points.length;
    return (i?'L':'M')+near(p,points[(i+n-1)%n])+'Q'+p+' '+near(p,points[(i+1)%n]);
  }).join(' ')+'Z';
}
// Rasterize the artwork only after image load or a resize. The browser then
// needs to composite just five tightly cropped textures to move the pieces.
const panels = $('#panels'), copy = $('.copy'), portrait = $('figure img');
const pieces = shapes.map(points=>{
  const piece = document.createElement('canvas');
  piece.className = 'pane';
  panels.append(piece);
  const range = axis => {
    const values=points.map(p=>p[axis]);
    const min=Math.min(...values)-3, size=Math.max(...values)+3-min;
    return [min,size,(values.reduce((s,v)=>s+v,0)/points.length-min)/size];
  };
  const [x,w,cx]=range(0),[y,h,cy]=range(1);
  Object.assign(piece.style,{
    left:x/10+'%',top:y/10+'%',width:w/10+'%',height:h/10+'%',
    transformOrigin:cx*100+'% '+cy*100+'%'
  });
  return {piece,x,y,w,h,path:new Path2D(rounded(points)),lift:0};
});
function ramp(gradient, stops){
  for(const [offset,color] of stops)gradient.addColorStop(offset,color);
  return gradient;
}
let feathered;
function photo(){
  if(feathered)return feathered;
  feathered=document.createElement('canvas');
  feathered.width=portrait.naturalWidth;
  feathered.height=portrait.naturalHeight;
  const c=feathered.getContext('2d');
  c.drawImage(portrait,0,0);
  c.globalCompositeOperation='destination-in';
  c.fillStyle=ramp(c.createLinearGradient(0,0,feathered.width,0),
    [[0,'transparent'],[.16,'black'],[.84,'black'],[1,'transparent']]);
  c.fillRect(0,0,feathered.width,feathered.height);
  return feathered;
}
function paintScene(ctx, width, height, left){
  const light=(x,y,w,h,color)=>{
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(w,h);
    ctx.fillStyle=ramp(ctx.createRadialGradient(0,0,0,0,0,1),[[0,color],[1,color+'00']]);
    ctx.fillRect(-1,-1,2,2);
    ctx.restore();
  };
  ctx.fillStyle=ramp(ctx.createLinearGradient(0,0,1000,600),[
    [0,'#171108'],[.25,'#0d0a05'],[.6,'#1f1506'],[1,'#0a0804']
  ]);
  ctx.fillRect(0,0,1000,1000);
  if(left){
    light(415,574,180,465,'#5e3e0a');
    light(201,1045,126,197,'#b57900');
  }else{
    light(646,595,254,850,'#d49400');
    light(421,1060,194,505,'#b87c00');
    light(719,30,201,380,'#c98b00');
    if(portrait.naturalWidth){
      const pw=1080*height/width*portrait.naturalWidth/portrait.naturalHeight;
      const x=647-pw/2;
      ctx.drawImage(photo(),x,0,pw,1080);
    }
  }
  ctx.globalCompositeOperation='screen';
  // The light streaks fade along their axes and are baked into each panel.
  for(const [x,y,u,v] of [[205,-20,319,296],[880,-30,688,513],[288,1090,433,683]]){
    ctx.beginPath();
    ctx.moveTo(x,y);
    ctx.lineTo(u,v);
    for(const [size,color] of [[51,'#c9880013'],[34,'#d9950030'],[21,'#e8a81060'],[12,'#f2b92996'],[5,'#f7cf5a'],[1.6,'#fff4c7']]){
      ctx.strokeStyle=ramp(ctx.createLinearGradient(x,y,u,v),
        [[0,color],[.4,color],[1,'transparent']]);
      ctx.lineWidth=size;
      ctx.stroke();
    }
  }
  ctx.strokeStyle='#f5cf6e66';ctx.lineWidth=.8;
  ctx.stroke(new Path2D('M914 0L778 392M329 0L317 180M97 0L174 180M0 991L425 795M792 170L987 202M843 495L1000 490M391 736L276 1010M257 161L471 161'));
}
let panelW=0,panelH=0,dirtyHero=true;
function drawPanels(){
  panelW=panels.clientWidth;panelH=panels.clientHeight;
  if(!panelW||!panelH)return;
  const ratio=Math.min(devicePixelRatio,2,Math.sqrt(3200000/(panelW*panelH)));
  for(const [i,{piece,x,y,w,h,path}] of pieces.entries()){
    piece.width=Math.ceil(panelW*ratio*w/1000);
    piece.height=Math.ceil(panelH*ratio*h/1000);
    const ctx=piece.getContext('2d');
    ctx.scale(piece.width/w,piece.height/h);
    ctx.translate(-x,-y);
    ctx.save();
    ctx.clip(path);
    paintScene(ctx,panelW,panelH,i===0);
    ctx.restore();
    ctx.lineWidth=1400/panelW;
    ctx.strokeStyle=ramp(ctx.createLinearGradient(x,y,x+w*.68,y+h),[
      [0,'#ffefc484'],[.26,'#ffffff26'],[.56,'#e5b33dab'],[.76,'#f2c95e42'],[1,'#ffefc488']
    ]);
    ctx.stroke(path);
  }
  dirtyHero=true;
}
new ResizeObserver(drawPanels).observe(panels);
if(!portrait.complete)portrait.addEventListener('load',drawPanels,{once:true});

// Sample the stationary coordinate system so moving edges can't repeatedly
// switch the hovered panel under a still pointer.
let hot=-1,px=0,py=0,tiltX=0,tiltY=0,spread=0,prevIntro=-1;
const hit=document.createElement('canvas').getContext('2d');
const stage=$('.stage');
stage.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse'||motion.matches)return;
  const box=panels.getBoundingClientRect();
  px=(e.clientX-box.left)/box.width-.5;
  py=(e.clientY-box.top)/box.height-.5;
  hot=pieces.findIndex(({path})=>hit.isPointInPath(path,(px+.5)*1000,(py+.5)*1000));
},{passive:true});
function release(){hot=-1;px=py=0}
stage.addEventListener('pointerleave',release);
window.addEventListener('blur',release);
const damp=(a,b,speed,dt)=>Math.abs(a-b)<.00012?b:lerp(a,b,1-Math.exp(-dt*speed));
function fracture(y,t,dt){
  const still=motion.matches;
  const target=still?0:smooth((y/innerHeight-.045)/.76);
  const intro=still?0:(1-smooth((t-1020)/1120))*.38;
  const k=still?0:damp(spread,target,14,dt);
  const hover=still||y>innerHeight*.08?-1:hot;
  const tx=damp(tiltX,px,11,dt),ty=damp(tiltY,py,11,dt);
  if(!dirtyHero&&intro===prevIntro&&spread===k&&tx===tiltX&&ty===tiltY&&
     pieces.every(({lift},i)=>lift===Number(i===hover)))return;
  dirtyHero=false;prevIntro=intro;spread=k;tiltX=tx;tiltY=ty;
  pieces.forEach((item,i)=>{
    const [x,v,r]=travel[i],a=k+intro;
    const f=item.lift=still?0:damp(item.lift,Number(i===hover),10,dt);
    item.piece.style.transform='translate3d('+(x*a*panelW/100)+'px,'+(v*a*panelH/100)+'px,'+(32*f)+'px) rotate('+r*a+'deg) rotateX('+(-ty*5*f)+'deg) rotateY('+(tx*5*f)+'deg)';
  });
  copy.style.transform=innerWidth>800?'translate3d('+(-70*k)+'%,-50%,0)':'none';
  copy.style.opacity=1-k;
}

// Mobile menu and section-aware navigation.
const header=$('header'),menu=$('.hamburger');
function toggleMenu(open){
  header.classList.toggle('expanded',open);
  menu.setAttribute('aria-expanded',String(open));
}
menu.onclick=()=>toggleMenu(!header.classList.contains('expanded'));
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggleMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggleMenu(false)});
let lastY=0;
const links=$$('nav a');
const sections=links.map(link=>$(link.hash));
function navigation(y){
  const positions=sections.map(el=>el.getBoundingClientRect());
  if(y<70||y<lastY-3) header.classList.remove('away');
  else if(y>lastY+3&&y>innerHeight*.23&&!header.classList.contains('expanded'))header.classList.add('away');
  if(Math.abs(y-lastY)>3)lastY=y;
  links.forEach((link,i)=>{
    const rect=positions[i];
    link.classList.toggle('current',rect.top<=innerHeight*.4&&rect.bottom>innerHeight*.4);
  });
}


// Campaign detail viewer with keyboard and touch-friendly buttons.
const work=$('#work'),gallery=$('.gallery'),dialog=$('dialog');
let active=0;
function showProject(index){
  active=(index+projects.length)%projects.length;
  const [title,channel,description]=projects[active];
  $('.project-image').src='assets/campaign-'+(active+1)+'.webp';
  $('.detail .eyebrow').textContent=channel;
  $('#project-title').textContent=title;
  $('.description').textContent=description;
  $('.browse span').textContent=(active+1)+' / '+projects.length;
  if(!dialog.open)dialog.showModal();
}
gallery.innerHTML=projects.map(([name],i)=>`<button class="project" aria-label="View ${name} project"><span class="tile"><img src="assets/campaign-${i+1}.webp" alt=""><b>${name}</b></span></button>`).join('');
const cards=$$('.project');
cards.forEach((card,i)=>card.onclick=()=>showProject(i));
$('.close').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
$('.browse button').onclick=()=>showProject(active-1);
$('.browse button:last-child').onclick=()=>showProject(active+1);
dialog.addEventListener('keydown',e=>{
  if(e.key==='ArrowRight')showProject(active+1);
  if(e.key==='ArrowLeft')showProject(active-1);
});
$('.skip').onclick=()=>{
  window.scrollTo({top:work.offsetTop+work.offsetHeight-$('.pin').offsetHeight,behavior:'instant'});
  progress=1;orbit(1);
  cards[0].focus({preventScroll:true});
};

// Perspective flight followed by a staggered landing in a three-column grid.
let targets=[],workTop=0,workRange=1,gridReady;
const pin=$('.pin'),skip=$('.skip');
function measure(){
  workTop=work.offsetTop;
  workRange=Math.max(1,work.offsetHeight-pin.offsetHeight+innerHeight*.3);
  targets=cards.map(c=>[c.offsetLeft+c.offsetWidth/2-gallery.clientWidth/2,c.offsetTop+c.offsetHeight/2-gallery.clientHeight/2]);
}
const layoutObserver=new ResizeObserver(measure);
[gallery,work,$('.hero'),$('#numbers')].forEach(el=>layoutObserver.observe(el));
measure();
function orbit(progress){
  const w=innerWidth,h=innerHeight;
  const reveal=smooth(progress/.13);
  const final=progress>=.965;
  if(final!==gridReady){
    gridReady=final;
    gallery.inert=!final;
    skip.textContent=final?'View first project':'Skip to project grid';
    skip.onclick=final?()=>showProject(0):skipToGrid;
  }
  cards.forEach((card,i)=>{
    if(final){
      card.style.cssText='';
      return;
    }
    const [tx,ty]=targets[i];
    const settle=smooth((progress-.50-i*.031)/.215);
    const theta=progress*9.4-i*.64-2.55;
    const depth=(1+Math.cos(theta))/2;
    const radius=lerp(.045,.47,smooth((progress-.025)/.42));
    const x=Math.sin(theta)*radius*w;
    const y=(depth-.6)*radius*h*.62-h*.04;
    const s=lerp(.05,.34+1.46*depth**3,smooth((progress-.04)/.38));
    const a=lerp(0,-Math.sin(theta)*64,smooth(progress/.28));
    const k=1-settle;
    card.style.opacity=reveal;
    card.style.zIndex=Math.round(100*depth*k+110*settle);
    card.style.transform=`translate3d(${(x-tx)*k}px,${(y-ty)*k}px,0) rotateY(${a*k}deg) scale(${lerp(s,1,settle)})`;
  });
}
const skipToGrid=$('.skip').onclick;


// Services, skills and two continuous tool ribbons.
$('.service-list').innerHTML=services.map(([name,caption,body,path])=>
  `<details class="appear" name="services"><summary>${icon(path)}<div><strong>${name}</strong><small>${caption}</small></div><span class="level">View details</span><i aria-hidden="true">+</i></summary><p>${body}</p></details>`).join('');
$('.skills-list').innerHTML=skills.map(([name,area,level])=>
  `<article class="appear"><div><strong>${name}</strong><small>${area}</small></div><span class="level">${level}</span></article>`).join('');
const colors=['#ffae41','#f2c95e','#ffd970','#e0a838','#ff8f67','#f5d78c','#7fe29f','#d4a84f','#ecc56c'];
$('.marquees').innerHTML=toolkit.map(row=>{
  const content=row.map((tool,i)=>`<span><i aria-hidden="true" style="background:${colors[i%colors.length]}">${tool.split(' ').map(w=>w[0]).join('')}</i>${tool}</span>`).join('');
  return `<div class="ribbon"><div>${content}</div><div aria-hidden="true">${content}</div></div>`;
}).join('');

// Suspended frame. A damped pendulum retains momentum on release.
const swing=$('.swing'),frame=$('figure');
let angle=0,omega=0,holding=false,grab=0,lastMove=0;
function pointerAngle(e){
  const box=$('.hanger').getBoundingClientRect();
  return Math.atan2(box.left+box.width/2-e.clientX,Math.max(30,e.clientY-box.top));
}
frame.onpointerdown=e=>{
  if(e.button!==0)return;
  frame.setPointerCapture(e.pointerId);
  holding=true;grab=angle-pointerAngle(e);omega=0;lastMove=e.timeStamp;
};
frame.onpointermove=e=>{
  if(!holding)return;
  const next=Math.max(-1.1,Math.min(1.1,pointerAngle(e)+grab));
  omega=Math.min(4,Math.max(-4,(next-angle)*1000/Math.max(e.timeStamp-lastMove,8)));
  angle=next;lastMove=e.timeStamp;
};
frame.onlostpointercapture=()=>holding=false;
frame.onkeydown=e=>{
  if(['ArrowLeft','ArrowRight'].includes(e.key)){
    e.preventDefault();omega=e.key==='ArrowLeft'?2.6:-2.6;
  }
};
function pendulum(dt,t){
  if(!holding){
    omega+=(-21*Math.sin(angle)-1.65*omega+.29*Math.cos(t*.0024))*dt;
    angle+=omega*dt;
    if(motion.matches)angle=omega=0;
  }
  swing.style.transform='rotate('+angle+'rad)';
}
const observer=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries){
    if(!isIntersecting)continue;
    observer.unobserve(target);
    target.classList.add('seen');
    if(target===swing)omega=-2.65;
    if(target.id==='numbers'){
      const start=performance.now();
      const stats=$$('[data-count]');
      function count(now){
        const k=motion.matches?1:clamp((now-start)/990);
        stats.forEach(n=>n.textContent=Math.round(n.dataset.count*(1-(1-k)**3)));
        if(k<1)requestAnimationFrame(count);
      }
      requestAnimationFrame(count);
    }
  }
},{threshold:.09});
[...$$('.appear'),swing].forEach(el=>observer.observe(el));

// Contact is deliberately server-free. Populate both links from the same number.
const phone=contact.phone.replace(/\D/g,'');
$('#phone').href='tel:+'+phone;
$('#whatsapp').href='https://wa.me/'+phone;
$('#phone').insertAdjacentHTML('afterbegin',icon('M5 3h4l2 5-3 2q2 4 6 6l2-3 5 2v4c0 5-17 0-18-13q0-3 2-3Z'));
$('#whatsapp').insertAdjacentHTML('afterbegin',icon('M4 17A10 10 0 1 1 8 21L2 22zM8 8q0 6 8 8l1-2-3-1-1 1-3-3 1-1-2-3z'));
$$('.channel strong').forEach(el=>el.textContent=contact.phone);
$('form').onsubmit=e=>{
  e.preventDefault();
  const form=e.currentTarget;
  const data=new FormData(form);
  const message=data.get('message').trim();
  if(!message){form.elements.message.focus();$('#feedback').textContent='Please enter a message.';return}
  const subject=encodeURIComponent('Portfolio enquiry from '+data.get('name').trim());
  const body=encodeURIComponent(message+'\n\n'+data.get('name')+'\n'+data.get('email'));
  $('#feedback').textContent='Send the draft in your email app, or write to '+contact.email+'.';
  location.href='mailto:'+contact.email+'?subject='+subject+'&body='+body;
};

// Depth-layered floating embers and a short pointer trail.
const canvas=$('#embers'),ctx=canvas.getContext('2d');
let sparks=[],trail=[];
function resize(){
  const d=Math.min(devicePixelRatio,1,Math.sqrt(1400000/(innerWidth*innerHeight)));
  canvas.width=innerWidth*d;canvas.height=innerHeight*d;
  ctx.setTransform(d,0,0,d,0,0);
  sparks=Array.from({length:Math.min(140,Math.ceil(innerWidth*innerHeight/9000))},()=>({
    x:Math.random(),y:Math.random(),z:.1+Math.random()**3,phase:Math.random()*6.28
  }));
  measure();previous=-1;
}
const glow=document.createElement('canvas');
glow.width=glow.height=64;
const g=glow.getContext('2d'),gradient=g.createRadialGradient(32,32,0,32,32,32);
gradient.addColorStop(0,'#fff3c4');gradient.addColorStop(.12,'#f0b933');gradient.addColorStop(.29,'#d48e0083');gradient.addColorStop(1,'#b8730000');
g.fillStyle=gradient;g.fillRect(0,0,64,64);
window.addEventListener('pointermove',e=>{
  if(motion.matches||e.pointerType!=='mouse')return;
  trail.push([e.clientX,e.clientY,performance.now()]);
  if(trail.length>24)trail.shift();
});
function particles(t,dt,y){
  const w=innerWidth,h=innerHeight;
  ctx.clearRect(0,0,w,h);
  for(const p of sparks){
    p.y=(p.y+1-dt*p.z*.026)%1;
    let x=p.x*w+Math.sin(t*.0006+p.phase)*p.z*34;
    let top=((p.y*h-y*.17*p.z) % h+h)%h;
    let size=2.5+19*p.z**2;
    ctx.globalAlpha=.55+.4*Math.sin(t*.002+p.phase);
    ctx.drawImage(glow,x-size/2,top-size/2,size,size);
  }
  trail=trail.filter(a=>t-a[2]<190);
  ctx.strokeStyle='#f2c144';
  for(let i=1;i<trail.length;i++){
    const [x,v,b]=trail[i];
    const a=clamp(1-(t-b)/190);
    ctx.globalAlpha=a*.85;ctx.lineWidth=2*a;
    ctx.beginPath();ctx.moveTo(trail[i-1][0],trail[i-1][1]);ctx.lineTo(x,v);ctx.stroke();
  }
  ctx.globalAlpha=1;
}
let previous=-1,last=0,first,progress=-1,particleTime=0,swingVisible=false;
new IntersectionObserver(([entry])=>swingVisible=entry.isIntersecting,
  {rootMargin:'120px'}).observe(swing);
const intro=$('#intro'),counter=$('.progress span'),line=$('.line');
function render(t){
  if(first===undefined)first=t;
  const elapsed=t-first,y=scrollY,dt=Math.min(.042,(t-last)/1000);
  last=t;
  if(y!==previous)navigation(y);
  if(elapsed<1800&&!motion.matches){
    const load=1-(1-clamp(elapsed/915))**2;
    counter.textContent=Math.floor(load*100);
    line.style.transform='scaleX('+load+')';
  }else if(intro.isConnected)intro.remove();
  if(y!==previous){
    canvas.style.opacity=.22+.78*clamp(y/innerHeight);
    if(y>innerHeight*.08)release();
    previous=y;
  }
  if(y<innerHeight*1.25)fracture(y,elapsed,dt);
  const desired=motion.matches?1:clamp((y+innerHeight*.3-workTop)/workRange);
  if(desired!==progress){
    progress=motion.matches||progress<0||Math.abs(desired-progress)<.0006?desired:lerp(progress,desired,1-Math.exp(-dt*13));
    orbit(progress);
  }
  // Preserve the full refresh rate for the foreground. The slow-moving
  // background and the off-screen portrait need far fewer updates.
  if(!motion.matches && elapsed>1350 && (trail.length||t-particleTime>=32)){
    particles(t,Math.min(.06,(t-particleTime)/1000),y);
    particleTime=t;
  }
  if(swingVisible||holding)pendulum(dt,t);
  requestAnimationFrame(render);
}
motion.addEventListener('change',()=>{
  dirtyHero=true;
  if(motion.matches)ctx.clearRect(0,0,innerWidth,innerHeight);
  resize();
});
window.addEventListener('resize',resize);
resize();
requestAnimationFrame(render);
