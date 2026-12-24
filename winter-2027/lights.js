'use strict';

// Координаты ламп и центры стеклянных шаров на исходном снимке tree.webp (1672 × 941).
function mountTreeLights(game, options, spots, getDrag) {
  const photo = game.querySelector('.backdrop');
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  canvas.className = 'tree-lights';
  canvas.setAttribute('aria-hidden','true');
  photo.after(canvas);

  const bulbs = [
    [1060,91,.74],[1118,92,1],[1206,62,.48],[1214,90,.66],[1649,158,1],[1588,195,.72],
    [1218,264,.79],[1213,360,1.1],[1098,365,.87],[915,331,.94],[854,302,.7],[791,371,.6],
    [1375,432,1.09],[1284,421,.64],[1237,445,.96],[1097,582,.53],[846,539,.65],[810,507,1],
    [757,461,.56],[876,633,.74],[892,661,.6],[828,676,.6],[1058,654,1],[1263,651,.54],
    [1371,622,.89],[1416,590,.64],[1455,632,.87],[1631,818,1.1],[1309,804,.64],[1135,845,.49],
    [970,809,.77],[836,746,1],[774,882,.55],[691,868,.9],[648,835,.51],[582,756,.7],
    [418,889,.7],[411,904,.5],[545,914,.6]
  ];
  const logoBall = [1105,253,83];
  const glass = [
    logoBall,[1481,869,128],[1573,717,43],[838,371,34],[688,928,35]
  ];
  // У ссылки на памятку во второй версии свой слой между стеклом и надписью.
  const gold=game.querySelector('.guide-reflections')?.getContext('2d');
  let goldView;
  const bokeh = [
    [116,71,32],[138,51,32],[226,9,32],[258,10,36],[390,42,33],[456,92,33],[571,34,33],
    [267,161,17],[224,207,17],[126,214,9],[370,193,9],[516,295,12],[337,343,9],
    [34,165,30],[64,204,14],[596,144,26],[646,126,42],[525,192,13],[633,240,16],
    [29,442,25],[68,480,13],[47,537,39],[436,474,16],[453,494,10],[399,695,31],
    [280,736,19],[263,770,10],[89,683,18],[58,814,26],[312,866,39],[210,850,14]
  ];

  // Готовим небольшие текстуры света один раз, без размытия всего кадра при каждом обновлении.
  function glow(stops) {
    const tile = document.createElement('canvas');
    tile.width = tile.height = 128;
    const g = tile.getContext('2d');
    const ramp = g.createRadialGradient(64,64,0,64,64,64);
    for (const [position,color] of stops) ramp.addColorStop(position,color);
    g.fillStyle = ramp;
    g.fillRect(0,0,128,128);
    return tile;
  }
  const halo = glow([[0,'#fffbdc'],[.08,'#ffdf8ef0'],[.2,'#ffb5489c'],[.45,'#ff892c45'],[1,'#ff721000']]);
  const ray = glow([[0,'#fffffb'],[.09,'#fff7d2f0'],[.34,'#ffdb99a0'],[1,'#ffb55300']]);
  const blur = glow([[0,'#ffd488dc'],[.53,'#ffcb7cde'],[.71,'#ffbd63dc'],[.85,'#ffaa4354'],[1,'#ffb74600']]);
  const pupil = glow([[0,'#ffffff'],[.18,'#ffeed8'],[.48,'#ffae67ae'],[1,'#ff370000']]);

  const atlas = new Image();
  const textures = new Map();
  function prepareToys(attempt=0) {
    const unit = atlas.naturalWidth/3;
    for (const [i,button] of options.entries()) {
      if (textures.has(button.dataset.key)) continue;
      const tex = document.createElement('canvas');
      tex.width = tex.height = 96;
      const g = tex.getContext('2d');
      g.imageSmoothingQuality = 'high';
      g.drawImage(atlas, i%3*unit,Math.floor(i/3)*unit,unit,unit,0,0,96,96);
      g.globalCompositeOperation='source-atop';
      const glassTint = g.createLinearGradient(0,0,24,96);
      glassTint.addColorStop(0,'rgba(255,147,78,.36)');
      glassTint.addColorStop(.5,'rgba(236,40,12,.27)');
      glassTint.addColorStop(1,'rgba(104,3,0,.46)');
      g.fillStyle = glassTint;
      g.fillRect(0,0,96,96);
      // Тонкий тёплый контур отделяет тёмные игрушки от красного стекла.
      const lit = document.createElement('canvas');
      lit.width = lit.height = 112;
      const rim = lit.getContext('2d');
      rim.shadowColor = '#ffc886';
      rim.shadowBlur = 5;
      rim.drawImage(tex,8,8);
      const texture={tex,lit,cache:new Map()};
      // При открытии локальных файлов браузер может запретить чтение пикселей.
      try {
        texture.pixels=new Uint32Array(g.getImageData(0,0,96,96).data.buffer);
        texture.litPixels=new Uint32Array(rim.getImageData(0,0,112,112).data.buffer);
        // WebKit иногда отдаёт прозрачный кадр сразу после загрузки WebP.
        // Не запоминаем его, повторяем отрисовку только для недостающих иконок.
        if (!texture.pixels.some(Boolean) || !texture.litPixels.some(Boolean)) continue;
      } catch (error) {
        if (error.name!=='SecurityError') throw error;
      }
      textures.set(button.dataset.key,texture);
    }
    if (textures.size<options.length && attempt<5) {
      setTimeout(()=>prepareToys(attempt+1),80*2**attempt);
    }
    requestDraw();
  }
  atlas.onload = async () => {
    await atlas.decode().catch(()=>{});
    prepareToys();
  };
  atlas.src = document.getElementById('toy-atlas').href;

  // Печать на одном шаре под бантом. Берём знак и обе строки названия из
  // того же SVG, что и в шапке. Мелкий дескриптор в этот оттиск не входит.
  // WebKit при обрезке SVG учитывает размер элемента в шапке. Для печати
  // используем его же файл в исходном размере независимо от ширины экрана.
  const logo = new Image(450,155);
  const foil = document.createElement('canvas');
  foil.width=480;
  foil.height=216;
  function prepareFoil() {
    const flat=document.createElement('canvas');
    flat.width=456;
    flat.height=158;
    const ink=flat.getContext('2d');
    const print=foil.getContext('2d');
    if (!ink || !print) return;
    // Чуть утолщаем тонкие штрихи для небольшого размера на телефоне.
    for (const [dx,dy] of [[0,0],[-1,0],[1,0],[0,-1],[0,1]]) {
      ink.drawImage(logo,0,0,111,153,3+dx,3+dy,111,153);
      ink.drawImage(logo,140,0,310,123,143+dx,18+dy,310,123);
    }
    // Проекция по долготе сжимает буквы к краям. Высота и изгиб строк
    // зависят от глубины стекла. Рассчитываем оттиск один раз.
    const arc=Math.asin(.78);
    for (let i=0;i<foil.width;i++) {
      const x=((i+.5)/foil.width*2-1)*.78;
      const z=Math.sqrt(1-x*x);
      const sx=(1+Math.asin(x)/arc)*flat.width/2;
      const h=flat.height*(.78+.22*z);
      print.drawImage(flat,sx-.5,0,1,flat.height,i,108+(z-1)*62-h/2,1,h);
    }
    print.globalCompositeOperation='source-in';
    const gold=print.createLinearGradient(0,30,480,140);
    gold.addColorStop(0,'#b77739');
    gold.addColorStop(.25,'#ffe2a2');
    gold.addColorStop(.44,'#fffae6');
    gold.addColorStop(.7,'#f1c47d');
    gold.addColorStop(.86,'#fff2c9');
    gold.addColorStop(1,'#bb793f');
    print.fillStyle=gold;
    print.fillRect(0,0,foil.width,foil.height);
    requestDraw();
  }

  function stamp(texture,x,y,r,alpha,h=r) {
    ctx.globalAlpha = Math.min(1,alpha);
    ctx.drawImage(texture,x-r,y-h,r*2,h*2);
  }
  function glint(x,y,r,brightness,angle) {
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(angle);
    stamp(ray,0,0,r,brightness,1.5);
    stamp(ray,0,0,1.35,brightness*.9,r*.84);
    ctx.restore();
  }

  // Учитываем object-fit: cover и положение кадра в каждой ориентации.
  let width,height,scale,ox,oy,ratio,portrait,bokehScale,bokehTop;
  let compact,centerX,centerY;
  function layout() {
    const rect = canvas.getBoundingClientRect();
    const img = photo.getBoundingClientRect();
    const css = getComputedStyle(photo);
    const [ax,ay] = css.objectPosition.split(' ').map(v=>
      v==='center' ? .5 : v==='top'||v==='left' ? 0 : v==='bottom'||v==='right' ? 1 : parseFloat(v)/100);
    width = rect.width;
    height = rect.height;
    ratio = Math.min(devicePixelRatio,2,Math.sqrt(2200000/(width*height)));
    const w=Math.round(width*ratio), h=Math.round(height*ratio);
    // Даже присвоение прежнего размера очищает холст, оставляя кадр без бликов.
    if (canvas.width!==w) canvas.width=w;
    if (canvas.height!==h) canvas.height=h;
    scale = Math.max(img.width/1672,img.height/941);
    ox = img.left-rect.left+(img.width-scale*1672)*ax;
    oy = img.top-rect.top+(img.height-scale*941)*ay;
    portrait = img.top-rect.top>1;
    compact = portrait || height<=560;
    centerX = (width*.44-ox)/scale;
    centerY = (height*.51-oy)/scale;
    if (gold && gold.canvas.offsetWidth) {
      const size=Math.round(gold.canvas.offsetWidth*ratio);
      if (gold.canvas.width!==size || gold.canvas.height!==size) {
        gold.canvas.width=gold.canvas.height=size;
      }
      // Оптическую ось направляем на середину трёх веток в текущей раскладке.
      const points=spots.map(spot=>spot.getBoundingClientRect());
      const midX=points.reduce((sum,p)=>sum+p.left+p.width/2,0)/points.length;
      const middle=points[1];
      const midY=middle.top+middle.height*.58;
      goldView={
        x:(midX*.82+(middle.left+middle.width/2)*.18-rect.left-ox)/scale,
        y:(midY-rect.top-oy)/scale,
        depth:(points[2].bottom-points[0].top)*.1/scale
      };
    } else goldView=null;
    if(portrait) {
      const backdrop=getComputedStyle(game);
      bokehScale=ratio*width*parseFloat(backdrop.backgroundSize)/100/1672;
      bokehTop=ratio*parseFloat(backdrop.backgroundPositionY);
    }
    requestDraw();
  }

  const powers = new Float32Array(bulbs.length);
  function illuminate(t) {
    for (let i=0; i<bulbs.length; i++) {
      const [x,y,size] = bulbs[i];
      const cycle = t*(1.55+i%6*.23)+i*2.4;
      const wave = .5+.33*Math.sin(cycle)+.17*Math.sin(cycle*1.51+i);
      const level = powers[i] = wave*wave;
      if (x*scale+ox<-85 || x*scale+ox>width+85 || (portrait && y<155)) continue;
      stamp(halo,x,y,(56+44*level)*size,.06+.56*level);
      stamp(halo,x,y,30*size,.14+.79*level);
      stamp(ray,x,y,(6+level*9)*size,.35+.64*level);
      if (level>.42) glint(x,y,(20+32*level)*size,(level-.42)*1.55,.31*Math.sin(i*8.12+t*.44));
    }
  }
  function background(t) {
    ctx.save();
    // У портретного варианта верхняя часть фона показана отдельным слоем.
    if (portrait) ctx.setTransform(bokehScale,0,0,bokehScale,0,bokehTop);
    bokeh.forEach(([x,y,r],i)=>{
      if (portrait && y>270) return;
      const phase = t*(.68+.09*(i%8))+i*2.14;
      const level = .5+.32*Math.sin(phase)+.18*Math.cos(phase*1.7+i);
      const strength = i<7 ? .85 : .56;
      stamp(halo,x,y,r*(2.8+1.8*level),strength*level*.56);
      stamp(blur,x,y,r*(.88+.25*level),strength*level*level);
    });
    ctx.restore();
  }

  // В каждой точке стекла отражаем направление к зрителю от нормали сферы.
  // Луч пересекает плоскость игрушки. Её края изгибаются сильнее середины.
  function curvedImage(texture,ball,u,v,radius,angle,surface=ball) {
    const source=compact ? texture.lit : texture.tex;
    const pixels=compact ? texture.litPixels : texture.pixels;
    if (!pixels) return source;
    let tile=texture.cache.get(surface);
    const size=Math.min(128,Math.max(32,Math.ceil(2*radius*ball*scale*ratio/16)*16));
    if (!tile || tile.size!==size) {
      const canvas=document.createElement('canvas');
      canvas.width=canvas.height=size;
      const brush=canvas.getContext('2d');
      const frame=brush.createImageData(size,size);
      tile={canvas,brush,frame,size,out:new Uint32Array(frame.data.buffer)};
      texture.cache.set(surface,tile);
    }
    // У неподвижных игрушек меняются только огоньки вокруг отражения.
    const key=[u,v,radius,angle].map(n=>Math.round(n*500)).join('/')+compact;
    if (tile.key===key) return tile.canvas;
    tile.key=key;
    const nz=Math.sqrt(1-u*u-v*v);
    const c=Math.cos(angle),s=Math.sin(angle);
    const half=source.width*.5;
    const focus=half/(2.25*radius);
    const step=radius*2/size;
    const out=tile.out;
    out.fill(0);
    for (let j=0;j<size;j++) {
      const y=v+(j+.5)*step-radius;
      for (let i=0;i<size;i++) {
        const x=u+(i+.5)*step-radius;
        const depth=1-x*x-y*y;
        if (depth<=0) continue;
        const z=Math.sqrt(depth);
        const rx=2*x*z, ry=2*y*z, rz=2*depth-1;
        const dot=u*rx+v*ry+nz*rz;
        const facing=2*nz*dot-rz;
        if (facing<=0) continue;
        const a=(rx-2*u*dot)*focus/facing;
        const b=(ry-2*v*dot)*focus/facing;
        const col=Math.floor(half-a*c-b*s);
        const row=Math.floor(half-a*s+b*c);
        if (col>=0 && col<source.width && row>=0 && row<source.height) {
          out[j*size+i]=pixels[row*source.width+col];
        }
      }
    }
    tile.brush.putImageData(tile.frame,0,0);
    return tile.canvas;
  }

  // Нормаль к сферическому зеркалу делит пополам угол между зрителем и объектом.
  function reflect(ball,toys,t) {
    const [x,y,r]=ball;
    if (x*scale+ox < -r*scale || x*scale+ox > width+r*scale) return;
    ctx.save();
    ctx.translate(x,y);
    ctx.beginPath();
    ctx.arc(0,0,r*.985,0,2*Math.PI);
    ctx.clip();
    // На телефоне виден узкий фрагмент ёлки. Смещаем оптическую ось к центру
    // этого фрагмента, чтобы все три места отражались на разных участках стекла.
    const eyeX=compact ? x*.12+centerX*.88 : x;
    const eyeY=ball===logoBall ? (height*(portrait ? .48 : .45)-oy)/scale
                              : compact ? y*.12+centerY*.88 : y;
    for (const toy of toys) {
      const dx=toy.x-eyeX, dy=toy.y-eyeY;
      const z=compact ? Math.min(width*.23,height*.125)/scale : toy.moving ? 224 : 145;
      const distance=Math.hypot(dx,dy,z);
      const normal=Math.sqrt(2*distance*(distance+z));
      const u=dx/normal;
      // Отражения огибают полосу печати сверху и снизу, сохраняя
      // непрерывное движение при перетаскивании через середину шара.
      const v=ball===logoBall
        ? .65*Math.sqrt(1-u*u)*dy/Math.hypot(dy,height*(portrait ? .043 : .075)/scale)
        : dy/normal;
      const perspective=z/distance;
      const extent=compact ? r*(.34+.12*perspective) : r*(.13+.26*perspective);
      const reflection=curvedImage(toy.image,r,u,v,extent/r,toy.tilt);
      ctx.save();
      ctx.translate(r*u,r*v);
      const intensity=compact ? .70*(toy.moving ? .98 : .84)*(.84+.16*perspective)
                              : (toy.moving ? .78 : .54)*(.32+.68*perspective);
      stamp(halo,0,0,extent*1.45,intensity*.22);
      stamp(reflection,0,0,extent,intensity);
      ctx.restore();
    }
    if (ball===logoBall) {
      ctx.save();
      ctx.globalCompositeOperation='source-over';
      ctx.rotate(-.045);
      ctx.imageSmoothingQuality='high';
      stamp(foil,0,r*.036,r*.74,.94,r*.333);
      ctx.restore();
    }
    for (let i=0; i<bulbs.length; i++) {
      const [bx,by,size] = bulbs[i];
      const dx=bx-x, dy=by-y;
      const d=Math.hypot(dx,dy);
      if (d>325 || d<r) continue;
      const strength = powers[i]*size*(1-d/425);
      const u=dx/d*r*.86, v=dy/d*r*.86;
      stamp(halo,u,v,r*.18,.6*strength);
      stamp(pupil,u,v,r*(.044+.038*strength),.08+1.4*strength);
    }
    // На красном стекле загораются уже существующие белые блики.
    const peak = (.5+.5*Math.sin(t*1.68+x))**5;
    const sx=r*(-.52+.05*Math.sin(t*1.68+x)), sy=-r*.32;
    stamp(pupil,sx,sy,r*.29,.08+peak*.6);
    if (r>50) glint(sx,sy,r*.48,peak*.74,t*.18);
    stamp(pupil,r*.42,-r*.4,r*.11,.24+peak*.62);
    ctx.restore();
  }

  function reflectGuide(toys) {
    // Свечение и покачивание работают в CSS. Неподвижные отражения можно оставить на холсте.
    const last=goldView.toys;
    if (last && last.length===toys.length && toys.every((toy,i)=>{
      const prev=last[i];
      return toy.image===prev.image && toy.moving===prev.moving &&
        toy.x===prev.x && toy.y===prev.y && toy.tilt===prev.tilt;
    })) return;
    goldView.toys=toys;
    const size=gold.canvas.width;
    const r=size/2;
    gold.clearRect(0,0,size,size);
    for (const toy of toys) {
      const dx=toy.x-goldView.x, dy=toy.y-goldView.y;
      // Сдвигаем отражения к ободку, оставляя плавный переход через оптическую ось.
      const d=Math.hypot(dx,dy,goldView.depth*.45);
      // На узком экране шар висит слева от игрушек. Отводим верхнее отражение от блика.
      const u=(portrait ? -.87 : .87)*dx/d, v=.87*dy/d;
      const extent=toy.moving ? .28 : .255;
      // Смягчаем кривизну у ободка, чтобы силуэты оставались узнаваемыми.
      const image=curvedImage(toy.image,r/(scale*ratio),u*.72,v*.72,extent,toy.tilt,gold);
      gold.globalAlpha=toy.moving ? .78 : .67;
      // У края шара изображение сжимается вдоль радиуса.
      const angle=Math.atan2(v,u);
      gold.save();
      gold.translate(r*(1+u),r*(1+v));
      gold.rotate(angle);
      gold.scale(.82,1);
      gold.rotate(-angle);
      gold.drawImage(image,-r*extent,-r*extent,size*extent,size*extent);
      gold.restore();
    }
  }

  function reflections(t) {
    const drag = getDrag();
    const toys = [];
    let box;
    function collect(key,node,moving) {
      const image=textures.get(key);
      if (!image || !node) return;
      box ??= canvas.getBoundingClientRect();
      const rect=node.getBoundingClientRect();
      if (!rect.width) return;
      const style=getComputedStyle(node);
      const matrix=style.transform==='none' ? null : new DOMMatrixReadOnly(style.transform);
      const tilt=(matrix ? Math.atan2(matrix.b,matrix.a) : 0)+(parseFloat(style.rotate)||0)*Math.PI/180;
      toys.push({image,moving,tilt,x:(rect.x-box.x+rect.width/2-ox)/scale,y:(rect.y-box.y+rect.height/2-oy)/scale});
    }
    for (const spot of spots) {
      const key=spot.dataset.key;
      if (key && !(drag?.ghost && drag.key===key)) collect(key,spot.querySelector('.toy'),false);
    }
    game.querySelectorAll('.flying').forEach(icon=>collect(icon.dataset.key,icon,true));
    if (drag?.ghost) collect(drag.key,drag.ghost,true);
    if (goldView) reflectGuide(toys);
    for (const ball of glass) reflect(ball,toys,t);
    // В рифлёном золоте огни вытягиваются вдоль граней.
    for (const [x,y,r] of [[1587,80,69],[1275,898,79],[665,587,51]]) {
      for (let i=-2;i<=2;i++) {
        const light=(.5+.5*Math.cos(t*1.65+x+i*.93))**4;
        stamp(ray,x+i*r*.18,y-r*.15,r*.075,light*.74,r*.55);
      }
    }
  }

  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let frame=0, last=-100, inView=true;
  let pausedAt=0, pausedTime=0, resumeTimer;
  const touchScreen=matchMedia('(pointer:coarse)');
  function resume() {
    if (!pausedAt) return;
    clearTimeout(resumeTimer);
    pausedTime+=performance.now()-pausedAt;
    pausedAt=0;
    requestDraw();
  }
  // Во время прокрутки оставляем последний кадр на экране. При касании
  // игрушки сразу продолжаем с того же момента, без скачка яркости.
  window.addEventListener('scroll',()=>{
    if (!inView || !touchScreen.matches || getDrag()?.ghost || reduce.matches) return;
    if (!pausedAt) pausedAt=performance.now();
    clearTimeout(resumeTimer);
    resumeTimer=setTimeout(resume,125);
  },{passive:true});
  game.addEventListener('pointerdown',resume,{capture:true,passive:true});
  function requestDraw() {
    if (!frame && inView && !document.hidden) frame=requestAnimationFrame(draw);
  }
  function draw(now) {
    frame=0;
    if (!inView || document.hidden || pausedAt) return;
    // Если анимация отключена, обновляем только статичный свет и отражение выбора.
    if (!reduce.matches) {
      requestDraw();
      if (!getDrag()?.ghost && now-last<32) return;
    }
    last=now;
    const t=reduce.matches ? 1.5 : (now-pausedTime)/1000;
    ctx.resetTransform();
    ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.setTransform(ratio*scale,0,0,ratio*scale,ratio*ox,ratio*oy);
    ctx.globalCompositeOperation='lighter';
    background(t);
    illuminate(t);
    reflections(t);
  }
  const resize = new ResizeObserver(layout);
  resize.observe(game);
  resize.observe(photo);
  if (gold) resize.observe(gold.canvas);
  new IntersectionObserver(([entry])=>{
    inView=entry.isIntersecting;
    requestDraw();
  }).observe(game);
  const change=new MutationObserver(requestDraw);
  for (const spot of spots) change.observe(spot,{attributes:true,attributeFilter:['data-key']});
  window.addEventListener('pointermove',()=>{if (reduce.matches && getDrag()?.ghost) requestDraw()},{passive:true});
  game.addEventListener('lostpointercapture',requestDraw);
  reduce.addEventListener('change',requestDraw);
  document.addEventListener('visibilitychange',requestDraw);
  window.addEventListener('pageshow',e=>{
    if (!e.persisted) return;
    cancelAnimationFrame(frame);
    frame=0;
    layout();
  });
  logo.onload=prepareFoil;
  logo.src=game.querySelector('.game-logo img').src;
  layout();
}
