// The second go at "Thistle and the Fog", as Onigiri Studio made it. Only the lines around it were added so it runs on this page.
globalThis.__page = {"id":"second","mode":"play","screen":{"w":18,"h":10},"seed":7,"values":{"beam":250,"notice":330,"wake":0.35,"cat":265,"watch":160},"view":"three-quarter","palette":{"back":"#1c2540","ground":"#a2adb3","ink":"#1c2540","paper":"#f7fbff","player":"#ec7f37","friend":"#4aa583","danger":"#d6455d","goal":"#eab52f","accent":"#4c83c4","muted":"#9299a1"}};
globalThis.__make = function (Math, kit, emit, screen, $g, status, window, self, globalThis, document, location, parent, top, opener, frames, history, navigator, postMessage, open, fetch, XMLHttpRequest, WebSocket, EventSource, Worker, SharedWorker, RTCPeerConnection, localStorage, sessionStorage, indexedDB, caches, alert, prompt, confirm) {
"use strict"; return (() => {
// Play: Sweep the lantern through the fog and lead each cat to a lamp before the wisp gets there.
// Place: Thistle starts at 120,220 with a cat ahead and four lamps across a quay 1280 by 720 pixels.
 const sketch = {
  title:'Fog and Paws', goal:'Put four cats on watch', tryThis:'Hold the light just ahead of the cat, then let go beside the lamp.',
  view:'three-quarter', play:'pointer', key:'guard',
  controls:[['Arrows','Walk'],['J','Hold to shine','a'],['Mouse','Hold to shine and walk']],
  sliders:{
    beam:{label:'Beam reach',min:130,max:440,value:250,step:10,unit:'pixels'},
    notice:{label:'Cat notices the spot',min:100,max:500,value:330,step:10,unit:'pixels'},
    wake:{label:'Head lift',min:0.05,max:1.2,value:0.35,step:0.05,unit:'s'},
    cat:{label:'Cat speed',min:120,max:420,value:265,step:5,unit:''},
    watch:{label:'Guard reach',min:0,max:260,value:160,step:10,unit:'pixels'}
  },
  ways:{Now:{beam:250,notice:330,wake:0.35,cat:265,watch:0},Watch:{beam:250,notice:330,wake:0.35,cat:265,watch:160},Drowsy:{beam:190,notice:220,wake:0.8,cat:185,watch:110}},
  rules:[['P-05','Thistle carries his lantern through the harbour lanes to carve paths through living fog and light the street lamps. A thin dim grey veil of sea fog drifts over the dark street and closes slowly behind his beam. It is thicker in places, with no orange in it. The dark street shows through. Only his lantern, the beam, its bright spot and the lit lamps shine brightly. A thin gold ring marks the lamp you are leading a cat to.'],
    ['P-07','A cat notices the bright spot of the beam within {notice} pixels or the open lantern within 120 pixels. It can notice the open lantern round a house corner. An awakened cat lifts its head for {wake} seconds before it runs.'],
    'Lead a cat to a lit street lamp and let the light go so it curls up and guards the lamp from wisps within {watch} pixels.',
    'Thistle, the cats and the wisp stand out in their full strong colours in front of the light and fog.']
};
const at=p=>({x:p.x/72-8.9,y:5-p.y/72}), world=p=>({x:(p.x+8.9)*72,y:(5-p.y)*72});
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const unit=(x,y)=>{const d=Math.hypot(x,y)||1;return {x:x/d,y:y/d}};
const signal=(s,k,p,words)=>emit(s,k,{...at(p),id:p.id,words});
function pursue(c,q,speed){
  const d=distance(c,q),a=unit(q.x-c.x,q.y-c.y),v=Math.min(d,speed/60);
  c.x+=a.x*v;c.y+=a.y*v;if(v)c.face=Math.sign(a.x)||c.face;
}
function next(s){
  const l=s.lamps[s.done],p=s.player,a=unit(l.x-p.x,l.y-p.y);
  s.cat={x:p.x+a.x*185,y:p.y+a.y*185,id:'cat'+s.done,mode:'idle',rest:0,face:1};
  const side=l.x>640?-1:1;
  s.wisp={x:l.x+side*(s.done?610-s.done*65:370),y:l.y+100*(l.y<350?1:-1),id:'wisp',hug:0,melt:0};
  s.delay=s.done?0.35:2;s.beam=null;
}
 function create(rng){
  const lamps=[[378,220],[205,515],[1080,535],[195,170]].map(([x,y],i)=>({x,y,id:'lamp'+i,lit:true,charge:0}));
  const cols=Math.ceil(screen.w*72/32)+6,rows=Math.ceil(screen.h*72/32)+6;
  const fog=Array.from({length:cols*rows},(_,i)=>({
    x:640+(i%cols-cols/2)*32+rng.float()*12,
    y:360+(Math.floor(i/cols)-rows/2)*32+rng.float()*12,
    r:42+rng.float()*15,clear:0
  }));
  const s={player:{x:120,y:220,dx:1,dy:0,speed:0,id:'hero'},lamps,fog,done:0,hearts:3,guards:[],age:0};
  next(s);return s;
}
function inBeam(b,q){
  if(!b)return false;
  const t=kit.clamp(((q.x-b.ox)*b.dx+(q.y-b.oy)*b.dy),0,b.length);
  return Math.hypot(q.x-b.ox-t*b.dx,q.y-b.oy-t*b.dy)<25+43*t/Math.max(1,b.length);
}
 function step(s,i,set){
  const p=s.player,c=s.cat,l=s.lamps[s.done],w=s.wisp,m=i.pointer,aim=world(m);
  const mouse=m.down,shine=mouse||i.a.down;
  let dx=i.move.x,dy=-i.move.y;
  if(mouse&&!dx&&!dy&&distance(p,aim)>set.beam*.86){dx=aim.x-p.x;dy=aim.y-p.y}
  const dir=unit(dx,dy),pace=shine?105:185;
  if(dx||dy){p.dx=dir.x;p.dy=dir.y;p.speed=Math.min(pace,p.speed+pace/5.4)}
  else p.speed=Math.max(0,p.speed-pace/4.2);
  p.x=kit.clamp(p.x+p.dx*p.speed/60,45,1235);p.y=kit.clamp(p.y+p.dy*p.speed/60,115,665);
  if(shine){
    if(!s.beam)signal(s,'power',p);
    const a=mouse?unit(aim.x-p.x,aim.y-p.y):{x:p.dx,y:p.dy},age=(s.beam?.age||0)+1;
    const length=Math.min(mouse?distance(p,aim):set.beam,set.beam,set.beam*age/7.2);
    s.beam={ox:p.x,oy:p.y,dx:a.x,dy:a.y,length,age,x:p.x+a.x*length,y:p.y+a.y*length};
  }else s.beam=null;
  const b=s.beam;s.age+=kit.DT;
  for(const f of s.fog){
    const t=b?kit.clamp((f.x-b.ox)*b.dx+(f.y-b.oy)*b.dy,0,b.length):0;
    const road=b?Math.hypot(f.x-b.ox-t*b.dx,f.y-b.oy-t*b.dy):Infinity;
    const clear=road<58+38*t/Math.max(1,b?.length||0)||distance(f,p)<155||s.lamps.some(q=>q.lit&&distance(q,f)<225);
    f.clear=kit.clamp(f.clear+(clear?.24:-kit.DT/7),0,1);
  }
  const spot=b&&(distance(c,b)<=set.notice||inBeam(b,c)||c.lock);
  c.lock=!!spot;
  if(c.mode==='idle'&&(spot||distance(c,p)<=120)){c.mode='stir';c.wait=set.wake;signal(s,'alert',c,'?')}
  if(c.mode==='stir'&&(c.wait-=kit.DT)<=0){c.mode='run';signal(s,'dash',c)}
  if(c.mode==='run'){
    if(spot){c.rest=0;pursue(c,b,Math.min(set.cat,60+distance(c,b)*1.95))}
    else if(l.lit&&distance(c,l)<90){
      c.rest+=kit.DT;if(distance(c,l)>38)pursue(c,l,85);
      if(c.rest>=1.2){c.mode='circle';c.angle=Math.atan2(c.y-l.y,c.x-l.x);c.wait=1}
    }else{c.rest=0;if(distance(c,p)<120)pursue(c,p,85)}
  }
  if(c.mode==='circle'){
    c.angle+=Math.PI/30;c.x=l.x+29*Math.cos(c.angle);c.y=l.y+29*Math.sin(c.angle);
    if((c.wait-=kit.DT)<=0){c.mode='guard';signal(s,'guard',c,'On watch')}
  }
  if(!l.lit){
    l.charge=distance(p,l)<34?l.charge+kit.DT:0;
    s.delay-=kit.DT;
    if(l.charge>=0.55||s.delay<=0){l.lit=true;l.charge=0;s.delay=0;signal(s,'power',l);w.x=l.x+(l.x>640?-400:400);w.hug=w.melt=0}
    return;
  }
  s.delay-=kit.DT;
  if(s.delay<=0&&distance(w,l)>19)pursue(w,l,62);
  w.melt=inBeam(b,w)?w.melt+kit.DT:0;
  if(c.mode==='guard'&&distance(w,l)<Math.max(52,set.watch)){
    signal(s,'boom',w);s.guards.push(c);s.done++;
    if(s.done===4)s.over={won:true,words:'Four lamps safe till dawn'};
    else{next(s);signal(s,'alert',s.cat)}
  }else if(w.melt>=0.45&&c.mode!=='guard'){
    signal(s,'boom',w);w.x=l.x+(l.x>640?-360:360);w.hug=w.melt=0;
  }else if(distance(w,l)<=19){
    if(!w.hug)signal(s,'alert',l,'Wisp!');
    w.hug+=kit.DT;
    if(w.hug>=2.6){l.lit=false;s.delay=4;s.hearts--;signal(s,'hurt',l,'Bring the lantern');if(!s.hearts)s.over={won:false,words:'The fog took the last light'}}
  }
}
 function draw(s,pen,set){
  const p=at(s.player),b=s.beam,c=s.cat,l=s.lamps[s.done];
  pen.box(0,0,screen.w+2,screen.h+2,'ink',{line:0});
  for(const f of s.fog){
    const gap=Math.min(distance(f,s.player)-130,...s.lamps.filter(t=>t.lit).map(t=>distance(f,t)-195));
    const a=(1-f.clear)*kit.clamp(gap/55,0,1);
    if(a<=0)continue;
    const q=at(f),r=f.r/72,x=q.x+.055*Math.sin(s.age*.45+f.y*.035);
    const veil=a*(.72+.28*Math.sin(f.x*.009+f.y*.014+s.age*.32)*Math.cos(f.y*.018-s.age*.21));
    pen.ball(x,q.y,r*1.25,'white',{alpha:.009*veil,line:0});
    pen.ball(x,q.y,r,'white',{alpha:.012*veil,line:0});
    pen.ball(x,q.y,r*.94,'white',{alpha:.014*veil,line:0});
    pen.ball(x,q.y,r*.72,'white',{alpha:.011*veil,line:0});
  }
  for(const lamp of s.lamps){
    const q=at(lamp);
    if(lamp.lit){
      for (let j=7; $g() && (j); j--){
        pen.ball(q.x,q.y,j*.28,'white',{alpha:.065,line:0});
        pen.ball(q.x,q.y,j*.28,'goal',{alpha:.18,line:0});
      }
      for (let j=4; $g() && (j); j--)pen.ball(q.x,q.y+.88,j*.19,'goal',{alpha:.24,line:0});
      pen.ball(q.x,q.y+.88,.22,'white',{alpha:.8,line:0});
    }
    pen.box(q.x,q.y+.39,.09,.85,'ground');
    pen.box(q.x,q.y+.88,.36,.43,lamp.lit?'goal':'muted',{round:.08,id:lamp.id});
    if(lamp===l){
      const ring=Array.from({length:65},(_,j)=>({
        x:q.x+1.25*Math.cos(j*Math.PI/32),
        y:q.y+1.25*Math.sin(j*Math.PI/32)
      }));
      pen.line(ring,'goal',.035);
      if(!lamp.lit)pen.text('Come close',q.x,q.y+1.45,{size:.32,colour:'white'});
    }
  }
  if(b){
    const q=at(b);
    for (let j=5; $g() && (j); j--)pen.line(p,q,'white',j*.22,{alpha:.055});
    pen.line(p,q,'white',.12,{alpha:.55});
    for (let j=7; $g() && (j); j--)pen.ball(q.x,q.y,j*.14,'white',{alpha:.105,line:0});
    pen.ball(q.x,q.y,.36,'white',{alpha:.95,line:0});
  }else if(c.mode==='idle')pen.line(p,at(c),'white',.045,{dash:true});
  for (let j=6; $g() && (j); j--){
    pen.ball(p.x+.32*s.player.dx,p.y,j*.18,'white',{alpha:.065,line:0});
    pen.ball(p.x+.32*s.player.dx,p.y,j*.18,'goal',{alpha:.18,line:0});
  }
  pen.ball(p.x+.32*s.player.dx,p.y,.32,'goal',{alpha:.65,line:0});
  pen.ball(p.x+.32*s.player.dx,p.y,.17,'goal',{line:0});
  pen.ball(p.x+.32*s.player.dx,p.y,.085,'white',{alpha:.75,line:0});
  for(const cat of [...s.guards,c]){
    const q=at(cat);
    if(cat.mode==='guard'&&set.watch>0){
      const ring=Array.from({length:65},(_,j)=>({
        x:q.x+set.watch/72*Math.cos(j*Math.PI/32),
        y:q.y+set.watch/72*Math.sin(j*Math.PI/32)
      }));
      pen.line(ring,'friend',.022);
    }
  }
  if(l?.lit)pen.line(at(s.wisp),at(l),'danger',.035,{dash:true,alpha:.55});
  pen.figure({...p,w:.75,h:.94},'player',{face:s.player.dx<0?-1:1,id:'hero',alpha:1});
  for(const cat of [...s.guards,c]){
    const q=at(cat),sleep=cat.mode==='idle'||cat.mode==='guard';
    pen.figure({...q,w:.88,h:sleep?.61:.85},'friend',{face:cat.face,mood:sleep?'asleep':'happy',id:cat.id,alpha:1});
    if(cat===c&&cat.mode==='run'&&l&&distance(cat,l)<90)pen.text(b?'Let go':'Settling',q.x,q.y-.72,{size:.32,colour:'white'});
  }
  if(l?.lit){
    const w=at(s.wisp);
    pen.figure({...w,w:.55,h:.7},'danger',{mood:'angry',id:'wisp',alpha:1});
    if(s.wisp.hug)pen.bar(w.x,w.y-.58,1.35,.12,s.wisp.hug/2.6,'danger');
  }
}
 function status(s){return {done:s.done,of:4,what:'On watch',hearts:s.hearts}}
 function demo(s,set){
  const c=s.cat,l=s.lamps[s.done];
  if(!l)return {};
  if(!l.lit)return {move:{x:Math.sign(l.x-s.player.x),y:-Math.sign(l.y-s.player.y)}};
  const target=c.mode==='idle'||c.mode==='stir'?c:l;
  return {pointer:{...at(target),down:c.mode!=='guard'&&c.mode!=='circle'&&distance(c,l)>68}};
}
 const feel={guard(e,fx){fx.sound('click');fx.ring(e.x,e.y,'goal',1.8);fx.burst(e.x,e.y,'magic','goal',1);fx.squash(e.id,.3)}};

return { sketch, create, step, draw, demo: typeof demo === 'undefined' ? null : demo, feel: typeof feel === 'undefined' ? null : feel };
})();
};
