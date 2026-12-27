'use strict';
(()=>{
  const menu=document.getElementById('modes'),modes=Array.from(menu.querySelectorAll('button'));
  const layer=document.createElement('canvas');
  layer.id='orbitLine';layer.width=1260;layer.height=174;layer.setAttribute('aria-hidden','true');menu.prepend(layer);
  const ctx=layer.getContext('2d');
  ctx.setTransform(2,0,0,2,144,28);
  const pathY=u=>41+1.95*Math.sin((u-84)*Math.PI/84);
  const gold=document.createElement('canvas');gold.width=540;gold.height=48;
  const ink=gold.getContext('2d');ink.scale(3,3);
  window.yarn(ink,Array.from({length:176},(_,i)=>[i+2,8+pathY(i-4)-41]),2.5,'sun');
  ink.globalCompositeOperation='destination-in';
  const taper=ink.createLinearGradient(0,0,180,0);
  for(const [p,c] of [[0,'#fff0'],[.33,'#fff'],[.67,'#fff'],[1,'#fff0']])taper.addColorStop(p,c);
  ink.fillStyle=taper;ink.fillRect(0,0,180,16);
  const band=ctx.createLinearGradient(-70,0,540,0);
  for(const [p,c] of [[0,'#ffa6a300'],[.09,'#ffa6a3ad'],[.26,'#fcd87e'],[.49,'#919bed'],[.77,'#64d4d1'],[.95,'#91bdef9f'],[1,'#6fe3f000']])band.addColorStop(p,c);
  let location=-1,start=-1,next=0,began=0,drawn=0;
  const dots=[[16,13,1.5],[92,0,1.1],[143,20,1.25],[204,7,1],[266,1,1.6],[300,34,1.3],[359,10,1.4],[405,3,1.2],[485,9,1.2]];
  function star(x,y,r,fill){
    ctx.fillStyle=fill;ctx.beginPath();ctx.moveTo(x-r,y);ctx.quadraticCurveTo(x,y,x,y-r*1.3);
    ctx.quadraticCurveTo(x,y,x+r,y);ctx.quadraticCurveTo(x,y,x,y+r*1.3);ctx.quadraticCurveTo(x,y,x-r,y);ctx.fill();
  }
  function paint(ms,t,freeze){
    const selected=modes.findIndex(btn=>btn.getAttribute('aria-pressed')==='true');
    const wanted=84+Math.max(0,selected)*168;
    if(location<0){start=next=location=wanted;}
    if(next!==wanted){start=location;next=wanted;began=ms;}
    const u=freeze?1:Math.max(0,Math.min(1,(ms-began)/480));
    location=start+(next-start)*u*u*(3-2*u);
    if(ms-drawn<30 && u===1 && !freeze)return;
    drawn=ms;
    ctx.clearRect(-72,-14,630,87);
    const bright=selected>=0;
    if(bright){
      ctx.save();ctx.translate(location,24);ctx.scale(1,.34);
      const glow=ctx.createRadialGradient(0,0,4,0,0,97);
      glow.addColorStop(0,'#e397382f');glow.addColorStop(.5,'#db6d3730');glow.addColorStop(1,'#773f1c00');
      ctx.fillStyle=glow;ctx.fillRect(-102,-102,204,204);ctx.restore();
    }
    for(let i=0;i<11;i++){
      ctx.strokeStyle=band;ctx.lineWidth=i===0?1.1:(.38+i*.065);
      ctx.globalAlpha=i===0?.71:.105;
      ctx.beginPath();
      for(let px=-70;px<=540;px+=3){
        const a=i*.94+t*.71+px*.025;
        const y=pathY(px)+Math.max(0,25-px)*.14*Math.sin(a)+(i?Math.sin(a)*(2+i*.18):0);
        if(px===-70)ctx.moveTo(px,y);else ctx.lineTo(px,y);
      }
      ctx.stroke();
    }
    for(const [i,[a,b,r]] of dots.entries()){
      ctx.globalAlpha=.5+.33*Math.sin(i*3+t*1.2);star(a,b,r,'#bcd5ff');
    }
    ctx.globalAlpha=1;
    for(const px of [84,252,420]){
      ctx.beginPath();ctx.arc(px,pathY(px),2.7,0,6.29);ctx.fillStyle='#141934';ctx.fill();
      ctx.lineWidth=.95;ctx.strokeStyle='#aac1e8';ctx.stroke();
    }
    if(!bright)return;
    const g=ctx.createLinearGradient(location-94,0,location+94,0);
    for(const [p,c] of [[0,'#ff946300'],[.24,'#ed9778'],[.5,'#fff0b8'],[.76,'#ffcd70'],[1,'#f5df5100']])g.addColorStop(p,c);
    ctx.strokeStyle=g;ctx.lineCap='round';
    for(let i=-5;i<=5;i++){
      ctx.beginPath();
      for(let d=-93;d<=93;d+=3){
        const x=location+d;
        const y=pathY(x)+i*.65*Math.cos(.016*d)+Math.sin(.072*d+t*1.7+i*.4)*1.37;
        if(d===-93)ctx.moveTo(x,y);else ctx.lineTo(x,y);
      }
      ctx.globalAlpha=i===0?.92:.27;
      ctx.lineWidth=i===0?1.6:.93;ctx.stroke();
    }
    ctx.globalAlpha=1;ctx.drawImage(gold,location-90,33,180,16);ctx.shadowColor='#ffb134';ctx.shadowBlur=15;
    star(location,pathY(location),6.2+Math.sin(t*2.22)*.73,'#ffdf85');
    star(location,pathY(location),3.8,'#ffffea');ctx.shadowBlur=0;
  }
  window.drawOptions=paint;
})();
