'use strict';

// Направляющие кисти по центру штрихов Great Vibes, кегль 74, базовая линия y=0.
const hand = {
  'Кто у тебя первый': [
    'M57 -36C61 -13 25 -19 42 -42C52 -57 85 -47 87 -57C82 -63 77 -48 68 -29C46 31 -14 12 11 -22M123 -63Q101 -31 70 -20Q80 25 107 2',
    'M103 -24L88 0Q115 -39 109 -14L103 -1Q132 -41 119 -9Q115 9 132 -12M101 -29Q115 -34 128 -32M147 -24C132 -31 124 5 138 -1Q150 -6 147 -24',
    'M178 -25C149 20 184 -3 189 -25C171 18 159 28 156 19C153 6 190 6 196 -14',
    'M218 -26L203 0Q230 -39 225 -14L219 -1Q249 -41 233 -9Q229 9 247 -13M218 -31L244 -34M248 -10C280 -22 252 -41 247 -8Q247 12 267 -13',
    'M281 -23C266 -35 255 3 270 -1Q294 -11 278 -44C273 -60 294 -38 306 -51M309 -24C294 -31 287 -1 307 -13L289 1Q280 1 290 -9M312 -25Q286 21 316 -12',
    'M336 -25L323 0Q358 -44 340 -6Q338 9 356 -13M355 -11C382 -19 361 -40 354 -9C352 8 368 -1 377 -18M376 -23L359 20L378 -16Q400 -42 388 -7Q383 0 370 -1',
    'M407 -27C455 -41 438 -83 410 -33C380 17 428 2 412 -23M430 -25C402 14 438 0 434 -15Q429 -21 429 -9L445 -9M450 -25Q427 14 454 -4L465 -25C431 24 465 -10 466 -24Q458 18 484 -15M471 -39Q464 -28 481 -35'
  ],
  'в списке на 2027?': [
    'M16 -27C70 -43 33 -91 8 -22Q-1 8 14 -2Q35 -23 16 -25',
    'M54 -16C63 -35 39 -22 41 -4Q45 10 66 -14M69 -25L55 0C88 -40 76 -15 72 -3Q74 10 96 -26Q65 19 98 -8L108 -26Q84 20 114 -13',
    'M126 -16Q137 -35 117 -20C99 8 118 6 128 -11L139 -28L124 0Q145 -32 154 -22M143 -23Q133 22 157 -12Q181 -25 166 -24C152 -19 148 14 176 -12',
    'M197 -25L184 1M191 -12L203 -12M211 -25Q187 16 217 -12M236 -20Q230 -32 218 -14C206 11 224 -1 234 -20Q217 17 242 -12',
    'M260 -30C278 -60 299 -32 245 0Q263 -5 274 -1M277 -9C286 -46 321 -57 306 -21C298 0 278 11 283 -11M323 -28C341 -61 364 -35 308 0Q327 -5 336 -1',
    'M352 -33Q354 -43 373 -40L344 1M389 -37C373 -36 404 -58 401 -39Q397 -29 381 -12M380 -3L379 1'
  ],
  'Первое место твоё.': [
    'M45 -34C32 -5 7 -52 39 -53Q88 -48 101 -46M80 -54C60 -45 72 7 22 11Q-10 10 9 -21M90 -38Q54 27 95 -13Q117 -21 101 -25Q73 22 113 -10M115 -25L99 20Q122 -36 130 -21Q132 -1 111 0',
    'M143 -25C198 -46 170 -83 143 -28Q124 16 149 -4Q164 -21 146 -24M174 -24C160 -26 144 17 169 -5Q182 -25 172 -17Q171 -4 186 -11Q219 -27 191 -24Q169 14 201 -10',
    'M218 -10Q200 20 237 -24Q211 22 252 -23Q228 18 260 -11Q287 -27 268 -24Q245 20 278 -12Q290 -34 293 -21Q270 -25 280 -2Q290 6 303 -12',
    'M308 -24L292 0Q326 -42 304 -1Q341 -41 319 -4Q319 7 334 -10M306 -31L331 -33M349 -24C336 -26 323 15 344 -4Q359 -15 349 -24',
    'M382 -25L364 0Q399 -42 377 -1Q415 -41 393 -4Q393 7 408 -10M378 -31L406 -32M416 -27C463 -42 449 -83 415 -30Q395 19 423 -5Q430 -21 417 -24M446 -24C430 -25 421 15 442 -6Q454 -30 442 -17Q441 -4 458 -11Q486 -25 467 -24Q446 20 474 -11M464 -32L476 -32M478 -4V0'
  ],
  'Так и должно быть': [
    'M46 -33C32 -5 7 -52 42 -53Q88 -48 105 -44M80 -54C60 -45 72 7 22 11Q-10 10 9 -21M89 -39L68 2M97 -39Q66 23 101 -10Q112 -32 122 -22Q95 -24 99 -1Q105 4 122 -19Q111 13 127 -8M136 -25L121 0Q144 -33 153 -22M140 -21Q130 17 154 -12',
    'M175 -25Q147 25 190 -25Q167 18 192 -12M205 -40C229 -78 236 -14 208 -1Q192 -1 213 -22L222 -19M242 -25C232 -26 217 9 237 -3Q249 -22 238 -15Q240 -5 250 -9Q239 17 274 -24Q255 15 284 -6',
    'M283 -20Q305 -39 279 0L306 -23L296 0Q316 -40 321 -24Q293 9 325 -4M334 -24L321 0M325 -12L343 -12M346 -25Q326 19 357 -12Q371 -35 369 -10Q354 9 354 -6L365 -23',
    'M405 -23C390 -32 376 10 397 -2Q414 -14 399 -44Q397 -55 428 -48M420 -25Q399 16 424 -5Q432 -23 420 -14Q422 -2 438 -9M443 -25Q418 21 453 -9M461 -24L441 0Q476 -40 458 -2Q489 -39 472 -4Q470 10 488 -10M452 -29L480 -32M494 -26Q468 16 496 -4Q505 -23 487 -14'
  ],
  '😞, тебя в списке нет.': [
    'M8 -16Q3 -42 28 -45Q54 -45 52 -17Q44 11 17 -2Q-4 -16 26 -32Q45 -36 42 -16Q29 1 13 -18L40 -21M66 -5L60 7M95 -25L80 0Q107 -39 102 -14L96 -1Q126 -41 109 -9Q105 9 123 -12M95 -30L121 -34M130 -10Q160 -25 136 -24Q117 16 148 -10M163 -23Q144 -27 147 -2Q172 1 158 -42Q156 -55 186 -47M186 -24C172 -27 169 -4 186 -12L167 0L170 -8M192 -25Q168 16 198 -14',
    'M220 -27C270 -48 241 -82 216 -31C188 16 245 0 220 -24M262 -16Q259 -36 246 -9Q241 11 264 -8M272 -25L258 0Q296 -41 275 -8Q273 12 300 -26Q278 18 308 -9L315 -25Q303 17 324 -12Q341 -26 326 -24Q307 17 340 -10L346 -25L333 0Q353 -33 360 -21M349 -22Q340 17 366 -12Q391 -28 371 -24Q349 18 382 -11',
    'M406 -24L390 1M396 -12L412 -12M415 -25Q394 18 421 -11Q446 -23 431 -24Q410 18 442 -10M451 -24L434 0Q467 -42 447 -1Q481 -40 461 -5Q460 12 476 -14M448 -31L475 -32M479 -3V0'
  ],
  'Ты в тройке.': [
    'M47 -33C32 -5 7 -52 42 -53Q88 -48 105 -44M80 -54C60 -45 72 7 22 11Q-10 10 9 -21M89 -39L68 2M98 -39Q68 25 107 -12M113 -25Q84 15 112 -6Q119 -25 110 -13Q109 -4 126 -12M132 -25Q110 17 138 -13',
    'M156 -27C209 -47 186 -83 155 -31C127 18 183 1 161 -24M196 -25L178 0Q211 -42 192 -1Q226 -42 208 -4Q207 9 225 -10M194 -30L221 -34M226 -24L209 19Q231 -34 241 -23Q243 -1 223 0',
    'M263 -23Q245 -24 248 -1Q262 1 264 -16Q264 -23 260 -10Q269 -1 278 -14M282 -25Q261 19 288 -8L296 -25Q277 16 306 -10M286 -38Q281 -29 299 -34M309 -25L295 0Q318 -31 324 -20M312 -22Q300 19 328 -11Q353 -24 333 -24Q316 18 347 -11M347 -3V0'
  ]
};

function writeHeading(heading,lines,reduced,onWritten) {
  if (lines.some(line=>!hand[line])) {heading.textContent=lines.join(' ');return}
  const question=heading.id==='question';
  const animate=!reduced.matches;
  heading.classList.add('ink');
  heading.setAttribute('aria-label',lines.join(' '));
  const drawings=lines.map((line,i)=>{
    const id=heading.id+'-ink-'+i;
    const width=question ? 493 : 535;
    const pen='M'+hand[line].join('').slice(1).replaceAll('M','L');
    const tail=question && i===1;
    // Фиксируем начало строки независимо от ширины системного эмодзи.
    const label=line.startsWith('😞')
      ? '<tspan font-family="Apple Color Emoji, Segoe UI Emoji, Noto Color Emoji, sans-serif" font-size="46" y="-5">😞</tspan><tspan x="57" y="0">'+line.slice('😞'.length)+'</tspan>'
      : line;
    return '<svg aria-hidden="true" class="script-row" viewBox="-6 -62 '+width+' 74" width="'+width+'" height="74">'+
      '<defs><linearGradient id="'+id+'-paint" x2="0" y2="1">'+
      (i===1?'<stop stop-color="#ffebbe"/><stop offset=".6" stop-color="#ffda90"/><stop offset="1" stop-color="#ffedbf"/>':'<stop stop-color="#fff"/><stop offset="1" stop-color="#ffefd6"/>')+
      '</linearGradient><mask maskUnits="userSpaceOnUse" x="-16" y="-88" width="570" height="136" id="'+id+'"><path fill="none" stroke="white" stroke-width="16" stroke-linecap="round" stroke-linejoin="round" d="'+pen+'"/></mask></defs>'+
      '<g transform="translate('+(tail?19:0)+' 0)"><text font-size="74" font-family="Great Vibes" fill="url(#'+id+'-paint)" stroke="none">'+label+'</text>'+
      (tail?'<path class="finial" fill="#ffdc95" stroke="none" d="M419 -17 Q431 -18 431 -34 Q432 -19 442 -17 Q432 -16 431 -3 Q431 -16 419 -17 M442 -37Q447 -37 448 -45Q448 -37 454 -37Q448 -36 448 -30Q447 -36 442 -37M234 12Q315 -3 404 11Q315 2 234 12"/>':'')+
      '<g class="nib" fill="#ffeabd" stroke="none"><circle r="4"/><path d="M-17 0Q-1 -1 0 -17Q1 -1 17 0Q1 1 0 17Q-1 1 -17 0"/></g></g></svg>';
  });
  heading.innerHTML=drawings.join(' ');
  if (!animate) return;
  const rows=Array.from(heading.children).map(svg=>{
    const path=svg.querySelector('mask path');
    const text=svg.querySelector('text');
    const tip=svg.querySelector('.nib');
    const flourish=svg.querySelector('.finial');
    const len=path.getTotalLength();
    path.style.strokeDasharray=len+' '+len;
    path.style.strokeDashoffset=len;
    text.setAttribute('mask','url(#'+path.parentNode.id+')');
    if (flourish) flourish.style.opacity=0;
    return {svg,path,text,tip,flourish,len};
  });
  const duration=question ? 1090 : 770;
  let start,announced=false;
  function paint(now) {
    if(!rows[0].svg.isConnected || heading.closest('[hidden]')) return;
    start??=now-65;
    const elapsed=now-start;
    rows.forEach(({path,text,tip,flourish,len},i)=>{
      const t=reduced.matches?2:(elapsed-duration*i)/duration;
      if(t<=0) return;
      if(t>=1) {
        text.removeAttribute('mask');
        tip.style.opacity=0;
        if(flourish) flourish.style.opacity=Math.min(1,(t-1)*4);
        return;
      }
      const dist=len*(t+.025*Math.sin(Math.PI*t*2));
      path.style.strokeDashoffset=len-dist;
      const here=path.getPointAtLength(dist);
      tip.style.opacity=.88;
      tip.setAttribute('transform','translate('+here.x+' '+here.y+') scale('+(.69+.19*Math.sin(t*31))+')');
    });
    if (!announced && (elapsed>=duration*rows.length || reduced.matches)) {
      announced=true;
      onWritten?.();
    }
    if(!reduced.matches && elapsed<(rows.length+.28)*duration) requestAnimationFrame(paint);
  }
  document.fonts.ready.then(()=>requestAnimationFrame(paint));
}
