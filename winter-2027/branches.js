'use strict';

// Одна единица модели равна 1/100 диаметра круга. Основание побега закреплено.
function makeBranch(button,index,reduced) {
  const canvas=document.createElement('canvas');
  canvas.className='sprig';
  canvas.setAttribute('aria-hidden','true');
  canvas.width=600;
  canvas.height=500;
  const ctx=canvas.getContext('2d');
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
  // Короткие боковые побеги. Отдельные хвоинки отрисовываются один раз.
  function shoot(length,width) {
    const tile=document.createElement('canvas');
    tile.width=208;
    tile.height=128;
    const g=tile.getContext('2d');
    g.scale(2,2);
    g.translate(4,32);
    g.strokeStyle='#4a3416';
    g.lineWidth=2;
    g.beginPath();
    g.moveTo(0,0);
    g.quadraticCurveTo(length*.6,3,length,-1);
    g.stroke();
    const greens=index===1 ? ['#080f08','#15230d','#202d16','#314321','#485632','#63703a','#8a884f'] : ['#0f1606','#222509','#2c3514','#393c13','#515322','#64642c','#797e48','#aaa25a'];
    for(let layer=0;layer<3;layer++){
      for(let j=0;j<58;j++) {
        const u=j/58, x=u*length, y=Math.sin(3*u)*2-layer+random()*2;
        const h=(.4+.6*random())*width;
        const dx=h*(.53+.9*u+.37*random());
        const dy=(random()<.5?-1:1)*h*(.34+random()*.8)*(1-.5*u)-u*3;
        g.beginPath();
        g.moveTo(x,y);
        g.quadraticCurveTo(x+dx*.64,y+dy*.3+1,x+dx,y+dy);
        g.quadraticCurveTo(x+dx*.6,y+dy*.34+2.9,x,y+1.1);
        g.fillStyle=greens[Math.floor(random()*3)+layer*2];
        g.fill();
        g.lineWidth=.36;
        g.strokeStyle=layer===2?'#e1c8786e':'#050b0677';
        g.stroke();
      }
    }
    for(let k=0;k<model.snow;k++) {
      const u=random();
      const x=length*(.28+u*.68), y=-3-2.4*Math.cos(u*4)+random()*3;
      g.fillStyle=['#a89f87','#c2b399','#d9ceb2','#eee5d4','#fff9ed'][Math.floor(random()*5)];
      g.beginPath();
      g.ellipse(x,y-random()*2,.5+random()*2.6,.35+random()*1.8,-.15,0,7);
      g.fill();
    }
    return tile;
  }
  const tips=model.tips
    .map(([x,angle,l,w])=>({x,angle:angle+random()*.09-.045,tex:shoot(l,w)}));

  function berries(){
    const bx=53, by=shape(bx)-5;
    for(const [dx,dy,r] of [[1,-6,5.8],[9,-3,5.2],[-3,2,6.3],[6,4,5]]) {
      const x=bx+dx, y=by+dy;
      const red=ctx.createRadialGradient(x-r*.34,y-r*.55,0,x,y,r);
      red.addColorStop(0,'#ffe5b9');red.addColorStop(.22,'#ef4c37');
      red.addColorStop(.53,'#9f0c0d');red.addColorStop(.94,'#420506');red.addColorStop(1,'#772b1b');
      ctx.fillStyle=red;
      ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();
      ctx.fillStyle='#ffeaca';ctx.beginPath();ctx.ellipse(x-r*.4,y-r*.55,1.4,.66,-.66,0,7);ctx.fill();
    }
  }
  const weight={work:12,family:14,friends:11,money:13,home:14,me:10};
  let bend=0, velocity=0, target=0, previous=0, frame=0, snow=[], key='';
  function shape(x) {
    const u=Math.max(0,1-x/122);
    return -68+model.curve(x)+bend*u*u*(3-u)/2;
  }
  function paint(){
    ctx.setTransform(2,0,0,2,300,260);
    ctx.clearRect(-150,-130,300,250);
    ctx.save();
    ctx.lineWidth=3;
    ctx.strokeStyle='#382309';
    ctx.beginPath();
    for(let x=0;x<=130;x+=5)ctx.lineTo(x,shape(x));
    ctx.stroke();
    for (const tip of tips) {
      const slope=Math.atan((shape(tip.x-5)-shape(tip.x+5))/10);
      ctx.save();
      ctx.translate(tip.x,shape(tip.x));
      ctx.scale(-1,1);
      ctx.rotate(tip.angle+slope);
      ctx.drawImage(tip.tex,-2,-32,104,64);
      ctx.restore();
    }
    if(index===0)berries();
    // Корень ветки теряется в хвое позади неё.
    ctx.globalCompositeOperation='destination-in';
    const fade=ctx.createLinearGradient(60,0,122,0);
    fade.addColorStop(0,'#000');fade.addColorStop(1,'#0000');
    ctx.fillStyle=fade;ctx.fillRect(-150,-130,300,250);
    ctx.restore();
    for (const flake of snow) {
      ctx.globalAlpha=Math.min(.97,(flake.life-flake.age)*2.2,flake.age*24);
      ctx.fillStyle=flake.color;
      ctx.beginPath();
      ctx.arc(flake.x,flake.y,flake.r,0,Math.PI*2);
      ctx.fill();
    }
    ctx.globalAlpha=1;
    button.style.setProperty('--bend',bend.toFixed(3)+'%');
  }
  function dust(count) {
    for (let i=0;i<count;i++){
      const x=random()*77-23;
      snow.push({x,y:shape(x)-random()*6,
        vx:random()*88-42,vy:-random()*55,r:.48+random()**2*1.85,
        color:random()<.6?'#fffef7':'#fceac8',age:0,life:.7+random()*.75,gravity:135+random()*130});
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
    snow=snow.filter(f=>f.age<f.life && f.y<116);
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
      frame=0;bend=target;velocity=0;snow=[];
      paint();return;
    }
    if (key && wasLoaded) velocity=62;
    dust(key?Math.round(11+model.snow*.3):6);
    if(!frame){previous=performance.now();frame=requestAnimationFrame(step)}
  }

  paint();
  return {canvas,load};
}
