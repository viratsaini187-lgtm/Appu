/* =========================================================
   Happy Birthday Appu — main script
   ★ CUSTOMISE: PIN, final message (in index.html), music URL
========================================================= */
const CONFIG = {
  pin: "3112",
  // Optional: put a gentle instrumental MP3 URL here (leave "" for built-in chime melody)
  musicUrl: "",
  confettiColors: ["#FFD1DC","#F7E7CE","#ffd98a","#e88ca0","#fff3d6","#ffb3c8"]
};

const $ = s => document.querySelector(s);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const lerp=(a,b,t)=>a+(b-a)*t;
const seg=(p,a,b)=>clamp((p-a)/(b-a),0,1);
const easeInOut=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
const easeOut=t=>1-Math.pow(1-t,3);

/* ---------- Floral heart SVG (generated: roses, blossoms, gold leaves) ---------- */
function buildFloralHeart(){
  const NS="http://www.w3.org/2000/svg";
  document.querySelectorAll(".floral-heart").forEach(svg=>{
    svg.setAttribute("viewBox","0 0 320 300"); svg.innerHTML="";
    const defs=document.createElementNS(NS,"defs");
    defs.innerHTML=`<path id="heartPath" d="M160 272 C70 200 28 148 28 96 C28 50 62 22 100 22 C130 22 152 40 160 64 C168 40 190 22 220 22 C258 22 292 50 292 96 C292 148 250 200 160 272Z"/>`;
    svg.appendChild(defs);
    // heart base fill
    const base=document.createElementNS(NS,"use");
    base.setAttribute("href","#heartPath"); base.setAttribute("fill","#ff8fab"); svg.appendChild(base);
    // sample points along heart: use path length + interior grid
    const pathEl=defs.querySelector("path");
    const L=pathEl.getTotalLength();
    const pts=[];
    for(let i=0;i<70;i++){ const p=pathEl.getPointAtLength((i/70)*L); pts.push([p.x,p.y]); }
    // interior dotted grid filtered by point-in-heart via offset shrinking toward centroid
    for(let y=42;y<255;y+=17) for(let x=44;x<280;x+=17){
      const cx=160, cy=130;
      const px=cx+(x-cx)*0.92, py=cy+(y-cy)*0.92;
      pts.push([px,py]);
    }
    const flowerCols=["#ff6b9d","#ff8fab","#ffb3c8","#ffc2d1","#ffffff","#ffd1dc"];
    pts.forEach(([x,y],i)=>{
      const g=document.createElementNS(NS,"g");
      g.setAttribute("transform",`translate(${x} ${y})`);
      const r=8+((i*37)%10);
      if(i%5===4){ // gold leaf
        const leaf=document.createElementNS(NS,"path");
        leaf.setAttribute("d",`M0 ${-r} Q ${r} 0 0 ${r} Q ${-r} 0 0 ${-r}`);
        leaf.setAttribute("fill","#e8b86d"); leaf.setAttribute("transform",`rotate(${(i*53)%360})`);
        g.appendChild(leaf);
      } else if(i%7===3){ // cherry blossom: 5 petals
        for(let k=0;k<5;k++){
          const pet=document.createElementNS(NS,"ellipse");
          pet.setAttribute("cx",0); pet.setAttribute("cy",-r*0.55);
          pet.setAttribute("rx",r*0.42); pet.setAttribute("ry",r*0.62);
          pet.setAttribute("fill",flowerCols[i%flowerCols.length]);
          pet.setAttribute("transform",`rotate(${k*72})`);
          g.appendChild(pet);
        }
        const c=document.createElementNS(NS,"circle"); c.setAttribute("r",r*0.22); c.setAttribute("fill","#ffd98a"); g.appendChild(c);
      } else { // rose: concentric arcs
        const col=flowerCols[i%flowerCols.length];
        [r, r*0.7, r*0.42].forEach((rr,idx)=>{
          const c=document.createElementNS(NS,"circle");
          c.setAttribute("r",rr); c.setAttribute("fill", idx===2 ? "#e75480" : col);
          c.setAttribute("stroke","rgba(180,60,100,.35)"); c.setAttribute("stroke-width","1");
          g.appendChild(c);
        });
        const sw=document.createElementNS(NS,"path");
        sw.setAttribute("d",`M ${-r*0.3} 0 Q 0 ${-r*0.4} ${r*0.3} 0 Q 0 ${r*0.4} ${-r*0.3} 0`);
        sw.setAttribute("fill","none"); sw.setAttribute("stroke","#c94f78"); sw.setAttribute("stroke-width","1.4");
        g.appendChild(sw);
      }
      svg.appendChild(g);
    });
  });
}

/* ---------- Sound: gentle chimes + optional music (WebAudio, no file needed) ---------- */
let audioCtx=null, musicOn=false, musicTimer=null, musicNodes=[];
function ensureAudio(){ if(!audioCtx) audioCtx=new (window.AudioContext||window.webkitAudioContext)(); if(audioCtx.state==="suspended") audioCtx.resume(); }
function chime(freq=880, when=0, dur=0.7, vol=0.15){
  if(!audioCtx) return;
  const t=audioCtx.currentTime+when;
  const o=audioCtx.createOscillator(), g=audioCtx.createGain();
  o.type="sine"; o.frequency.value=freq;
  g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(vol,t+0.02); g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  o.connect(g).connect(audioCtx.destination); o.start(t); o.stop(t+dur+0.05);
}
function sparkleSound(){ ensureAudio(); [880,1174,1568,2093].forEach((f,i)=>chime(f,i*0.09,0.9,0.12)); }
function fanfare(){ ensureAudio(); [523,659,784,1046,784,1046,1318].forEach((f,i)=>chime(f,i*0.13,1.1,0.14)); }
// Soft generative "Happy Birthday"-ish gentle melody loop using triangle tones
const MELODY=[523,523,587,523,698,659,523,523,587,523,784,698,523,523,1046,880,698,659,587,932,932,880,698,784,698];
function startMusic(){
  ensureAudio(); musicOn=true; $("#musicBtn").textContent="🔊";
  if(CONFIG.musicUrl){ const a=new Audio(CONFIG.musicUrl); a.loop=true; a.volume=0.4; a.play().catch(()=>{}); musicNodes=[a]; return; }
  let step=0;
  const tick=()=>{
    if(!musicOn) return;
    const f=MELODY[step%MELODY.length];
    chime(f,0,1.2,0.07); chime(f*2,0,0.6,0.02);
    step++;
    musicTimer=setTimeout(tick, 340);
  };
  tick();
}
function stopMusic(){
  musicOn=false; $("#musicBtn").textContent="🔇"; clearTimeout(musicTimer);
  musicNodes.forEach(n=>{ try{n.pause()}catch(e){} }); musicNodes=[];
}
$("#musicBtn").addEventListener("click",()=>{ musicOn?stopMusic():startMusic(); });

/* ---------- Confetti (canvas, no lib needed) ---------- */
const cvs=$("#confettiCanvas"), ctx=cvs.getContext("2d");
let confetti=[], confettiRAF=null;
function sizeCanvas(){ cvs.width=innerWidth; cvs.height=innerHeight; }
addEventListener("resize",sizeCanvas); sizeCanvas();
function burstConfetti(x=innerWidth/2,y=innerHeight/2,n=140){
  for(let i=0;i<n;i++){
    const a=Math.random()*Math.PI*2, sp=3+Math.random()*9;
    confetti.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-4,g:0.14+Math.random()*0.08,
      s:5+Math.random()*7,r:Math.random()*Math.PI,vr:(Math.random()-.5)*0.3,
      c:CONFIG.confettiColors[i%CONFIG.confettiColors.length],life:90+Math.random()*60,shape:Math.random()<0.5?0:1});
  }
  if(!confettiRAF) confettiLoop();
}
function confettiLoop(){
  ctx.clearRect(0,0,cvs.width,cvs.height);
  confetti=confetti.filter(p=>p.life>0);
  confetti.forEach(p=>{
    p.x+=p.vx; p.y+=p.vy; p.vy+=p.g; p.vx*=0.99; p.r+=p.vr; p.life--;
    ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(p.r); ctx.globalAlpha=clamp(p.life/60,0,1); ctx.fillStyle=p.c;
    if(p.shape===0) ctx.fillRect(-p.s/2,-p.s/2,p.s,p.s*0.6);
    else { ctx.beginPath(); ctx.arc(0,0,p.s/2,0,7); ctx.fill(); }
    ctx.restore();
  });
  if(confetti.length){ confettiRAF=requestAnimationFrame(confettiLoop); }
  else { confettiRAF=null; ctx.clearRect(0,0,cvs.width,cvs.height); }
}

/* ---------- STAGE 1: PIN ---------- */
let pinEntry="", unlocked=false;
const dots=[...document.querySelectorAll(".pin-dots .dot")];
const numpad=$("#numpad");
["1","2","3","4","5","6","7","8","9","C","0","⌫"].forEach(k=>{
  const b=document.createElement("button"); b.type="button"; b.textContent=k; b.setAttribute("aria-label",k==="C"?"Clear":k==="⌫"?"Backspace":"Digit "+k);
  b.addEventListener("click",()=>pressKey(k)); numpad.appendChild(b);
});
function renderDots(){ dots.forEach((d,i)=>d.classList.toggle("filled", i<pinEntry.length)); }
function pressKey(k){
  if(unlocked) return; ensureAudio();
  if(k==="C") pinEntry="";
  else if(k==="⌫") pinEntry=pinEntry.slice(0,-1);
  else if(/^\d$/.test(k) && pinEntry.length<4){ pinEntry+=k; chime(600+ +k*40,0,0.35,0.08); }
  renderDots(); checkPin();
}
function checkPin(){
  $("#pinMsg").textContent="";
  if(pinEntry.length<4) return;
  if(pinEntry===CONFIG.pin){ unlock(); }
  else{
    const card=$("#pinCard"); card.classList.remove("shake"); void card.offsetWidth; card.classList.add("shake");
    $("#pinMsg").textContent="Oops, that's not it — try again 💗";
    setTimeout(()=>{ pinEntry=""; renderDots(); },480);
  }
}
addEventListener("keydown",e=>{
  if(unlocked) return;
  if(/^\d$/.test(e.key)) pressKey(e.key);
  else if(e.key==="Backspace") pressKey("⌫");
  else if(e.key==="Escape") pressKey("C");
});
function unlock(){
  unlocked=true; sparkleSound();
  const burst=$("#sparkleBurst");
  const glyphs=["✨","💗","🌸","⭐","🎀"];
  for(let i=0;i<26;i++){
    const s=document.createElement("i"); s.textContent=glyphs[i%glyphs.length];
    s.style.setProperty("--tx",(Math.random()*460-230)+"px");
    s.style.setProperty("--ty",(Math.random()*460-230)+"px");
    s.style.animationDelay=(Math.random()*0.15)+"s"; burst.appendChild(s);
  }
  burstConfetti(innerWidth/2, innerHeight/2, 90);
  setTimeout(startHeartStage, 750);
}

/* ---------- STAGE 2: Heart rise + split ---------- */
function startHeartStage(){
  const pinStage=$("#pinStage"), heart=$("#heartStage");
  pinStage.classList.add("leaving");
  heart.hidden=false;
  document.body.style.overflow="hidden";
  buildFloralHeart();
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
    heart.classList.add("risen");
  }));
  setTimeout(()=>{
    heart.classList.add("splitting"); sparkleSound();
    setTimeout(()=>{
      heart.classList.add("leaving");
      setTimeout(()=>{
        heart.hidden=true;
        document.body.style.overflow="";
        window.scrollTo(0,0);
        initScrollScene();
        if(!musicOn){ /* gentle: don't autoplay — browser blocks; user can tap 🔊 */ }
      },700);
    },1650);
  },2100);
}


/* ---------- Extra guests: more people gathering for Appu ----------
   ★ EDIT NAMES HERE — each entry walks in behind the cake, staggered.
   Set photo: "friend.jpg" to swap a silhouette for a real photo.   */
const GUESTS = [
  { name:"Veer Bhaiya", tint:"#2e6b7a", hair:"#14272e", photo:"", prop:"balloons" },
  { name:"Bestie",     tint:"#7a4a8b", hair:"#241432", photo:"", prop:"gift" },
  { name:"Bro",        tint:"#3d7a5a", hair:"#12261c", photo:"", prop:"popper" },
  { name:"Cousin",     tint:"#b55a7a", hair:"#2e1420", photo:"", prop:"balloons" },
  { name:"Partner in crime", tint:"#8b6a2e", hair:"#2e2210", photo:"", prop:"gift" },
  { name:"Family",     tint:"#5a7a3d", hair:"#1c2e12", photo:"", prop:"popper" },
  { name:"Secret admirer 😉", tint:"#a03d5a", hair:"#30121e", photo:"", prop:"gift" }
];
const guestEls = []; // {el, cfg, idx} filled by buildCrowd() at init

/* Hand props for guests: "gift" | "balloons" | "popper" | "" (sparkle hand).
   Drawn in SVG space (viewBox 120x220), anchored at the raised left hand (~x20 y118)
   or the right hand (~x100 y118). Balloons float above the hand on strings. */
function guestPropSVG(g, prop){
  if(prop==="gift") return `
    <g class="prop prop-gift">
      <path d="M20 118 L30 142" stroke="url(#${g._id})" stroke-width="14" stroke-linecap="round"/>
      <rect x="2" y="132" width="36" height="28" rx="4" fill="#e75480"/>
      <rect x="2" y="132" width="36" height="9" fill="#c94f78"/>
      <rect x="16" y="132" width="8" height="28" fill="#ffd98a"/>
      <circle cx="14" cy="128" r="7" fill="none" stroke="#ffd98a" stroke-width="4"/>
      <circle cx="26" cy="128" r="7" fill="none" stroke="#ffd98a" stroke-width="4"/>
    </g>`;
  if(prop==="balloons") return `
    <g class="prop prop-balloons">
      <path d="M20 118 L4 62" stroke="rgba(255,243,214,.65)" stroke-width="1.6"/>
      <path d="M20 118 L20 52" stroke="rgba(255,243,214,.65)" stroke-width="1.6"/>
      <path d="M20 118 L38 64" stroke="rgba(255,243,214,.65)" stroke-width="1.6"/>
      <path d="M20 118 L52 84" stroke="rgba(255,243,214,.65)" stroke-width="1.6"/>
      <ellipse cx="4" cy="42" rx="17" ry="21" fill="#ff8fab"/>
      <ellipse cx="9" cy="36" rx="5" ry="8" fill="rgba(255,255,255,.55)"/>
      <ellipse cx="20" cy="30" rx="18" ry="22" fill="#ffd98a"/>
      <ellipse cx="26" cy="24" rx="5" ry="8" fill="rgba(255,255,255,.6)"/>
      <ellipse cx="38" cy="44" rx="16" ry="20" fill="#a8d8ff"/>
      <ellipse cx="43" cy="38" rx="5" ry="7" fill="rgba(255,255,255,.55)"/>
      <ellipse cx="54" cy="66" rx="14" ry="17" fill="#ffb3c8"/>
      <ellipse cx="58" cy="61" rx="4" ry="6" fill="rgba(255,255,255,.55)"/>
      <g fill="#c94f78"><path d="M4 63 l-3 6 h6Z"/><path d="M20 52 l-3 6 h6Z"/><path d="M38 64 l-3 6 h6Z"/><path d="M54 83 l-3 6 h6Z"/></g>
    </g>`;
  if(prop==="popper") return `
    <g class="prop prop-popper">
      <path class="guest-wave-arm" d="M38 74 Q14 92 18 112" stroke="url(#${g._id})" stroke-width="16" fill="none" stroke-linecap="round"/>
      <g class="popper-cone">
        <path d="M8 128 L22 104 L34 118 L22 138Z" fill="#e8b86d"/>
        <path d="M12 124 L24 108" stroke="#c94f78" stroke-width="5"/>
        <circle cx="18" cy="110" r="4" fill="#ff6b9d"/>
        <circle cx="30" cy="112" r="3.4" fill="#ffd98a"/>
      </g>
      <g class="popper-burst">
        <path d="M22 98 l-3 -12 M22 98 l4 -12 M22 98 l-10 -7 M22 98 l12 -6 M22 98 l0 -14" stroke="#ffd98a" stroke-width="2.4" stroke-linecap="round"/>
        <circle cx="12" cy="80" r="3" fill="#ff8fab"/><circle cx="32" cy="82" r="3" fill="#a8d8ff"/>
        <circle cx="22" cy="76" r="3.2" fill="#ffb3c8"/><circle cx="6" cy="92" r="2.6" fill="#ffd98a"/>
        <rect x="28" y="88" width="6" height="4" fill="#e75480" transform="rotate(30 31 90)"/>
        <rect x="10" y="86" width="6" height="4" fill="#7ad0a8" transform="rotate(-25 13 88)"/>
      </g>
    </g>`;
  return `<circle cx="20" cy="122" r="6" fill="#ffd98a"/>`;
}
function guestSVG(g){
  const id="sil"+Math.abs([...g.name].reduce((a,c)=>a+c.charCodeAt(0),0));
  g._id=id;
  return `<svg viewBox="0 0 120 220" class="person-svg">
    <defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${g.tint}"/><stop offset="1" stop-color="#241019"/>
    </linearGradient></defs>
    <circle cx="60" cy="38" r="26" fill="url(#${id})"/>
    <path d="M34 40 Q30 8 60 8 Q90 8 86 42 Q84 62 78 58 L82 30 Q60 18 38 32 L42 58 Q36 60 34 40Z" fill="${g.hair}"/>
    <path d="M38 68 Q60 58 82 68 L88 150 Q60 162 32 150Z" fill="url(#${id})"/>
    <path d="M32 150 L26 215 L48 215 L56 165 L64 215 L86 215 L80 150Z" fill="url(#${id})"/>
    <path d="M82 74 Q104 96 100 118" stroke="url(#${id})" stroke-width="16" fill="none" stroke-linecap="round"/>
    ${guestPropSVG(g, g.prop||"")}
  </svg>`;
}
function buildCrowd(){
  const crowd=$("#crowd"); if(!crowd) return;
  GUESTS.forEach((g,i)=>{
    const d=document.createElement("div");
    d.className="person guest"; d.style.opacity="0";
    d.innerHTML = g.photo
      ? `<img class="person-photo" src="${g.photo}" alt="${g.name}">`
      : guestSVG(g);
    const spark=document.createElement("div");
    spark.className="person-sparkle"; spark.textContent="✨"; d.appendChild(spark);
    if(g.name==="Veer Bhaiya"){
      const tag=document.createElement("span");
      tag.className="guest-name"; tag.textContent=g.name; d.appendChild(tag);
    }
    crowd.appendChild(d);
    guestEls.push({el:d, cfg:g, idx:i});
  });
  // include the lead person from the HTML as guest -1
  const lead=$("#person");
  if(lead) guestEls.unshift({el:lead, cfg:{name:""}, idx:-1});
}
/* Place one guest: walks from deep background to a spot fanned behind the cake.
   spread: -1 (far left) .. 1 (far right); smaller = further back. */
function placeGuest(item, gp){
  const {el, idx} = item;
  const isVeer = item.cfg && item.cfg.name==="Veer Bhaiya";
  const lead = idx===-1;
  // Veer takes the lead spot beside the cake; everyone else fans out behind
  const spread = isVeer ? 0.52 : lead ? -0.55 : -0.95 + (idx/(Math.max(1,GUESTS.length-1)))*1.9;
  const backZ  = (isVeer||lead) ? 40 : lerp(-340,-60, 1-Math.abs(spread));
  const startX = spread*340, endX = spread*150;
  const startY = -70 - Math.abs(spread)*10, endY = 18 + Math.abs(spread)*36;
  const scale  = lerp(0.3, (isVeer||lead)?1:0.82, gp);
  const x = Math.round(lerp(startX,endX,gp)), y = Math.round(lerp(startY,endY,gp));
  const z = Math.round(lerp(-320, backZ, gp));
  el.style.transform=`translate(calc(-50% + ${x}px), calc(-50% + ${y}px)) scale(${scale}) translateZ(${z}px)`;
  el.style.opacity=clamp(gp*2.2,0,1);
  el.classList.toggle("arrived", gp>0.92);
}
/* ---------- STAGES 3-5: Scroll-driven 3D journey ---------- */
let sceneStarted=false, smoothed=0, targetP=0, blowingDone=false;
const facadeEl=$("#facade"), interiorEl=$("#interior"), gateL=$(".gate-left"), gateR=$(".gate-right"),
      personEl=$("#person"), moonEl=document.querySelector(".moon"), tableEl=$("#tableScene"), cueText=$("#cueText"), finaleUi=$("#finaleUi"),
      scrollCue=$("#scrollCue");

function cueFor(p){
  if(p<0.08) return "Scroll down to enter ↓";
  if(p<0.34) return "The gates are opening… keep scrolling ✨";
  if(p<0.62) return "Welcome inside Café Appu 🎈";
  if(p<0.85) return "Look — your birthday cake! 🎂";
  return "Someone special is coming… 💗";
}
function applyScene(p){
  // p 0..1 across whole journey
  const gateOpen = easeInOut(seg(p,0.08,0.32));           // gates swing
  const camIn    = easeInOut(seg(p,0.22,0.55));           // camera glides inside
  const facadeFade = seg(p,0.38,0.58);
  const cakeP    = easeOut(seg(p,0.55,0.78));
  const personP  = easeInOut(seg(p,0.72,0.97));

  gateL.style.transform=`rotateY(${-gateOpen*108}deg)`;
  gateR.style.transform=`rotateY(${gateOpen*108}deg)`;
  facadeEl.style.transform=`translateZ(${Math.round(-camIn*420)}px) scale(${(1+camIn*0.65).toFixed(3)})`;
  facadeEl.style.opacity=1-facadeFade;
  facadeEl.style.pointerEvents = facadeFade>0.05 ? "none":"auto";

  interiorEl.style.opacity=clamp(seg(p,0.18,0.42),0,1);
  interiorEl.style.transform=`scale(${(0.72+camIn*0.28).toFixed(3)}) translateZ(${Math.round(-60+camIn*60)}px)`;

  // cake scales up as we approach, lands centred
  const cakeScale=lerp(0.5,1,cakeP);
  tableEl.style.transform=`translateX(-50%) translateY(${Math.round(lerp(46,0,cakeP))}px) scale(${cakeScale.toFixed(3)})`;
  tableEl.style.opacity=clamp(seg(p,0.42,0.6),0,1);

  // lead guest + the whole crowd walk in, staggered, fanning out behind the cake
  guestEls.forEach(item=>{
    const delay = (item.cfg && item.cfg.name==="Veer Bhaiya") ? 0 : item.idx===-1 ? 0.05 : 0.1 + item.idx*0.07;   // each friend starts a beat later
    const gp = easeInOut(clamp((personP-delay)/(1-delay),0,1));
    placeGuest(item, gp);
  });

  // moon drifts away as we enter
  { const mo=1-seg(p,0.05,0.35); const mr=Math.round(mo*50)/50; if(moonEl._o!==mr){ moonEl._o=mr; moonEl.style.opacity=mr; } }

  const cue=cueFor(p); if(cueText.textContent!==cue) cueText.textContent=cue;
  scrollCue.style.opacity = p>0.96 ? 0 : 1;
  finaleUi.classList.toggle("show", p>0.92);
}
let lastAppliedP = -1, scrollRaf = null;
function scrollLoop(){
  scrollRaf = null;
  const max=document.documentElement.scrollHeight-innerHeight;
  targetP = max>0 ? clamp(scrollY/max,0,1) : 0;
  smoothed = lerp(smoothed,targetP,0.09);
  const settled = Math.abs(smoothed-targetP) < 0.0002;
  if(settled) smoothed = targetP;
  if(!(settled && smoothed === lastAppliedP)){
    lastAppliedP = smoothed;
    applyScene(smoothed);
  }
  // Fully STOP the loop once settled — restart only on real scroll/resize.
  // (Previously a RAF loop ran forever, which can keep repainting.)
  if(!settled) scrollRaf = requestAnimationFrame(scrollLoop);
}
function kickScrollLoop(){ if(!scrollRaf) scrollRaf = requestAnimationFrame(scrollLoop); }
function initScrollScene(){
  if(sceneStarted) return; sceneStarted=true;
  buildCrowd();
  addEventListener('scroll', kickScrollLoop, {passive:true});
  addEventListener('resize', kickScrollLoop);
  smoothed=0; applyScene(0);
  kickScrollLoop();
  // light ambient confetti drift once inside
  setTimeout(()=>{ if(smoothed>0.3) burstConfetti(innerWidth*0.2,innerHeight*0.3,50); },100);
}

/* ---------- Finale buttons ---------- */
$("#blowBtn").addEventListener("click",()=>{
  document.querySelectorAll(".candle").forEach((c,i)=>setTimeout(()=>c.classList.add("out"), i*160));
  chime(1200,0,0.8,0.1);
  setTimeout(()=>{ burstConfetti(innerWidth/2, innerHeight*0.42, 180); fanfare(); showFinalCard(); },900);
});
$("#celebrateBtn").addEventListener("click",()=>{
  fanfare();
  burstConfetti(innerWidth*0.25, innerHeight*0.4, 130);
  setTimeout(()=>burstConfetti(innerWidth*0.75, innerHeight*0.4, 130),250);
  setTimeout(showFinalCard,500);
});
function showFinalCard(){ const c=$("#finalCard"); c.hidden=false; }
$("#closeCard").addEventListener("click",()=>{ $("#finalCard").hidden=true; burstConfetti(innerWidth/2,innerHeight/2,80); });

/* initial state: lock scroll until unlocked */
document.body.style.overflow="hidden";
renderDots();