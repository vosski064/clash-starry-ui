'use strict';
(()=>{
  const wool={
    tide:['#093764','#176b8c','#33aebc','#7ee3dc','#c3faf1','#f0fffb'],
    dusk:['#682d55','#a34566','#e27878','#ffb692','#ffe0b2','#fff0da'],
    sun:['#77432b','#bb7137','#ed9d49','#ffcd74','#ffe297','#fff2c2']
  };
  const thread=(c,pts,width,tone,endBall=false)=>{
    const colors=wool[tone];
    if(pts.length<2)return;
    let seed=202661,rnd=()=>((seed=seed*16807%2147483647)/2147483647);
    const nodes=[];
    let length=0;
    for(let i=0;i<pts.length;i++){
      const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],p=pts[i];
      if(i)length+=Math.hypot(p[0]-a[0],p[1]-a[1]);
      nodes.push([p[0],p[1],Math.atan2(b[1]-a[1],b[0]-a[0]),length]);
    }
    function trace(w,color,dx,dy){
      c.beginPath();for(let k=0;k<nodes.length;k++){
        const p=nodes[k];
        if(!k)c.moveTo(p[0]+dx,p[1]+dy);else c.lineTo(p[0]+dx,p[1]+dy);
      }c.strokeStyle=color;c.lineWidth=w;c.stroke();
    }
    c.save();c.lineJoin='round';c.lineCap='round';
    trace(width*1.46,'#01051e75',.4,width*.31);
    trace(width*1.25,colors[2]+'49',0,0);
    trace(width,colors[0],0,.18);trace(width*.86,colors[1],0,-.19);
    const pitch=width*.76;
    let i=1;
    for(let d=0;d<length;d+=pitch){
      while(i<nodes.length-1&&nodes[i][3]<d)i++;
      const a=nodes[i-1],b=nodes[i],f=(d-a[3])/(b[3]-a[3]||1);
      const x=a[0]+(b[0]-a[0])*f,y=a[1]+(b[1]-a[1])*f,angle=a[2]+f*(b[2]-a[2]);
      const r=width*(.95+rnd()*.11);
      c.save();c.translate(x,y);c.rotate(angle);c.scale(r,r);
      const coil=(dx,dy,w,h,fill)=>{
        c.beginPath();c.ellipse(dx,dy,w,h,-.83,0,6.284);c.fillStyle=fill;c.fill();
      };
      coil(0,.02,.634,.349,colors[1]);
      coil(.012,-.046,.594,.322,colors[2]);
      coil(.034,-.118,.454,.257,colors[3]);
      coil(.022,-.192,.349,.145,colors[4]);
      c.lineWidth=.046;
      for(let j=0;j<6;j++){
        const k=rnd()*.44-.22,sh=rnd()*.13;
        c.strokeStyle=colors[j%2?5:0]+(j%2?'97':'5a');
        c.beginPath();c.moveTo(-.46+k,.13+sh+k);
        c.quadraticCurveTo(-.13+k,-.16+k,.25+k,-.42+sh+k);c.stroke();
      }
      for(let j=0;j<5;j++){
        const side=rnd()>.45?-1:1, u=rnd()-.5, h=side*(.48+rnd()*.29);
        c.strokeStyle=colors[3+(j%3)]+(j===0?'aa':'7a');c.lineWidth=.047+rnd()*.04;
        c.beginPath();c.moveTo(u,side*.38);c.quadraticCurveTo(u+.22,h,u+.28+rnd()*.34,h+side*.08*(rnd()-.5));c.stroke();
      }
      c.restore();
    }
    if(endBall){
      const [x,y]=pts.at(-1);
      c.translate(x,y);const radius=width*1.3;
      c.beginPath();c.arc(0,0,radius,0,2*Math.PI);
      c.shadowColor='#00051f';c.shadowBlur=5;c.shadowOffsetY=2;
      c.fillStyle=colors[1];c.fill();c.shadowBlur=0;c.shadowOffsetY=0;c.clip();
      for(const [angle,offset] of [[.7,.1],[-.72,1.9],[.69,-3.9]]){
        c.save();c.rotate(angle);c.lineWidth=1;
        for(let i=0;i<6;i++){
          const u=offset+(i-2.5)*1.19;
          c.beginPath();c.moveTo(-radius,u);c.quadraticCurveTo(-.2,u+2,radius,u-.33);
          c.strokeStyle=colors[i<2?4:i<4?3:2];c.stroke();c.lineWidth=1;
        }
        c.restore();
      }
      const g=c.createRadialGradient(-2,-2,.5,0,0,radius);
      g.addColorStop(0,colors[5]+'6a');g.addColorStop(.53,colors[0]+'00');g.addColorStop(1,colors[0]+'bc');
      c.fillStyle=g;c.fillRect(-radius,-radius,2*radius,2*radius);
    }
    c.restore();
  };
  window.yarn=thread;
  window.knitTraffic=(canvas,down,up)=>{
    const w=504,h=50,g=canvas.getContext('2d');
    g.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);g.clearRect(0,0,w,h);
    const peak=Math.max(2048,...down,...up);
    const overlap=down.length&&up.length&&Math.abs(14+22*((down.at(-1)/peak)**.68-(up.at(-1)/peak)**.68))<12;
    function series(seq,tone,base){
      if(!seq.length)return;
      const span=tone==='dusk'&&overlap?475:490;
      const points=[];
      const line=seq.length===1?[seq[0],seq[0]]:seq;
      for(let i=0;i<line.length-1;i++){
        const n=Math.ceil(496/(line.length-1));
        for(let j=0;j<n;j++){
          const k=j/n,blend=k*k*(3-2*k);
          const v=line[i]*(1-blend)+line[i+1]*blend;
          const pos=(i+k)/(line.length-1);
          points.push([5+pos*span,base-22*Math.pow(v/peak,.68)]);
        }
      }
      points.push([5+span,base-22*Math.pow(line.at(-1)/peak,.68)]);
      thread(g,points,4.35,tone,true);
    }
    series(down,'tide',29);series(up,'dusk',43);
    g.globalCompositeOperation='destination-in';
    const fade=g.createLinearGradient(0,0,23,0);fade.addColorStop(0,'#fff0');fade.addColorStop(1,'#fff');
    g.fillStyle=fade;g.fillRect(0,0,w,h);g.globalCompositeOperation='source-over';
  };
})();
