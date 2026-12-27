'use strict';
(() => {
  const get=id=>document.getElementById(id);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const prefs={paint:100,strength:100, waves:true, stars:true, still:reduced.matches};
  let scale=1,x=0,y=0,tx=0,ty=0,then=0,lastFX=-1;
  let starsTime=0,waterTime=0,meteorStart=-5;
  const stage=get('stage'), space=get('space'), dust=get('stardust');
  const ctx=dust.getContext('2d');ctx.setTransform(dust.width/1200,0,0,dust.height/704,0,0);
  const clamp=n=>Math.max(-1,Math.min(1,n));
  const portrait=matchMedia("(max-aspect-ratio: 10/11)");
  function resize(){
    const [w,h]=portrait.matches?[560,1030]:[1200,704];
    scale=Math.min(innerWidth/w,innerHeight/h,1.04);
    stage.style.transform='scale('+scale+')';
  }
  resize();window.addEventListener('resize',resize);
  document.addEventListener('pointermove',e=>{
    const k=portrait.matches ? 0.45 : 1;
    tx=k*clamp((e.clientX-innerWidth/2)/(scale*558));
    ty=k*clamp((e.clientY-innerHeight/2)/(scale*337));
  });
  document.addEventListener('pointerleave',()=>{tx=ty=0;});
  const vert='attribute vec2 xy; varying vec2 uv; void main(){gl_Position=vec4(xy,0.,1.); uv=vec2(.5+.5*xy.x,.5-.5*xy.y);}';
  const frag=`
precision highp float;
varying vec2 uv;
uniform sampler2D tex;
uniform sampler2D detail;
uniform float t;
uniform float ribbon;
uniform float brush;
uniform vec2 eye;
const vec3 navy=vec3(8.,22.,51.)/255.;
const vec3 classic=vec3(18.,76.,129.)/255.;
const vec3 peri=vec3(104.,104.,173.)/255.;
const vec3 turquoise=vec3(67.,190.,178.)/255.;
const vec3 aqua=vec3(163.,233.,223.)/255.;
const vec3 peach=vec3(255.,190.,152.)/255.;
const vec3 coral=vec3(250.,118.,107.)/255.;
const vec3 glow=vec3(245.,223.,81.)/255.;
const vec3 ivory=vec3(255.,240.,184.)/255.;
float gate(float a,float b,float u){return smoothstep(a,b,u);}
float band(float a,float b,float p){return gate(a,a+.035,p)*(1.-gate(b-.035,b,p));}
vec2 turn(vec2 p,vec2 c,float r,float f){
  vec2 v=(p-c)*vec2(2.,1.);
  float k=1.-gate(.0,r,length(v));
  float a=k*(.31*sin(t*.84+f-length(v)*24.)+.16*sin(t*1.34+f));
  float s=sin(a),b=cos(a);
  return c+(mat2(b,-s,s,b)*v)/vec2(2.,1.);
}
vec4 pigment(vec2 p){
  vec4 color=texture2D(tex,p);
  if(ribbon<.5 && brush<.999)color=mix(texture2D(detail,p),color,brush);
  return color;
}
void relief(inout vec3 col,vec2 st,float amt,vec2 stepSize){
  if(amt<.01)return;
  vec3 luma=vec3(.32,.55,.13);
  vec3 east=texture2D(tex,st+vec2(stepSize.x,0.)).rgb;
  vec3 west=texture2D(tex,st-vec2(stepSize.x,0.)).rgb;
  vec3 up=texture2D(tex,st-vec2(0.,stepSize.y)).rgb;
  vec3 down=texture2D(tex,st+vec2(0.,stepSize.y)).rgb;
  vec2 slope=vec2(dot(east-west,luma),dot(down-up,luma));
  vec2 dir=normalize(vec2(.40+.58*eye.x+.15*sin(t*.7),-.84+.35*eye.y));
  float k=clamp(-dot(slope,dir)*1.7,-.72,.72);
  col*=1.+min(0.,k)*.63*amt;
  col+=max(k,0.)*mix(aqua,ivory,gate(.24,.57,col.r))*.43*amt;
}
void main(){
  vec2 p=uv;
  if(ribbon>1.5){
    float vapor=gate(.61,.78,p.y);
    float breath=.5-.5*cos(1.92*t);
    p.y+=.011*breath*(1.-gate(.35,.64,p.y))*gate(.17,.58,p.x);
    p.x+=vapor*(.0036*sin(27.*p.y+6.*p.x-1.4*t)+.0017*eye.x);
    p.y+=vapor*.005*sin(16.*p.x-1.6*t);
    vec4 kitten=texture2D(tex,p);
    float coat=gate(.59,.77,p.y)*gate(.64,.97,kitten.a);
    relief(kitten.rgb,p,coat*(.54+.64*brush),vec2(.0022,.0034));
    float glint=.5+.5*cos(15.*p.x+4.*p.y-t*1.29+eye.x*.94);
    kitten.rgb+=coat*gate(.23,.7,kitten.g)*mix(aqua,peach,glint)*.11*glint;
    gl_FragColor=kitten;return;
  }
  float x=p.x,y=p.y,w=0.,light=0.,speed=.0;
  float rim=1.-gate(.034,.164,min(y,1.-y));
  float land=band(.008,.429,x);
  float shore=.752+.102*gate(.026,.077,x)+.068*gate(.070,.157,x)
             -.052*gate(.180,.267,x)+.023*gate(.286,.394,x)-.037*gate(.394,.455,x);
  float basin=land*gate(.038,.099,x)*gate(.759,.789,y);
  float lake=basin*(1.-gate(shore-.043,shore-.012,y));
  rim*=1.-basin*(1.-gate(shore+.015,shore+.048,y));
  float sky=land*gate(.035,.165,y)*(1.-gate(.35,.545,y));
  float dist=length((p-vec2(.229,.307))*vec2(2.,1.));
  float halo=(1.-gate(.104,.214,dist))*land;
  float wind=sky*gate(.132,.21,dist)*(1.-gate(.345,.425,x));
  if(ribbon>.5){
    float edge=sin(3.14159*x);
    p.y+=edge*(.064*sin(11.*x-t*1.92)+.026*sin(x*21.-t*2.26));
    p.x+=.009*edge*sin(15.*x+3.*y-t*2.);
    speed=.025;w=.62;light=.16*sin(17.*x-t*2.4)+.11*cos(33.*x+3.*y-t*3.);
    rim=1.;lake=0.;sky=0.;halo=0.;wind=0.;
  }else{
    vec2 gaze=clamp(eye,vec2(-1.16),vec2(1.16));
    p+=(.35*sky+.65*halo)*gaze*vec2(.018,.022);
    p+=(p-vec2(.229,.307))*.071*halo;
    p-=gate(.385,.535,y)*(1.-gate(.773,.914,y))*gate(.012,.132,x)*(1.-gate(.32,.45,x))*gaze*vec2(.009,.009);
    p=turn(p,vec2(.123,.439),.15,0.);
    p=turn(p,vec2(.273,.318),.090,3.);
    float breeze=wind*band(.405,.535,y)*
      gate(.046,.108,length((p-vec2(.257,.545))*vec2(2.,1.)));
    p.y+=.009*rim*(.79*sin(x*18.-t*1.98)+.34*sin(38.*x-t*2.33))+.009*breeze*sin(x*37.+y*7.-t*1.81);
    p.x+=.005*rim*sin(21.*x+9.*y-t*1.4)+breeze*.006*sin(42.*x-t*1.57);
    float ripple=sin(y*341.+x*29.-t*2.32+sin(y*54.-t*.7))+.49*cos(y*519.-x*47.+t*3.25);
    p.x+=lake*.0023*ripple;
    p.y+=lake*(.0027*sin(103.*x+153.*y-t*2.3)+.0017*cos(65.*x-420.*y+t*1.93));
    w=clamp(.71*rim+.43*breeze+.13*wind,0.,1.);speed=.017;
    light=.16*rim*sin(24.*x-2.*t)+.14*wind*sin(25.*x+y*14.-t*2.)+.18*lake*ripple;
  }
  vec4 c=pigment(p);
  if(w>.015){
    float a=fract(t*.56),b=fract(a+.5);
    vec2 vel=vec2(speed,.005*sin(x*19.));
    vec4 flow=mix(pigment(p-vel*(a-.5)),pigment(p-vel*(b-.5)),abs(a*2.-1.));
    c.rgb=mix(c.rgb,flow.rgb,w*flow.a);
  }
  float lum=dot(c.rgb,vec3(.2126,.7152,.0722));
  float blue=gate(.035,.35,c.b-c.r);
  float gold=gate(.06,.45,c.r-c.b);
  float pulse=.5+.5*cos(19.*x+sin(y*28.+1.5*x)*1.14-1.36*t+eye.x);
  float sheen=pow(pulse,3.);
  vec3 cold=mix(classic,peri,.5+.46*cos(9.*x+5.*y-.44*t));
  vec3 mid=mix(turquoise,aqua,gate(.24,.74,lum));
  vec3 bank=mix(cold,mid,gate(.16,.68,lum)*(.46+.54*pulse));
  vec3 warmth=mix(coral,peach,gate(.22,.73,lum));
  vec3 sun=mix(glow,ivory,gate(.53,.96,lum));
  vec3 warm=mix(warmth,sun,gate(.30,.52,c.g-c.b+.15));
  float region=clamp(rim+sky+lake+.68*land,0.,1.);
  c.rgb=mix(c.rgb,navy,.085*(1.-gate(.05,.24,lum)));
  c.rgb=mix(c.rgb,bank*(.60+.65*lum),blue*region*gate(.065,.3,lum)*(.19+.16*pulse));
  c.rgb=mix(c.rgb,warm,gold*.21*region);
  float crest=.5+.5*sin(x*24.+y*15.-t*.94+.6*eye.x);
  vec3 silkHue=mix(mix(peri,peach,gate(.2,.9,crest)),aqua,gate(.32,.78,pulse));
  c.rgb=mix(c.rgb,silkHue*(.44+.78*lum),blue*min(1.,wind+rim+lake)*gate(.13,.55,lum)*(.15+.24*sheen));
  c.rgb+=blue*(.12*mid*sheen+.066*peri*(1.-pulse))*(wind+rim+lake)*gate(.12,.52,lum);
  c.rgb+=gold*(.04+.065*sheen)*ivory*region;
  c.rgb+=lake*mix(peach,aqua,blue)*.11*pow(.5+.5*cos(459.*y+19.*x+sin(x*93.)-3.6*t),6.)*gate(.13,.44,lum);
  c.rgb*=1.+light*.87;
  relief(c.rgb,p,region*gate(.12,.73,lum)*brush*.39,vec2(.0011,.0021));
  gl_FragColor=c;
}

`;
  function field(id,art,ribbon){
    const canvas=get(id),img=get(art);
    const gl=canvas.getContext('webgl',{alpha:true,premultipliedAlpha:false,antialias:false,depth:false,preserveDrawingBuffer:false});
    if(!gl)return null;
    function shader(type,source){
      const obj=gl.createShader(type);gl.shaderSource(obj,source);gl.compileShader(obj);
      if(!gl.getShaderParameter(obj,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(obj));return obj;
    }
    canvas.width=ribbon===2?660:ribbon?864:1460; canvas.height=ribbon===2?440:ribbon?224:748;
    const program=gl.createProgram();
    gl.attachShader(program,shader(gl.VERTEX_SHADER,vert));
    gl.attachShader(program,shader(gl.FRAGMENT_SHADER,frag));
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);gl.viewport(0,0,canvas.width,canvas.height);
    const point=gl.getAttribLocation(program,'xy');
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
    gl.enableVertexAttribArray(point);gl.vertexAttribPointer(point,2,gl.FLOAT,false,0,0);
    gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
    for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);
    for(const p of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
    gl.uniform1f(gl.getUniformLocation(program,'ribbon'),+ribbon);
    if(!ribbon){
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
      for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);
      for(const p of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,get('fine'));
      gl.uniform1i(gl.getUniformLocation(program,'detail'),1);
      gl.activeTexture(gl.TEXTURE0);
    }
    const grain=gl.getUniformLocation(program,'brush'),cam=gl.getUniformLocation(program,'eye');
    const time=gl.getUniformLocation(program,'t');
    function draw(t){ gl.uniform1f(time,t);gl.uniform1f(grain,prefs.paint*.01);gl.uniform2f(cam,x,y);gl.drawArrays(gl.TRIANGLE_STRIP,0,4); }
    canvas.addEventListener('webglcontextlost',()=>{img.style.visibility='visible';canvas.hidden=true;});
    draw(0);img.style.visibility='hidden';canvas.dataset.live='yes';return draw;
  }
  let skyFlow,windFlow,cloudFlow;
  function init(){
    try{skyFlow=field('oil','sky',false);windFlow=field('silk','wind',true);cloudFlow=field('cloudPaint','sitting',2);dirty=true;}
    catch(err){console.warn('Using fallback animation rendering',err.message);}
  }
  Promise.all([get('sky').decode(),get('fine').decode(),get('wind').decode(),get('sitting').decode()]).then(init).catch(()=>{});
  let seed=921;const ran=()=>((seed=seed*16807%2147483647)/2147483647);
  const flecks=Array.from({length:112},(_,i)=>{
    const angle=ran()*6.283,radius=115+ran()*143;
    const px=i<72?295+Math.cos(angle)*radius:465+ran()*660;
    const py=i<72?263+Math.sin(angle)*radius*.89:(i%2?103:561)+ran()*48-24;
    return [px,py,.34+ran(),ran()*6.28,i%13===0?5+ran()*5:.7+ran()*1.45,ran()>.35];
  });
  function twinkle(x,y,r){
    ctx.beginPath();ctx.moveTo(x,y-r*1.38);
    ctx.quadraticCurveTo(x+r*.08,y-r*.1,x+r,y);
    ctx.quadraticCurveTo(x+r*.08,y+r*.1,x,y+r*1.38);
    ctx.quadraticCurveTo(x-r*.08,y+r*.1,x-r,y);
    ctx.quadraticCurveTo(x-r*.08,y-r*.1,x,y-r*1.38);
    ctx.fill();
  }
  function lights(t){
    ctx.clearRect(0,0,1200,704);
    if(!prefs.stars)return;
    for(const [a,b,z,phase,r,gold] of flecks){
      const k=.54+.43*Math.cos(t*(1.2+z)+phase);
      const px=a+z*x*15+Math.sin(phase+t*.46)*8,py=b+z*y*12+Math.cos(phase+t*.58)*9;
      ctx.globalAlpha=k;ctx.fillStyle=gold?'#ffe6a1':(a>460?'#ffc6de':'#affff7');
      if(r>4){ctx.shadowColor=ctx.fillStyle;ctx.shadowBlur=10;twinkle(px,py,r*(.55+k*.5));ctx.shadowBlur=0;}
      else{ctx.beginPath();ctx.arc(px,py,r*.83,0,6.29);ctx.fill();}
    }
    const elapsed=t-meteorStart;
    if(!prefs.still)for(let i=0;i<5;i++){
      const f=(elapsed-i*.19)/.93;if(f<0 || f>1)continue;
      const px=520+i*61-f*407,py=65+i*12+f*(196+i*13);
      ctx.globalAlpha=Math.sin(f*Math.PI)*.98;
      const trail=ctx.createLinearGradient(px,py,px+95,py-54);
      trail.addColorStop(0,'#ffecad');trail.addColorStop(1,'rgba(121,192,255,0)');
      ctx.strokeStyle=trail;ctx.lineWidth=1.8;ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px+95,py-46-i*3);ctx.stroke();
      ctx.fillStyle='#fffade';ctx.shadowColor='#ffe087';ctx.shadowBlur=8;twinkle(px,py,6);ctx.shadowBlur=0;
    }
    ctx.globalAlpha=1;
  }
  function shooting(){
    if(!prefs.stars||prefs.still){
      window.panelMessage?.(prefs.still?'Turn off Still image in Appearance':'Enable Stars and meteors in Appearance');
      return;
    }
    meteorStart=starsTime;
  }
  get('moon').onclick=shooting;
  let dirty=true;
  function configure(){
    for(const id of ['waves','stars','still']){
      get(id).setAttribute('aria-checked',prefs[id]);
      get(id).disabled=prefs.still && id!=='still';
    }
    get('paint').value=prefs.paint;get('pigment').value=prefs.paint+'%';
    get('strength').value=prefs.strength;get('strength').disabled=prefs.still;
    get('level').value=prefs.strength+'%';dirty=true;

  }
  for(const id of ['waves','stars','still'])get(id).onclick=()=>{prefs[id]=!prefs[id];configure();};
  get('paint').oninput=e=>{prefs.paint=+e.target.value;configure();};
  get('strength').oninput=e=>{prefs.strength=+e.target.value;configure();};
  reduced.addEventListener('change',()=>{prefs.still=reduced.matches;configure();});
  configure();
  function frame(ms){
    requestAnimationFrame(frame);
    const dt=Math.min(.08,Math.max(0,(ms-then)/1000));then=ms;
    if(document.hidden)return;
    if(prefs.still && !dirty){if(ms-lastFX>300){window.drawOptions(ms,waterTime,true);lastFX=ms;}return;}
    const k=prefs.still?0:prefs.strength*.01, follow=1-Math.exp(-dt*7.5);
    if(!k){x=y=0;}else{x+=(tx*k-x)*follow;y+=(ty*k-y)*follow;}
    if(!prefs.still){if(prefs.waves)waterTime+=dt;if(prefs.stars)starsTime+=dt;}
    const t=waterTime;
    space.style.transform='rotateY('+(-5.3*x)+'deg) rotateX('+(4.6*y)+'deg)';
    get('picture').style.transform='translate3d('+(-8*x)+'px,'+(-6*y)+'px,0)';
    window.sleepingCat(dt,t,x,y,prefs.still,prefs.stars);
    get('breeze').style.transform='translate3d('+(x*18)+'px,'+(y*15+Math.sin(t*1.18)*4)+'px,42px) rotate(3deg)';
    get('moonlight').style.opacity=.71+.27*Math.sin(t*1.4);
    get('panel').style.transform='translate3d('+(x*4)+'px,'+(y*3)+'px,16px)';
    if(ms-lastFX>=29 || dirty){
      lastFX=ms;
      window.drawOptions(ms,t,prefs.still);
      if(!prefs.still || dirty){
        if(skyFlow)skyFlow(t);else if(!get('oil').dataset.live){get('fine').hidden=false;get('fine').style.cssText='position:absolute;inset:0;width:100%;height:100%;opacity:'+(1-prefs.paint*.01);}
        if(cloudFlow)cloudFlow(t);
        if(windFlow)windFlow(t);
        else get('wind').style.transform='skewY('+Math.sin(t*1.9)*1.8+'deg) scaleY('+(1+.08*Math.sin(t*1.89))+')';
      }
      lights(starsTime);dirty=false;
    }
  }
  requestAnimationFrame(frame);
})();
