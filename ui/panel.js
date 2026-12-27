'use strict';
(() => {
const el=id=>document.getElementById(id);
const write=(id,text)=>{const e=el(id);if(e.textContent!==String(text))e.textContent=text;};
const icons={
  sliders:'M3 6h5m4 0h9M3 12h11m4 0h3M3 18h3m4 0h11M12 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0M18 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0M10 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  folder:'M2 6a2 2 0 0 1 2-2h6l3 3h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2ZM2 10h20',
  logs:'M6 3h9l4 4v14H5V3Zm8 0v5h5M9 12h6m-6 4h5',
  mail:'M4 4h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-5 4v-4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM7 9h10M7 13h6',
  gear:'M10 2h4l.6 2.5 1.8.75 2.2-1.35 2.8 2.8-1.35 2.2.75 1.8L23 11.2v2.6l-2.2.5-.75 1.8 1.35 2.2-2.8 2.8-2.2-1.35-1.8.75L14 23h-4l-.6-2.5-1.8-.75-2.2 1.35-2.8-2.8 1.35-2.2-.75-1.8L1 13.8v-2.6l2.2-.5.75-1.8L2.6 6.7l2.8-2.8 2.2 1.35 1.8-.75ZM15.7 12.5a3.7 3.7 0 1 1-7.4 0 3.7 3.7 0 1 1 7.4 0Z',
  moon:'M15.6 2.8A9.4 9.4 0 1 0 21 16a8.4 8.4 0 0 1-5.4-13.2Z M19.5 4.3l.85 2.75 2.65.85-2.65.85-.85 2.75-.85-2.75L16 7.9l2.65-.85z',
  cube:'M12 2 3 7v10l9 5 9-5V7L12 2ZM3 7l9 5 9-5M12 12v10M7.5 4.5l9 5',
  pin:'m14 3 7 7-3 1-4 4-1 5-9-9 5-1 4-4 1-3ZM9 15l-6 6',
  minus:'M5 12h14',close:'M5 5l14 14M5 19 19 5',
  left:'M15 5l-7 7 7 7',right:'m9 5 7 7-7 7',
  rule:'M4.8 15.4 9 7.5m2.6 0 5 4.3m2.8-.6L21 6M6 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0M12 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0m8 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M21 3v2m-1-1h2',
  world:'M19.6 12a7.6 7.6 0 1 1-15.2 0 7.6 7.6 0 1 1 15.2 0ZM4.4 13c-2.3 2-3.5 3.9-2.9 5 1.1 1.9 7.6-.2 12.5-3.1S23.6 8 22.5 6q-.6-1-4.3.1',
  direct:'M21 3 3 10l8 3 3 8 7-18ZM11 13 21 3',
  down:'M12 3v15m-6-6 6 6 6-6M5 21h14',up:'M12 18V3M6 9l6-6 6 6M5 21h14',
  activity:'M2 12h5l3-8 4 16 3-8h5',signal:'M4 19v-2m5 2v-6m5 6V9m5 10V5',
  search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6',
  sort:'M4 5h10M4 11h7M4 17h4M18 4v16m-4-4 4 4 4-4',check:'m4 12 5 5L20 6'
};
function icon(name){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('class','ico');svg.setAttribute('aria-hidden','true');
  const p=document.createElementNS(svg.namespaceURI,'path');p.setAttribute('d',icons[name]);svg.append(p);return svg;
}
for(const e of document.querySelectorAll('[data-icon]'))e.append(icon(e.dataset.icon));
let active='home',sort=false,pinned=false,selected='',state=null,timer,notice,listHash='',oldMode='';
const down=[],up=[],samples=60;
const mockNodes=['Luna · Orbit 01','Vega · Lyra 02','Sirius · Canis 03','Deneb · Cygnus 04','Altair · Aquila 05','Rigel · Orion 06','Polaris · Ursa 07','Spica · Virgo 08'].map((name,i)=>({name,delay:[36,55,28,143,72,178,195,191][i],alive:true}));
const demo={mode:'rule',systemProxy:true,connections:128,groups:['Proxy group','GLOBAL'].map((name,i)=>({name,now:mockNodes[i].name,nodes:mockNodes}))};
const MiB=1048576;
let tick=0;
function simulated(){
  const n=tick++;
  demo.down=(1.34+Math.sin(n*.25)*.68+Math.pow(Math.abs(Math.cos(n*.24)),6)*2.35+((n*17)%11)*.027)*MiB;
  demo.up=(.23+.16*Math.sin(n*.37)+Math.pow(Math.abs(Math.cos(n*.19)),5)*.72)*MiB;
  demo.connections=128+Math.round(11*Math.sin(n*.5));
  demo.upTotal=5.46*MiB*1024;demo.downTotal=11.3*MiB*1024;
  return demo;
}
for(let i=0;i<samples-1;i++){const s=simulated();down.push(s.down);up.push(s.up);}
const modes=[...document.querySelectorAll('[data-mode]')];
function message(msg){
  const e=el('toast');e.textContent=msg;e.hidden=false;
  clearTimeout(notice);notice=setTimeout(()=>{e.hidden=true;},2600);
}
window.panelMessage=message;
function view(page){
  active=page;
  for(const p of ['home','picker','settings','appearance'])el(p).hidden=p!==page;
  el('gear').setAttribute('aria-expanded',page==='settings'||page==='appearance');
  if(page==='picker'){
    el('query').value='';listHash='';rebuild(true);el('query').focus();
  }else if(page==='home'){el('query').value='';}
}
function group(){
  const list=state?.groups || [];
  if(active!=='picker' && state?.mode==='global')return list.find(g=>g.name==='GLOBAL')||list[0];
  return list.find(g=>g.name===selected) || list.find(g=>g.name===(state?.mode==='global'?'GLOBAL':'')) || list[0];
}
function signal(node){
  if(!node)return '';
  if(!node.alive)return 'Timeout';
  return node.delay>0?node.delay+' ms':'';
}
function pingColor(n){
  return n?.alive===false?'#ffab98':n?.delay>180?'#ffcc83':n?.delay>0?'#83eacd':'#bed2ed';
}
function rebuild(reset=false){
  if(active!=='picker')return;
  const g=group();
  if(!g){view('home');return;}
  const hash=JSON.stringify([g,state.groups.map(t=>t.name),sort,el('query').value]);
  if(!reset && hash===listHash)return;
  listHash=hash;
  const menu=el('groups');
  if(JSON.stringify(state.groups.map(t=>t.name))!==JSON.stringify([...menu.options].map(o=>o.value))){
    menu.replaceChildren(...state.groups.map(t=>new Option(t.name==='GLOBAL'?'Global group':t.name,t.name)));
  }
  menu.value=g.name;menu.title=g.name;
  const needle=el('query').value.trim().toLocaleLowerCase();
  const items=g.nodes.filter(n=>n.name.toLocaleLowerCase().includes(needle)||n.name.toLocaleLowerCase().includes(needle));
  if(sort)items.sort((a,b)=>(a.alive&&a.delay||999999)-(b.alive&&b.delay||999999));
  const results=el('results'),scroll=results.scrollTop;
  const focused=results.contains(document.activeElement)?document.activeElement.dataset.node:null;
  const list=document.createDocumentFragment();let focus;
  for(const n of items){
    const item=document.createElement('button');item.type='button';item.className='nodeRow';
    const title=document.createElement('span'),ms=document.createElement('span'),check=document.createElement('span');
    title.textContent=n.name;title.className='rowName';item.title=title.textContent;item.dataset.node=n.name;
    ms.className='ping';ms.textContent=signal(n)||'No data';ms.style.color=pingColor(n);
    item.setAttribute('aria-pressed',g.now===n.name);check.className='check';
    if(g.now===n.name){item.classList.add('selected');check.append(icon('check'));}
    item.append(check,title,ms);
    item.onclick=()=>{if(g.now===n.name)view('home');else apply('node',g.name,n.name);};
    if(focused===n.name)focus=item;
    list.append(item);
  }
  if(!items.length){const empty=document.createElement('p');empty.className='empty';empty.textContent=needle?'No matching proxies':'No available proxies in this group';list.append(empty);}
  results.replaceChildren(list);results.scrollTop=reset?0:scroll;
  if(focus)focus.focus({preventScroll:true});
}
function rate(value,per=true){
  let n=value,idx=0;
  while(n>=1024 && idx<4){n/=1024;idx++;}
  return [(idx===0?Math.round(n):n.toFixed(n>=100?0:n>=10?1:2)).toString(),['B','KB','MB','GB','TB'][idx]+(per?'/s':'')];
}
function chart(){window.knitTraffic(el('graph'),down,up);}
function render(s,sample=true){
  state=s;
  if(s.mode!==oldMode){oldMode=s.mode;selected=s.mode==='global'?'GLOBAL':'';}
  const g=group(),n=g?.nodes.find(v=>v.name===g.now),direct=s.mode==='direct';
  const sw=el('status');
  write('state',s.systemProxy?'System proxy · On':'System proxy · Off');
  sw.disabled=false;
  sw.classList.toggle('ok',s.systemProxy);sw.classList.toggle('off',!s.systemProxy);
  sw.setAttribute('aria-checked',s.systemProxy);
  sw.title=s.systemProxy?'Preview · Turn off system proxy':'Preview · Turn on system proxy';
  write('clientVersion','Preview');
  write('version','These changes only affect the preview.');
  write('nodeName',direct?'Direct connection':(g?.now?g.now:'No proxies available'));
  write('nodeSub',direct?'Traffic bypasses the proxy':!g?'Check your proxy groups':(g.name==='GLOBAL'?'Global group':g.name));
  el('node').disabled=!g || direct;
  el('node').title=el('node').disabled?el('nodeSub').textContent:g.name+'  ·  '+g.now+'  ·  Select a proxy';
  el('go').hidden=el('node').disabled;
  const delay=el('delay'),label=n&&!direct?signal(n):'';
  if(delay.textContent!==label){
    if(label){delay.replaceChildren(icon('signal'),label);delay.title='Last recorded latency';}
    else{delay.replaceChildren();delay.title='';}
  }
  if(label)delay.style.color=pingColor(n);
  for(const button of modes){
    button.setAttribute('aria-pressed',s.mode===button.dataset.mode);
  }
  for(const [value,name,u,total] of [[s.down,'download','du',s.downTotal],[s.up,'upload','uu',s.upTotal]]){
    const [num,unit]=rate(value);
    write(name,num);write(u,unit);
    el(name).parentNode.title='Total: '+rate(total,false).join(' ');
  }
  write('connections',s.connections);
  if(sample){down.push(s.down);up.push(s.up);if(down.length>samples){down.shift();up.shift();}}
  if(sample)chart();rebuild();
}
function refresh(){
  clearTimeout(timer);
  if(document.hidden)return;
  render(simulated());
  timer=setTimeout(refresh,1000);
}
function apply(op,a,b){
  if(op==='proxy')demo.systemProxy=a;
  else if(op==='mode')demo.mode=a;
  else if(op==='node'){
    demo.groups.find(g=>g.name===a).now=b;
    selected=a;view('home');
  }
  el('toast').hidden=true;
  render(demo,false);
}
el('status').onclick=()=>{if(typeof state?.systemProxy==='boolean')apply('proxy',!state.systemProxy);};
for(const btn of modes)btn.onclick=()=>{if(btn.dataset.mode!==state.mode)apply('mode',btn.dataset.mode);};
el('groups').onchange=e=>{selected=e.target.value;el('query').value='';rebuild(true);};
el('query').oninput=()=>rebuild(true);
el('sort').onclick=()=>{sort=!sort;el('sort').setAttribute('aria-pressed',sort);rebuild(true);};
el('node').onclick=()=>view('picker');
function openSettings(){
  view(active==='settings'||active==='appearance'?'home':'settings');
}
function back(){
  const from=active;
  view(from==='appearance'?'settings':'home');
  el(from==='appearance'?'fx':from==='picker'?'node':'gear').focus({preventScroll:true});
}
el('gear').onclick=openSettings;
el('fx').onclick=()=>{view('appearance');el('backFx').focus({preventScroll:true});};
el('back').onclick=el('backFx').onclick=el('backSettings').onclick=back;
for(const button of document.querySelectorAll('#sections button')){
  button.append(icon('right'));
  if(!button.dataset.section)continue;
  button.onclick=()=>{
    if(button.dataset.section==='proxies')view('picker');
    else message(button.textContent+' is a desktop-only view.');
  };
}
el('pin').onclick=()=>{
  pinned=!pinned;
  el('pin').setAttribute('aria-pressed',pinned);
  el('pin').title=pinned?'Unpin panel':'Pin panel in preview';
  message(pinned?'Pin on · Preview only':'Pin off');
};
function windowAction(action){
  el('viewport').hidden=true;
  el('restore').hidden=false;
  if(action==='close')view('home');
  write('restore',action==='close'?'Reopen Clash':'Restore Clash');
  el('restore').focus();
}
el('restore').onclick=()=>{el('viewport').hidden=false;el('restore').hidden=true;};
el('quit').onclick=()=>windowAction('close');
el('minimize').onclick=()=>windowAction('min');
document.addEventListener('keydown',e=>{
  if(e.ctrlKey && e.key===','&&!e.isComposing){e.preventDefault();openSettings();return;}
  if(e.key==='Escape' && active!=='home' && !e.isComposing){back();}
});
document.addEventListener('visibilitychange',refresh);
refresh();
})();
