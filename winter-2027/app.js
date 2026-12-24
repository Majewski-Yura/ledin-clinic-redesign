'use strict';
const asset = name => 'assets/' + name;
const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const campaign = window.campaign || {};
const header = $('header');
const game = $('#game');
writeOrbit($('.project-orbit'),72,56);
const track = $('.marquee-track');
for (const item of [...track.children]) {
  const repeat = item.cloneNode(true);
  repeat.setAttribute('aria-hidden','true');
  track.append(repeat);
}
// Адресная строка меняет высоту окна прямо под пальцем. Сохраняем
// начальный размер игры до поворота телефона или изменения ширины.
let layoutWidth=0;
function sizeGame() {
  if (layoutWidth===innerWidth && matchMedia('(pointer:coarse)').matches) return;
  layoutWidth=innerWidth;
  game.style.setProperty('--game-height',innerHeight+'px');
  game.classList.toggle('compact',innerHeight<=680);
  game.classList.toggle('short',innerHeight<=720);
  game.classList.toggle('low',innerHeight<=650);
}
sizeGame();
window.addEventListener('resize',sizeGame);
let gameBottom=game.offsetHeight;
function onScroll(){
  header.classList.toggle('scrolled',scrollY>=gameBottom-1);
}
window.addEventListener('scroll',onScroll,{passive:true});
new ResizeObserver(()=>{
  gameBottom=game.offsetHeight;
  onScroll();
}).observe(game);
onScroll();
const menu = $('.menu');
function toggleMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
  $('#navigation').classList.toggle('active', open);
}
menu.onclick = () => {
  const open = menu.getAttribute('aria-expanded') === 'false';
  toggleMenu(open);
  if (open) $('#navigation a').focus({preventScroll:true});
};
document.addEventListener('click', e => { if (!menu.contains(e.target)) toggleMenu(false) });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    toggleMenu(false);
    menu.focus();
  }
});
document.addEventListener('focusin', e => {
  if (!$('header').contains(e.target)) toggleMenu(false);
});

// Номер места фиксирован. Любую ветку можно заполнить первой.
const options = $$('.option');
const labels = Object.fromEntries(options.map(el => [el.dataset.key,el.textContent]));
const spots = $$('.spot');
const tip = $('#tip');
const results = $('.results');
const choices = $('.choices');
const play = $('.play');
const improve = $('#improve');
const verdict = $('#verdict');
let order = [null,null,null];
let selected = null;
let selectedPlace = -1;
let drag = null;

function ornament(key) {
  const icon = document.createElement('span');
  icon.className = 'toy ' + key;
  icon.setAttribute('aria-hidden','true');
  return icon;
}
function renderGame(hint='') {
  const count = order.filter(Boolean).length;
  for (const button of options) {
    const key = button.dataset.key;
    const rank = order.indexOf(key)+1;
    button.dataset.rank = rank || '';
    button.setAttribute('aria-pressed', String(key===selected));
    button.setAttribute('aria-label', labels[key] + (rank ? ', на ёлке, место '+rank+'. Нажми, чтобы снять.' : ', выбрать игрушку'));
  }
  spots.forEach((spot,index)=>{
    const key = order[index];
    const number = index+1;
    spot.disabled = !results.hidden;
    spot.setAttribute('aria-label','Место '+number+(key ? ', '+labels[key] : ', свободно'));
    spot.setAttribute('aria-pressed',String(index===selectedPlace));
    if ((spot.dataset.key||null) === key && spot.childElementCount) return;
    spot.dataset.key = key||'';
    const mark = document.createElement('span');
    mark.className = 'number';
    mark.textContent = number;
    spot.replaceChildren(branches[index].element,mark);
    branches[index].load(key,key?130:0);
    if (key) spot.append(ornament(key));
  });
  game.classList.toggle('choosing',!!selected);
  $('#count').textContent = count;
  $('#finish').classList.toggle('ready',count===3 && results.hidden);
  $$('.bars i').forEach((bar,i)=>bar.classList.toggle('filled',i<count));
  $('.reset').hidden = !count && !selected && selectedPlace<0;
  tip.textContent = hint;
}
function clearChoice() {
  selected = null;
  selectedPlace = -1;
}
// Вибрация доступна не на всех телефонах. Отказ браузера не прерывает игру.
function pulse(duration) {
  if (typeof navigator.vibrate!=='function' || document.hidden) return;
  try { navigator.vibrate(duration) } catch {}
}
function place(key,index,kind) {
  flights.get(key)?.cancel();
  const prev = order.indexOf(key);
  if (prev !== -1) order[prev] = order[index];
  order[index] = key;
  clearChoice();
  renderGame();
  if (kind==='touch' || kind==='pen') pulse(24);
  if(!motionPreference.matches) {
    const flare=document.createElement('span');
    flare.className='placed-light';
    flare.setAttribute('aria-hidden','true');
    spots[index].append(flare);
    const light=flare.animate([
      {opacity:0,transform:'scale(.7)'},
      {opacity:.94,transform:'scale(.98)',offset:.36},
      {opacity:0,transform:'scale(1.32)'}
    ],{duration:470,easing:'ease-out'});
    light.onfinish=light.oncancel=()=>flare.remove();
  }
}
function unhang(index) {
  order[index] = null;
  clearChoice();
  renderGame();
}
function reset() {
  order = [null,null,null];
  clearChoice();
  renderGame();
}
const flights=new Map();
function returnToys() {
  if (motionPreference.matches) return;
  const origin=game.getBoundingClientRect();
  const routes=spots.flatMap((spot,i)=>{
    const key=order[i];
    if (!key) return [];
    const home=options.find(b=>b.dataset.key===key);
    return [{key,home,start:spot.querySelector('.toy').getBoundingClientRect(),end:home.querySelector('.toy').getBoundingClientRect()}];
  });
  routes.forEach(({key,home,start,end},index)=>{
    const icon=ornament(key);
    icon.dataset.key=key;
    icon.classList.add('flying');
    const x=start.x-origin.x+start.width/2;
    const y=start.y-origin.y+start.height/2;
    const dx=end.x-origin.x+end.width/2-x;
    const dy=end.y-origin.y+end.height/2-y;
    const arc=Math.min(110,Math.max(42,Math.hypot(dx,dy)*.2));
    Object.assign(icon.style,{left:(x-start.width/2)+'px',top:(y-start.width/2)+'px',width:start.width+'px'});
    home.classList.add('returning');
    game.append(icon);
    const frames=Array.from({length:26},(_,i)=>{
      const t=i/25, wave=4*t*(1-t);
      const offsetX=t*dx+wave*(index-1)*25, offsetY=t*dy-wave*arc;
      const size=1-t*(1-end.width/start.width);
      return {transform:'translate('+offsetX+'px,'+offsetY+'px) rotate('+(-18*Math.sin(2*Math.PI*t))+'deg) scale('+size+')'};
    });
    const flight=icon.animate(frames,{duration:625,delay:index*80,easing:'cubic-bezier(.4,0,.19,1)',fill:'both'});
    flights.set(key,flight);
    flight.onfinish=flight.oncancel=()=>{
      icon.remove();
      if (flights.get(key)!==flight) return;
      flights.delete(key);
      home.classList.remove('returning');
    };
  });
}
$('.reset').onclick = () => {returnToys();reset()};
// Chrome может не отправить click сразу после быстрого движения пальца.
for (const button of $$('.controls button')) {
  let start;
  button.addEventListener('touchstart',e=>{
    start=e.touches.length===1 ? e.touches[0] : null;
  },{passive:true});
  button.addEventListener('touchcancel',()=>{start=null});
  button.addEventListener('touchend',e=>{
    const end=e.changedTouches[0];
    if(!start || e.touches.length || Math.hypot(end.clientX-start.clientX,end.clientY-start.clientY)>12) return;
    start=null;
    if(e.cancelable && button.contains(document.elementFromPoint(end.clientX,end.clientY))){
      e.preventDefault();
      button.click();
    }
  },{passive:false});
}
function tap(button,kind) {
  const key = button.dataset.key;
  const index = spots.indexOf(button);
  if (index >= 0) {
    if (selected) return place(selected,index,kind);
    if (key) return unhang(index);
    selectedPlace = selectedPlace===index ? -1 : index;
    renderGame(selectedPlace<0 ? '' : 'Выбери игрушку для места № '+(index+1)+'.');
  } else {
    if (selectedPlace >= 0) return place(key,selectedPlace,kind);
    if (order.includes(key)) return unhang(order.indexOf(key));
    selected = selected===key ? null : key;
    renderGame(selected ? 'Теперь нажми на нужный круг на ёлке.' : '');
  }
}

// Лёгкий толчок за край. Точка подвеса остаётся на месте.
const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
const branches=[];
const swings = new WeakMap();
let previousX;
function swing(e) {
  const button=e.currentTarget;
  const toy=button.querySelector('.toy');
  if (!toy || drag || e.buttons || e.pointerType==='touch' || motionPreference.matches) return;
  const rect=button.getBoundingClientRect();
  const mid=rect.left+rect.width/2;
  // При быстром входе курсор может оказаться сразу в середине кнопки.
  const from=(previousX!=null && (previousX<rect.left || previousX>rect.right)) ? previousX : e.clientX;
  const push=(from<mid ? -1 : 1) * (button.matches('.option') ? 22 : 17);
  const frames=Array.from({length:55},(_,i)=>{
    const t=i/54;
    const angle=push*Math.exp(-3.5*t)*Math.sin(5*Math.PI*t);
    return {rotate:angle+'deg'};
  });
  swings.get(toy)?.cancel();
  const animation=toy.animate(frames,{duration:1120});
  swings.set(toy,animation);
}

// Принимаем игрушку, если она перекрывает круг. При пересечении зон выбираем ближайшую.
function nearest(x,y) {
  let closest = -1;
  let distance = Infinity;
  spots.forEach((spot,i) => {
    const box=spot.getBoundingClientRect();
    const d=Math.hypot(x-box.left-box.width/2,y-box.top-box.height/2);
    const radius=box.width/2;
    const catchRadius=Math.max(86, radius*2.55);
    const reach=catchRadius+(drag?.over===i ? .3*radius : 0);
    if (d<reach && d<distance) { closest=i; distance=d }
  });
  return closest;
}
function move(e) {
  if (e.pointerType==='mouse') previousX=e.clientX;
  if (!drag || drag.id!==e.pointerId || !drag.key) return;

  if (!drag.ghost) {
    if (Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6) return;
    clearChoice();
    renderGame();
    drag.ghost = ornament(drag.key);
    drag.ghost.classList.add('ghost');
    document.body.append(drag.ghost);

    drag.source.classList.add('lifting');
    const sourceIndex=spots.indexOf(drag.source);
    if (sourceIndex>=0) branches[sourceIndex].load('');
    game.classList.add('dragging');
  }
  const index=$('.tiles').contains(document.elementFromPoint(e.clientX,e.clientY)) ? -1 : nearest(e.clientX,e.clientY);
  if(index>=0 && index!==drag.over && (drag.kind==='touch'||drag.kind==='pen')){
    const now=performance.now();
    if (drag.lastPulse==null || now-drag.lastPulse>100) {
      pulse(10);
      drag.lastPulse=now;
    }
  }
  drag.over=index;
  drag.ghost.classList.toggle('caught',index>=0);
  drag.ghost.style.left=e.clientX+'px';
  drag.ghost.style.top=e.clientY+'px';
  spots.forEach((node,i)=>node.classList.toggle('over', i===index));
}
function stopDrag() {
  if (!drag) return;
  const current = drag;
  drag=null;
  current.ghost?.remove();
  current.source.classList.remove('lifting');
  const sourceIndex=spots.indexOf(current.source);
  if (sourceIndex>=0) branches[sourceIndex].load(order[sourceIndex],90);
  game.classList.remove('dragging');
  spots.forEach(node=>node.classList.remove('over'));
  if(current.source.hasPointerCapture(current.id)) current.source.releasePointerCapture(current.id);
}

let ignoreClickUntil=0;
function release(e) {
  if (!drag || drag.id!==e.pointerId) return;
  const {key,ghost,source,x,y,kind} = drag;
  // Проверяем саму точку отпускания, даже если браузер пропустил все pointermove.
  const moved=ghost || Math.hypot(e.clientX-x,e.clientY-y)>=6;
  const target=document.elementFromPoint(e.clientX,e.clientY);
  const overTray=$('.tiles').contains(target);
  const index=key && moved && !overTray ? nearest(e.clientX,e.clientY) : -1;
  ignoreClickUntil=performance.now()+500;
  stopDrag();
  if (!key || !moved) {
    if (source.contains(target)) tap(source,kind);
    return;
  }
  if (index>=0) {
    place(key,index,kind);
    if (!motionPreference.matches) {
      const slot=spots[index];
      const box=slot.getBoundingClientRect();
      const dx=e.clientX-box.left-box.width/2;
      const dy=e.clientY-box.top-box.height/2;
      const duration=140+Math.min(155,Math.hypot(dx,dy));
      slot.querySelector('.toy').animate([
        {translate:dx+'px '+dy+'px'},
        {translate:'0px 0px'}
      ],{duration,easing:'cubic-bezier(.24,.68,.26,1)'});
    }
  }
  else if (source.matches('.spot') && overTray) unhang(spots.indexOf(source));
  else if (source.contains(target) && (!ghost || Math.hypot(e.clientX-x,e.clientY-y)<18)) tap(source,kind);
  else renderGame('Перетащи игрушку в один из пунктирных кругов.');
}
for(const button of [...options,...spots]){
  button.addEventListener('pointerenter',swing);
  button.addEventListener('pointerdown',e=>{
    if ((!e.isPrimary && drag) || e.button!==0 || !results.hidden) return;
    if (drag) stopDrag();
    flights.get(button.dataset.key)?.cancel();
    ignoreClickUntil=0;
    drag={source:button,key:button.dataset.key,x:e.clientX,y:e.clientY,id:e.pointerId,kind:e.pointerType};
    const toy=button.querySelector('.toy');
    if (toy) swings.get(toy)?.cancel();
    // На случай потери захвата события обрабатываются и на уровне окна.
    try { button.setPointerCapture(e.pointerId) } catch {}
  });
  button.addEventListener('dragstart',e=>e.preventDefault());
  button.addEventListener('contextmenu',e=>e.preventDefault());
  button.addEventListener('keydown',()=>{ignoreClickUntil=0});
  button.addEventListener('click',e=>{
    // После pointerup браузер может отправить click на исходную кнопку или на саму ветку.
    // Настоящий следующий клик начинается с pointerdown. Клавиатура работает через click.
    if (performance.now()<ignoreClickUntil && (e.isTrusted || e.detail || e.pointerType)) return;
    tap(button,e.pointerType);
  });
}
window.addEventListener('pointermove',move,{capture:true,passive:true});
window.addEventListener('pointerup',release,true);
// В некоторых встроенных браузерах после потери захвата приходит только mouseup.
window.addEventListener('mouseup',e=>{
  if (drag?.kind==='mouse' && e.button===0) release({pointerId:drag.id,clientX:e.clientX,clientY:e.clientY});
},true);
window.addEventListener('pointercancel',e=>{if (drag?.id===e.pointerId) stopDrag()},true);
window.addEventListener('blur',stopDrag);
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && (selected || selectedPlace!==-1 || drag)){
    stopDrag();clearChoice();renderGame();
  }
});
const questionLines=['Кто у тебя первый','в списке на 2027?'];
const question=$('#question');
function beginGame() {
  const opening=!motionPreference.matches && (!location.hash || location.hash==='#game') && scrollY<44;
  let safety,pause;
  function showBoard() {
    if (!game.classList.contains('opening')) return;
    clearTimeout(safety);clearTimeout(pause);
    game.classList.remove('opening');
    game.classList.add('unfold');
    window.setTimeout(()=>game.classList.remove('unfold'),1080);
  }
  writeHeading(question,questionLines,opening?motionPreference:{matches:true},()=>{
    if (game.classList.contains('opening')) pause=setTimeout(showBoard,1120);
  });
  if (!opening) return;
  // Исходные размеры всех элементов сохранены. При появлении блока вёрстка не прыгает.
  const zone=game.getBoundingClientRect();
  const title=question.getBoundingClientRect();
  const center=Math.min(zone.height,innerHeight)/2;
  const small=zone.width<=740;
  const maxWidth=Math.min(zone.width*(small ? .95 : .67),innerHeight*1.25,1180);
  const scale=Math.max(1.04,maxWidth/title.width);
  game.style.setProperty('--title-x',(zone.width/2-title.width/2-(title.left-zone.left))+'px');
  game.style.setProperty('--title-y',(center-title.height/2-(title.top-zone.top))+'px');
  game.style.setProperty('--title-scale',scale.toFixed(4));
  game.classList.add('opening');
  safety=window.setTimeout(showBoard,5400);
  game.addEventListener('pointerdown',showBoard,{once:true});
  function resized() {
    if (!game.classList.contains('opening')) return;
    if (Math.abs(innerWidth-zone.width)>32) showBoard();
  }
  window.addEventListener('resize',resized,{once:true});
  window.addEventListener('keydown',showBoard,{once:true});
  const revealOnScroll=()=>{
    if (window.scrollY>60) showBoard();
    if (!game.classList.contains('opening')) window.removeEventListener('scroll',revealOnScroll);
  };
  window.addEventListener('scroll',revealOnScroll,{passive:true});
}
function startWhenReady(){
  window.winterStarted=true;
  const loader=$('#winter-loader');
  const noIntro=motionPreference.matches || (location.hash && location.hash!=='#game');
  // Хвою готовим по одной ветке за кадр после первого показа загрузчика.
  const builds=spots.map((spot,i)=>()=>{ branches[i]=makeBranch(spot,i,motionPreference); });
  const fir=$('.guide-fir');
  if(fir)builds.push(()=>fir.append(makeBranch(fir,1,motionPreference).element));
  function buildNext(){
    if(!builds.length)return;
    const build=builds.shift();
    build();
    if(builds.length)requestAnimationFrame(buildNext);
  }
  let started=false;
  function start(){
    if(started)return;
    started=true;
    // При пропуске заставки сразу завершаем оставшиеся ветки.
    for(const build of builds)build();
    builds.length=0;
    renderGame();
    beginGame();
    document.documentElement.classList.remove('preparing');
    mountTreeLights(game, options, spots, () => drag);
    if(noIntro) loader.remove();
    else setTimeout(()=>loader.remove(),520);
  }
  if(noIntro) return start();
  requestAnimationFrame(()=>requestAnimationFrame(buildNext));
  const fontReady=Promise.all(['16px Montserrat','32px "Tenor Sans"'].map(name=>document.fonts.load(name,'Ледин Клиника')));
  const toys=new Image();
  toys.src=$('#toy-atlas').href;
  const ready=Promise.allSettled([fontReady,$('.backdrop').decode(),toys.decode(),$('.game-logo img').decode()]);
  const minimum=Math.max(0,1600-(performance.now()-Number(loader.dataset.start)));
  let skip;
  const introTime=new Promise(resolve=>{skip=resolve;setTimeout(resolve,minimum)});
  loader.addEventListener('pointerdown',skip,{once:true});
  window.addEventListener('keydown',skip,{once:true});
  Promise.all([ready,introTime]).then(start);
  // На медленном соединении игра доступна даже при ошибке загрузки изображения.
  setTimeout(start,7200);
}
startWhenReady();


function focusPanel(el) {
  el.focus({preventScroll:true});
  const panel = $('.panel').getBoundingClientRect();
  if (panel.top<0 || panel.bottom > innerHeight) $('.panel').scrollIntoView({block:'start'});
}
function showResults() {
  const position = order.indexOf('me');
  const first = position === 0;
  const missing = position === -1;
  const lines=first ? ['Первое место твоё.','Так и должно быть'] :
    missing ? ['😞, тебя в списке нет.'] : ['Ты в тройке.'];
  if (verdict.getAttribute('aria-label')!==lines.join(' ')) writeHeading(verdict,lines,motionPreference);
  $('#next-step').textContent = first ? '' : missing ?
    'Бывает. Поправим одним нажатием' : 'Поднимем на ступеньку выше?';
  $('#next-step').hidden = first;
  $('#improve span').textContent = first ? 'Получить памятку' : missing ? 'Добавить меня первым' : 'Поднять';
  $('.ranking').replaceChildren(...order.map(key => {
    const li = document.createElement('li');
    const img = ornament(key);
    li.append(img, labels[key]);
    li.classList.toggle('you', key === 'me');
    return li;
  }));
  choices.hidden = true;
  play.hidden = true;
  game.classList.add('completed');
  results.hidden = false;
  clearChoice();renderGame();
  $('#game').setAttribute('aria-labelledby', 'verdict');
  focusPanel(verdict);
}
$('#finish').onclick = () => {
  if (order.includes(null)) {
    tip.textContent = ['Размести три игрушки в кругах на ёлке.', 'Повесь ещё две игрушки.', 'Повесь ещё одну игрушку.'][order.filter(Boolean).length];
    return;
  }
  showResults();
};
improve.onclick = () => {
  const i = order.indexOf('me');
  if (i === 0) return openGuide();
  if (i === -1) order = ['me',...order.slice(0,2)];
  else [order[i-1],order[i]] = [order[i], order[i-1]];
  showResults();
};
$('.again').onclick = () => {
  play.hidden = false;
  game.classList.remove('completed');
  choices.hidden = false;
  results.hidden = true;
  verdict.removeAttribute('aria-label');
  reset();
  writeHeading(question,questionLines,{matches:true});
  $('#game').setAttribute('aria-labelledby','question');
  focusPanel(options[0]);
};

const mobileGallery = matchMedia('(max-width:900px), (max-height:560px) and (orientation:landscape), (pointer:coarse)');

// Галерея и карточки используют один и тот же жест. У каждого окна своя
// лента, текущий индекс и анимация, которую можно подхватить пальцем.
function mountViewer(dialog,stage,strip,buttons,createSlide,selectSlide) {
  const slides = [];
  let current = 0, swipe = null, glide = null;
  let pullY = 0, pullFrame = 0, dismissing = false;

  function showSlide(index) {
    const count = buttons.length;
    current = (index + count) % count;
    if (!slides.length) {
      buttons.forEach((button,i)=>{
        const slide=createSlide(button,i);
        strip.append(slide);
        slides.push(slide);
      });
    }
    const half = Math.floor(count / 2);
    slides.forEach((slide,i)=>{
      const offset = (i - current + count + half) % count - half;
      slide.style.transform = 'translate3d(' + offset * 100 + '%,0,0)';
      slide.inert = i!==current;
    });
    selectSlide(slides[current],current);
  }

  const slideX = x => 'translate3d(' + x + 'px,0,0)';
  function interruptGlide() {
    // Если палец снова коснулся экрана, продолжаем от видимой позиции снимка.
    const transform = getComputedStyle(strip).transform;
    const x = transform==='none' ? 0 : new DOMMatrixReadOnly(transform).m41;
    glide?.cancel();
    glide = null;
    return x;
  }
  function changeSlide(delta, offset) {
    if (offset===undefined) {
      if (swipe || dismissing) return;
      offset=interruptGlide();
    }
    const width = stage.getBoundingClientRect().width;
    const start = Math.max(-2*width,Math.min(2*width,offset + delta * width));
    if (delta) showSlide(current + delta);
    strip.style.transform = '';
    if (!mobileGallery.matches || motionPreference.matches || Math.abs(start)<1) return;
    glide = strip.animate([{transform:slideX(start)}, {transform:slideX(0)}], {
      duration:Math.min(340,155 + Math.abs(start)*.48),
      easing:'cubic-bezier(.2,.75,.25,1)'
    });
  }
  // Сдвигаем окно целиком, чтобы подпись и кнопки оставались рядом с фотографией.
  function moveDialog(y) {
    pullY = Math.max(0,y);
    dialog.style.translate = pullY ? '0 '+pullY+'px' : '';
    dialog.style.setProperty('--veil', String(Math.max(0,1-pullY/(innerHeight*.6))));
  }
  function settleDialog(close) {
    cancelAnimationFrame(pullFrame);
    dismissing = close;
    const from = pullY, to = close ? (innerHeight + dialog.offsetHeight)/2 + 32 : 0;
    const start = performance.now();
    function frame(now) {
      const t = motionPreference.matches ? 1 : Math.max(0,Math.min(1,(now-start)/250));
      const progress = close ? t*(.6+.4*t) : 1-(1-t)**3;
      moveDialog(from + (to-from)*progress);
      if (t<1) pullFrame = requestAnimationFrame(frame);
      else if (close && dialog.open) dialog.close();
    }
    frame(start);
  }
  function resetMotion() {
    swipe = null;
    cancelAnimationFrame(pullFrame);
    dismissing = false;
    moveDialog(0);
    glide?.cancel();
    glide = null;
    strip.style.transform = '';
  }
  buttons.forEach((btn,index) => {
    btn.setAttribute('aria-haspopup','dialog');
    btn.onclick = () => {
      resetMotion();
      showSlide(index);
      dialog.showModal();
      slides[current].scrollTop=0;
    };
  });
  dialog.addEventListener('click',e=>{
    const control=e.target.closest('.slide-controls button,.profile-image button');
    if (control) changeSlide(control.matches('.previous,.slide-controls button:first-child') ? -1 : 1);
  });
  dialog.addEventListener('keydown',e => {
    if (e.target.closest('video')) return;
    if (e.key==='ArrowLeft') changeSlide(-1);
    if (e.key==='ArrowRight') changeSlide(1);
  });
  dialog.addEventListener('close',resetMotion);
  new ResizeObserver(()=>{
    if (!dismissing && (swipe || pullY || glide?.playState==='running')) resetMotion();
  }).observe(stage);

  stage.addEventListener('pointerdown',e=>{
    if (!e.isPrimary || e.button!==0 || !mobileGallery.matches || dismissing) return;
    if (e.target.closest('a,button,video')) return;
    const offset = interruptGlide();
    const {width,height} = stage.getBoundingClientRect();
    swipe = {scrollTop:slides[current].scrollTop, id:e.pointerId, x:e.clientX, y:e.clientY, width, height, offset, position:offset,
      last:0, lastTime:e.timeStamp, velocity:0, axis:null};
    strip.style.transform = slideX(offset);
    stage.setPointerCapture(e.pointerId);
  });
  function followFinger(e) {
    const s = swipe;
    if (!s || e.pointerId!==s.id) return;
    const dx=e.clientX-s.x, dy=e.clientY-s.y;
    if (!s.axis) {
      if (Math.max(Math.abs(dx),Math.abs(dy))<6) return;
      s.axis=Math.abs(dy)>Math.abs(dx) ? 'y' : 'x';
      if (s.axis==='y') {
        // Если перехватили ещё листающийся кадр, доводим его до центра.
        changeSlide(0,s.offset);
        // В длинной биографии сначала прокручиваем текст до начала.
        if (s.scrollTop>0 || (dy<0 && !pullY)) {
          swipe=null;
          return;
        }
        cancelAnimationFrame(pullFrame);
        s.fromY=pullY;
      }
    }
    const distance=s.axis==='y' ? dy : dx;
    const elapsed=e.timeStamp-s.lastTime;
    if (elapsed>0 && distance!==s.last) {
      s.velocity=(distance-s.last)/elapsed;
      s.last=distance;
      s.lastTime=e.timeStamp;
    }
    if (s.axis==='y') return moveDialog(s.fromY+dy);
    s.position=Math.max(-2*s.width,Math.min(2*s.width,s.offset+dx));
    strip.style.transform=slideX(s.position);
  }
  stage.addEventListener('pointermove',followFinger);
  // Браузер может принять быстрый взмах за инерционную прокрутку и поглотить
  // следующий тап по миниатюре. Масштабирование двумя пальцами оставляем браузеру.
  stage.addEventListener('touchmove',e=>{
    if (!swipe || e.touches.length!==1 || !e.cancelable) return;
    const touch=e.touches[0];
    const dy=touch.clientY-swipe.y;
    if (!swipe.axis && Math.abs(dy)>Math.abs(touch.clientX-swipe.x) && (dy<0 || swipe.scrollTop>0)) return;
    e.preventDefault();
  },{passive:false});
  stage.addEventListener('pointerup',e=>{
    followFinger(e);
    const s=swipe;
    if (!s || e.pointerId!==s.id) return;
    swipe=null;
    if (s.axis==='y') {
      const flick=e.timeStamp-s.lastTime<90 && Math.abs(s.velocity)>.55;
      const far=pullY>=Math.min(115,Math.max(60,s.height*.26));
      return settleDialog(flick ? s.velocity>0 && pullY>30 : far);
    }
    // Направление задаёт текущий жест, даже если предыдущий переход ещё шёл.
    const dx=e.clientX-s.x;
    const far = Math.abs(dx)>=Math.min(s.width*.23,100);
    const quick = Math.abs(dx)>18 && e.timeStamp-s.lastTime<90 && Math.abs(s.velocity)>.52;
    const flip = s.axis==='x' && (quick ? s.velocity*dx>0 : far);
    changeSlide(flip ? -Math.sign(dx) : 0,s.position);
  });
  function cancelSwipe(e) {
    const s=swipe;
    if (s?.id!==e.pointerId) return;
    swipe=null;
    if (s.axis==='y') settleDialog(false);
    else changeSlide(0,s.position);
  }
  stage.addEventListener('pointercancel',cancelSwipe);
  stage.addEventListener('lostpointercapture',cancelSwipe);
}

const galleryPhotos = $$('.gallery button');
mountViewer($('#gallery-view'),$('.gallery-stage'),$('.gallery-strip'),galleryPhotos,button=>{
  const img = new Image();
  img.alt = '';
  img.draggable = false;
  img.src = button.querySelector('img').src;
  return img;
},(img,index)=>{
  $('#interior')?.removeAttribute('id');
  img.id='interior';
  $('#room-name').textContent = galleryPhotos[index].textContent;
  $('.slide-controls span').textContent = (index+1)+' / '+galleryPhotos.length;
});

const staff = [
  {
    id:'ledin', name:'Евгений Ледин', fullName:'Евгений Витальевич Ледин',
    role:'Главный врач, онколог, к. м. н.',
    bio:'Основатель Ледин Клиники. Специализируется на лекарственной терапии опухолей, в том числе опухолей желудочно-кишечного тракта. Участвует в разработке российских клинических рекомендаций.',
    url:'evgenij-vitalevich-ledin'
  },{
    id:'stolyarov', name:'Владимир Столяров', fullName:'Владимир Игоревич Столяров',
    role:'Онколог, химиотерапевт',
    bio:'Занимается лекарственной терапией злокачественных опухолей, в том числе химиотерапией, иммунотерапией и таргетной терапией. Выпускник Высшей школы онкологии.',
    url:'vladimir-igorevich-stolyarov'
  },{
    id:'krasilnikova', name:'Богдана Красильникова', fullName:'Богдана Борисовна Красильникова',
    role:'Онколог, к. м. н.',
    bio:'Ведёт приём и сопровождает пациентов в стационаре. Подбирает и проводит противоопухолевую лекарственную терапию.',
    url:'bogdana-borisovna-krasilnikova'
  },{
    id:'sharova', name:'Маргарита Шарова', fullName:'Маргарита Викторовна Шарова',
    role:'Врач-генетик',
    bio:'Консультирует пациентов и их семьи при подозрении на наследственную предрасположенность к онкологическим заболеваниям. Научный сотрудник Медико-генетического научного центра.',
    url:'margarita-viktorovna-sharova'
  }
];
const profile = $('#doctor-info');
const specialist = $('select[name=doctor]');
staff.forEach((doctor, index) => {
  const button = document.createElement('button');
  button.className = 'doctor';
  button.setAttribute('aria-haspopup','dialog');
  button.innerHTML = '<span class="portrait-box" data-doctor="'+doctor.id+'"><img src="'+asset(doctor.id+'.webp')+'" width="700" height="760" alt="" decoding="async" fetchpriority="low"></span><strong>'+doctor.name+'</strong><span>'+doctor.role+'</span><small>О враче <svg aria-hidden="true"><use href="#arrow"/></svg></small>';
  $('.people').append(button);
  specialist.add(new Option(doctor.name));
});

function createProfile(button,index) {
  const doctor=staff[index];
  const card=$('#profile-template').content.firstElementChild.cloneNode(true);
  card.querySelector('h2').textContent=doctor.fullName;
  card.querySelector('.specialty').textContent=doctor.role;
  card.querySelector('.bio').textContent=doctor.bio;
  card.querySelector('.portrait-box').dataset.doctor=doctor.id;
  card.querySelector('.portrait').src=button.querySelector('img').src;
  card.querySelector('.link').href='https://ledin-clinic.ru/vrachi/'+doctor.url+'/';
  card.querySelector('.pill').onclick=()=>{
    specialist.selectedIndex=index+1;
    profile.close();
    $('#ask').scrollIntoView();
    $('input[name=person]').focus({preventScroll:true});
  };
  return card;
}
function stopClips() {
  for (const video of profile.querySelectorAll('video[src]')) {
    video.pause();
    video.removeAttribute('src');
    video.load();
  }
}
mountViewer(profile,$('.profile-stage'),$('.profile-strip'),$$('.people .doctor'),createProfile,(card,index)=>{
  stopClips();
  card.scrollTop=0;
  for (const [selector,id] of [['h2','doctor-name'],['.link','doctor-link'],['.pill','ask-doctor']]) {
    document.getElementById(id)?.removeAttribute('id');
    card.querySelector(selector).id=id;
  }
  const clip=campaign.videos?.[staff[index].id];
  const video=card.querySelector('video');
  video.hidden=!clip;
  if (clip) video.src=clip;
});
profile.addEventListener('close',stopClips);
$$('dialog').forEach(dialog => {
  dialog.querySelector('.close').onclick = () => dialog.close();
  dialog.addEventListener('click', e => {
    if (e.target !== dialog) return;
    const {left,right,top,bottom} = dialog.getBoundingClientRect();
    if (e.clientX<left || e.clientX>right || e.clientY<top || e.clientY>bottom) dialog.close();
  });
});

const guide = $('#guide-info');
function openGuide() { guide.showModal() }
$('[data-guide]').onclick = openGuide;
function requestGuide() {
  guide.close();
  compose('Памятка по онкоскринингу', 'Здравствуйте! Пришлите, пожалуйста, памятку Ледин Клиники о скрининге по возрасту в ответ на это письмо. Спасибо!');
}
$('#alternative').onclick = requestGuide;
const getGuide = $('#get-guide');
if (/^[A-Za-z0-9_]{2,29}bot$/i.test(campaign.botUsername)) {
  $('#guide-text').textContent = 'Подпишитесь на канал клиники, затем нажмите «Получить памятку». Бот проверит подписку и пришлёт вам PDF.';
  getGuide.href = 'https://t.me/'+ campaign.botUsername +'?start=mirror2027';
  getGuide.target = '_blank';
  getGuide.rel = 'noopener';
} else {
  getGuide.href = '#mail';
  getGuide.onclick = e => { e.preventDefault(); requestGuide() };
}

const form = $('#callback');
const phone = form.elements.tel;
phone.oninput = () => phone.setCustomValidity('');
form.onsubmit = e => {
  e.preventDefault();
  const tel = phone.value.trim();
  if (!/^\+?[\d ()-]+$/.test(tel) || !/^\d{10,15}$/.test(tel.replace(/\D/g,''))) {
    phone.setCustomValidity('Введите номер телефона с кодом города или оператора.');
    phone.reportValidity();
    return;
  }
  const name = form.elements.person.value.trim();
  const question = form.elements.question.value.trim();
  const doctor = specialist.selectedIndex ? '\nВыбранный врач — '+specialist.value+'. ' : '';
  compose('Заявка на обратный звонок', 'Здравствуйте! Меня зовут '+name+'. '+doctor+(question ? '\n\n'+question+'\n\n' : '')+'Прошу перезвонить мне по номеру '+tel+'.\n\nДаю согласие на обработку персональных данных в соответствии с условиями на https://ledin-clinic.ru/soglasie/');
};
function compose(subject, body) {
  $('#letter').textContent = body;
  $('#open-mail').href = 'mailto:info@ledin-clinic.ru?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
  $('#copy').textContent = 'Скопировать текст';
  $('#mail').showModal();
}
$('#copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText($('#letter').textContent);
    $('#copy').textContent = 'Текст скопирован';
  } catch {
    const range = document.createRange();
    range.selectNodeContents($('#letter'));
    getSelection().removeAllRanges();
    getSelection().addRange(range);
    $('#copy').textContent = 'Скопируйте выделенный текст';
  }
};
$('#mail').addEventListener('close', () => {
  $('#letter').textContent = '';
  $('#open-mail').removeAttribute('href');
});

// Наблюдаем за неподвижными контейнерами. Движение внутри них не меняет
// положение соседних блоков или границы, при пересечении которых они появляются.
function revealSections(){
  if (!('IntersectionObserver' in window) || !Element.prototype.animate) return;
  const playing = new Map();
  const seen = new WeakSet();
  const blocks = $$('.about-copy > div, .gallery button, .principles li, .section-head, .guide-content > *, .ask > *, .location > *, footer .wrap');
  for (const line of $$('.principles svg > *')) line.setAttribute('pathLength','1');

  function reveal(block, direction, delay) {
    const group = new Set();
    playing.set(block,group);
    function play(el, frames, duration, wait=0) {
      const anim = el.animate(frames, {
        duration, delay:delay+wait, easing:'cubic-bezier(.22,.7,.25,1)', fill:'backwards'
      });
      group.add(anim);
      anim.onfinish=anim.oncancel=()=>{
        group.delete(anim);
        if (!group.size) playing.delete(block);
      };
    }
    function lift(el, wait) {
      const heading = el.matches('h2,h3');
      const start = {opacity:0, translate:'0 '+direction*(heading?24:14)+'px'};
      const end = {opacity:1, translate:'0 0'};
      if (heading) {
        start.clipPath = direction>0 ? 'inset(-10% -5% 94%)' : 'inset(94% -5% -10%)';
        end.clipPath = 'inset(-10% -5% -10%)';
      }
      play(el,[start,end],heading?730:565,wait);
    }
    // Портреты показываем сразу, без повторной анимации при декодировании.
    if (block.matches('.gallery button,.facade,.scene')) {
      play(block.querySelector('img'),[
        {opacity:.12,scale:1.065,clipPath:'inset(0 0 68% 0 round 14px)'},
        {opacity:1,scale:1,clipPath:'inset(0 0 0 0 round 0px)'}
      ],900);
      if (block.matches('.scene')) {
        play(block.querySelector('.message'),[
          {opacity:0, clipPath:'inset(-15% 100% -15% -15%)'},
          {opacity:1, clipPath:'inset(-15% -15% -15% -15%)'}
        ],950,300);
      } else {
        lift(block.querySelector('span'),185);
      }
    } else if (block.matches('.principles li')) {
      block.querySelectorAll('svg > *').forEach((line,i)=>{
        play(line,[
          {strokeDasharray:'1 1',strokeDashoffset:1,opacity:0},
          {strokeDasharray:'1 1',strokeDashoffset:0,opacity:1}
        ],800,i*115);
      });
      lift(block.querySelector('h3'),160);
    } else {
      [...block.children].forEach((el,i)=>lift(el,Math.min(i*105,315)));
    }
  }

  const observer = new IntersectionObserver(entries=>{
    const rows = new Map();
    for (const {target, isIntersecting, boundingClientRect:box} of entries) {
      const first = !seen.has(target);
      seen.add(target);
      if (!isIntersecting) continue;
      // При возврате из просмотра и при прокрутке назад фотографии уже открыты.
      if (target.matches('.gallery button,.scene,.facade')) observer.unobserve(target);
      if (first || motionPreference.matches || playing.has(target) || target.matches(':focus-within')) continue;
      const fromBottom = box.top + box.height/2 > innerHeight/2;
      const row = Math.round((fromBottom?box.top:box.bottom)/12);
      const index = rows.get(row)||0;
      rows.set(row,index+1);
      reveal(target,fromBottom?1:-1,Math.min(index,3)*80);
    }
  },{rootMargin:'12px 0px'});
  blocks.forEach(el=>observer.observe(el));

  // Клавиатурный фокус и ввод не должны ждать окончания анимации.
  document.addEventListener('focusin',e=>{
    for (const [el,group] of playing) if (el.contains(e.target)) {
      for (const anim of group) anim.cancel();
    }
  });
  motionPreference.addEventListener?.('change',()=>{
    if (motionPreference.matches) for (const group of playing.values()) {
      for (const anim of group) anim.cancel();
    }
  });
}
revealSections();
