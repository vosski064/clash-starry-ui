'use strict';
(()=>{
  const cloud=document.getElementById('kitten'),cat=document.getElementById('sitting');
  const dust=document.getElementById('dream'),ctx=dust.getContext('2d');
  let age=4,clock=0,draw=-1,sleep=false;
  cloud.onclick=()=>{if(!sleep)age=0;};
  window.sleepingCat=(dt,t,x,y,still,stars)=>{
    sleep=still;
    if(!still){clock+=dt;age+=dt;}
    const breath=(1-Math.cos(clock*1.92))*.5, buoy=Math.sin(clock*1.32);
    const bounce=age<2.8?6*Math.exp(-age*2.4)*Math.sin(8*age):0;
    const left=78+10*x+2*Math.sin(clock*.74);
    const top=496-3*y+2.3*buoy+bounce;
    cloud.style.transform=`translate3d(${left}px,${top}px,42px) rotateZ(${buoy*.6}deg)`;
    cat.style.transform='scaleY('+(1+.014*breath)+')';
    if(clock-draw<.03 && !still)return;
    draw=clock;ctx.clearRect(0,0,dust.width,dust.height);
    if(still||!stars)return;
    function star(a,b,size,alpha,fill){
      ctx.globalAlpha=alpha;ctx.fillStyle=ctx.shadowColor=fill;ctx.shadowBlur=9;ctx.beginPath();ctx.moveTo(a,b-size*1.3);
      ctx.quadraticCurveTo(a,b,a+size,b);ctx.quadraticCurveTo(a,b,a,b+size*1.3);
      ctx.quadraticCurveTo(a,b,a-size,b);ctx.quadraticCurveTo(a,b,a,b-size*1.3);ctx.fill();
    }
    for(let i=0;i<12;i++){
      const u=(i/12+clock*.085)%1;
      star(75+i*37+Math.sin(12*u+i)*12,292-u*67,2+i%4,Math.sin(u*Math.PI)*.82,i%2?'#ffe1a2':'#a3e9df');
    }
    for(let i=0;i<18;i++){
      const u=(age-i*.029)/1.74;
      if(u<0||u>=1)continue;
      const a=i*13.9;
      star(246+Math.cos(a)*(120+u*117),202+Math.sin(a)*(38+74*u)-145*u,3+i%5,Math.sin(Math.PI*u)**.73,i%2?'#fff0b8':'#ffbe98');
    }
  };
})();
