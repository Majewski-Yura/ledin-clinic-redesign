'use strict';

// Одна единица модели равна 1/100 диаметра круга. Основание побега закреплено.
function makeBranch(button,index,reduced) {
  function svg(name,attrs,parent){
    const el=document.createElementNS('http://www.w3.org/2000/svg',name);
    for (const [key,value] of Object.entries(attrs)) el.setAttribute(key,value);
    if(parent)parent.append(el);
    return el;
  }
  const element=svg('svg',{viewBox:'-150 -130 300 250',class:'sprig','aria-hidden':'true',focusable:'false'});
  const stem=svg('path',{fill:'none',stroke:'#382309','stroke-width':3},element);
  let seed=702+index*163;
  const random=()=>((seed=seed*16807%2147483647)/2147483647);
  const model=[
    // Тонкая верхушка с ягодами.
    {spring:172,drag:9,flex:1.08,snow:27,curve:x=>-.035*x+4*Math.sin(x/24),
      tips:[[109,.03,50,12],[87,-.04,39,10],[82,-.35,30,10],[66,.08,44,12],
        [48,-.11,52,10],[32,.08,29,9]]},
    // Широкая развилка с густой тёмной хвоей.
    {spring:216,drag:14,flex:.84,snow:38,curve:x=>-.09*x+.001*x*x,
      tips:[[124,-.25,51,13],[102,.23,47,14],[90,-.52,39,12],[85,.33,51,16],
        [72,-.1,52,14],[56,.19,51,12],[51,-.29,48,15],[39,.12,45,12],[22,-.28,43,11]]},
    // Длинная нижняя лапа, отогнувшаяся под снегом.
    {spring:141,drag:9.5,flex:1.14,snow:67,curve:x=>-15*Math.sin(x/58),
      tips:[[115,-.16,47,16],[113,.36,40,13],[86,.06,56,17],[75,.47,36,16],
        [68,.12,53,17],[46,.24,62,14],[52,-.1,43,12],[27,.2,39,12]]}
  ][index];
  // Группируем хвоинки по цвету. При изгибе меняются только углы и
  // положение побегов, без пересчёта текстур и масштабирования растра.
  const pt=(x,y)=>x.toFixed(2)+' '+y.toFixed(2);
  function shoot(length,width) {
    const tip=svg('g',{},element);
    svg('path',{d:'M0 0Q'+pt(length*.6,3)+' '+pt(length,-1),stroke:'#4a3416','stroke-width':2},tip);
    const greens=index===1 ? ['#080f08','#15230d','#202d16','#314321','#485632','#63703a','#8a884f'] : ['#0f1606','#222509','#2c3514','#393c13','#515322','#64642c','#797e48','#aaa25a'];
    for(let layer=0;layer<3;layer++){
      const needles=['','',''];
      for(let j=0;j<58;j++) {
        const u=j/58, x=u*length, y=Math.sin(3*u)*2-layer+random()*2;
        const h=(.4+.6*random())*width;
        const dx=h*(.53+.9*u+.37*random());
        const dy=(random()<.5?-1:1)*h*(.34+random()*.8)*(1-.5*u)-u*3;
        const c=Math.floor(random()*3);
        needles[c]+='M'+pt(x,y)+'Q'+pt(x+dx*.64,y+dy*.3+1)+' '+pt(x+dx,y+dy)+
          'Q'+pt(x+dx*.6,y+dy*.34+2.9)+' '+pt(x,y+1.1)+'Z';
      }
      needles.forEach((d,i)=>svg('path',{d,fill:greens[i+layer*2],
        stroke:layer===2?'#e1c8786e':'#050b0677','stroke-width':.36},tip));
    }
    const frost=['','','','',''];
    for(let k=0;k<model.snow;k++) {
      const u=random();
      const x=length*(.28+u*.68), y=-3-2.4*Math.cos(u*4)+random()*3;
      const c=Math.floor(random()*5);
      const cy=y-random()*2,rx=.5+random()*2.6,ry=.35+random()*1.8;
      frost[c]+='M'+pt(x-rx,cy)+'q'+pt(rx,-2*ry)+' '+pt(2*rx,0)+'q'+pt(-rx,2*ry)+' '+pt(-2*rx,0)+'Z';
    }
    const whites=['#a89f87','#c2b399','#d9ceb2','#eee5d4','#fff9ed'];
    frost.forEach((d,i)=>svg('path',{d,fill:whites[i]},tip));
    return tip;
  }
  const tips=model.tips.map(([x,angle,l,w])=>{
    angle+=random()*.09-.045;
    const node=shoot(l,w);
    if(x>80) node.setAttribute('opacity',Math.max(.22,(130-x)/50));
    return {x,angle,node};
  });
  let berries;
  if(index===0){
    const red=svg('radialGradient',{id:'berry-red',fx:'.33',fy:'.225'},svg('defs',{},element));
    for(const [offset,color] of [[0,'#ffe5b9'],[.22,'#ef4c37'],[.53,'#9f0c0d'],[.94,'#420506'],[1,'#772b1b']]){
      svg('stop',{offset,'stop-color':color},red);
    }
    berries=svg('g',{},element);
    for(const [cx,cy,r] of [[1,-6,5.8],[9,-3,5.2],[-3,2,6.3],[6,4,5]]){
      svg('circle',{cx,cy,r,fill:'url(#berry-red)'},berries);
      svg('ellipse',{cx:cx-r*.4,cy:cy-r*.55,rx:1.4,ry:.66,fill:'#ffeaca'},berries);
    }
  }
  const weight={work:12,family:14,friends:11,money:13,home:14,me:10};
  let bend=0, velocity=0, target=0, previous=0, frame=0, snow=[], key='';
  function shape(x) {
    const u=Math.max(0,1-x/122);
    return -68+model.curve(x)+bend*u*u*(3-u)/2;
  }
  let lastBend;
  function paint(){
    if(lastBend!==bend){
      lastBend=bend;
      let d='M0 '+shape(0);
      for(let x=5;x<=110;x+=5)d+='L'+pt(x,shape(x));
      stem.setAttribute('d',d);
      for(const {x,angle,node} of tips){
        const slope=Math.atan((shape(x-5)-shape(x+5))/10);
        node.setAttribute('transform','translate('+pt(x,shape(x))+') scale(-1 1) rotate('+((angle+slope)*180/Math.PI)+')');
      }
      if(berries)berries.setAttribute('transform','translate(53 '+(shape(53)-5)+')');
      button.style.setProperty('--bend',bend.toFixed(3)+'%');
    }
    for (const f of snow){
      f.node.setAttribute('cx',f.x);
      f.node.setAttribute('cy',f.y);
      f.node.setAttribute('opacity',Math.min(.97,(f.life-f.age)*2.2,f.age*24));
    }
  }
  function dust(count) {
    for (let i=0;i<count;i++){
      const x=random()*77-23;
      const f={x,y:shape(x)-random()*6,
        vx:random()*88-42,vy:-random()*55,r:.48+random()**2*1.85,
        color:random()<.6?'#fffef7':'#fceac8',age:0,life:.7+random()*.75,gravity:135+random()*130};
      f.node=svg('circle',{r:f.r,fill:f.color,opacity:0},element);
      snow.push(f);
    }
  }
  function step(now) {
    const dt=Math.max(0,Math.min(.034,(now-previous)/1000));
    previous=now;
    // Затухающая пружина, два полушага для стабильности на медленных экранах.
    for(let i=0;i<2;i++){
      velocity+=((target-bend)*model.spring-model.drag*velocity)*dt/2;
      bend+=velocity*dt/2;
    }
    for(const f of snow){
      f.age+=dt;
      f.vy+=f.gravity*dt;
      f.vx*=Math.exp(-1.3*dt);
      f.x+=(f.vx+9*Math.sin(f.age*6+f.r))*dt;
      f.y+=f.vy*dt;
    }
    snow=snow.filter(f=>{
      if(f.age<f.life && f.y<116)return true;
      f.node.remove();
      return false;
    });
    const settled=Math.abs(target-bend)<.025 && Math.abs(velocity)<.2;
    if (settled){bend=target;velocity=0}
    paint();
    frame=settled && !snow.length ? 0 : requestAnimationFrame(step);
  }
  let timer;
  function load(next,wait=0) {
    clearTimeout(timer);
    next=next||'';
    if (key===next) return;
    if (wait && !reduced.matches) {
      timer=setTimeout(()=>load(next),wait);
      return;
    }
    const wasLoaded=!!key;
    key=next;
    target=(weight[key]||0)*model.flex;
    if(reduced.matches) {
      cancelAnimationFrame(frame);
      snow.forEach(f=>f.node.remove());
      frame=0;bend=target;velocity=0;snow=[];
      paint();return;
    }
    if (key && wasLoaded) velocity=62;
    dust(key?Math.round(11+model.snow*.3):6);
    if(!frame){previous=performance.now();frame=requestAnimationFrame(step)}
  }

  paint();
  return {element,load};
}
