const routes = {
  walk: {
    summary: 'От «Фрунзенской» до входа со двора. Поверните направо за въездом в подземный паркинг.',
    video: 'https://ledin-clinic.ru/ledin-clinic-walk.mp4',
    destination: '55.726644,37.574120&rtt=pd',
    steps: [
      {
        title: 'Выход № 1 из метро',
        photo: 'contacts/metro.jpg',
        text: 'Выйдите из метро «Фрунзенская». Идите по Трубецкой улице до перекрёстка с улицей Ефремова.',
        point: 0, time: 0
      },
      {
        title: 'За паркингом направо',
        photo: 'contacts/parking-turn.jpg',
        text: 'По улице Ефремова дойдите до въезда в подземный паркинг. Сразу за ним сверните направо, во двор.',
        point: 7, time: 22
      },
      {
        title: 'Вход со двора',
        photo: '../images/in/facade-2.jpg',
        text: 'Пройдите к дому № 12. Над стеклянными дверями вы увидите вывеску «Ледин Клиника».',
        point: 11, time: 37
      }
    ]
  },
  drive: {
    summary: 'Для въезда на парковку заранее закажите пропуск по телефону +7 495 120-84-44. Назовите ФИО, марку и номер машины.',
    video: 'https://ledin-clinic.ru/ledin-clinic-drive-mute.mp4',
    destination: '55.726957,37.576781&rtt=auto',
    steps: [
      {
        title: 'Съезд на дублёр',
        photo: 'contacts/avenue.jpg',
        text: 'Если едете из центра по Комсомольскому проспекту, после Московского дворца молодёжи съезжайте на дублёр.',
        point: 0, time: 0
      },
      {
        title: 'Поворот с Трубецкой',
        photo: 'contacts/turn.jpg',
        text: 'С дублёра поверните на Трубецкую улицу. За домом № 28, строение 1, сверните налево к шлагбауму.',
        point: 4, time: 30
      },
      {
        title: 'Въезд на парковку',
        photo: 'contacts/gate.jpg',
        text: 'Въезд через шлагбаум по пропуску. Если нужна помощь, позвоните администратору по номеру +7 495 120-84-44.',
        point: 7, time: 74
      }
    ]
  }
};

const main = document.querySelector('main');
const reader = main.querySelector('.step-reader');
const map = main.querySelector('.street-map');
const dialog = document.querySelector('.route-movie');
const player = dialog.querySelector('video');
const film = main.querySelector('[data-film]');
const photoDialog = document.createElement('dialog');
photoDialog.className = 'photo-dialog';
photoDialog.innerHTML = `<form method="dialog"><button aria-label="Закрыть фото">Закрыть ×</button></form>
  <img alt=""><p></p>`;
document.body.append(photoDialog);
let mode = 'walk';
let index = 0;
let geography;
let segmentEnd;

function playMovie(segment) {
  const route = routes[mode];
  const start = segment ? route.steps[index].time : 0;
  segmentEnd = segment ? route.steps[index + 1]?.time : undefined;
  const url = route.video + '#t=' + start;
  dialog.querySelector('a').href = url;
  player.src = url;
  dialog.showModal();
  player.play().catch(() => {});
}
film.onclick = () => playMovie(false);
player.ontimeupdate = () => {
  if (segmentEnd && player.currentTime >= segmentEnd) {
    player.pause();
    segmentEnd = undefined;
  }
};
dialog.onclose = () => {
  // Событие закрытия предыдущего ролика может прийти после запуска следующего.
  if (dialog.open) return;
  player.pause();
  player.removeAttribute('src');
  player.load();
};
for (const modal of [dialog, photoDialog]) {
  modal.addEventListener('click', event => {
    if (event.target === modal) modal.close();
  });
}

function stepContent(step, number) {
  return `<button class="landmark" data-photo="${number}" aria-label="Увеличить фото. ${step.title}">
    <img src="${step.photo}" alt="${step.title}"><span aria-hidden="true">⤢</span>
  </button>
  <h3>${step.title}</h3><p>${step.text}</p>`;
}
main.addEventListener('click', event => {
  const photo = event.target.closest('[data-photo]');
  if (photo) {
    const step = routes[mode].steps[Number(photo.dataset.photo)];
    photoDialog.querySelector('img').src = step.photo;
    photoDialog.querySelector('img').alt = step.title;
    photoDialog.querySelector('p').textContent = step.text;
    photoDialog.showModal();
  }
  if (event.target.closest('[data-segment]')) playMovie(true);
});

function selectStep(next) {
  index = next;
  const steps = routes[mode].steps;
  reader.querySelector('.step-info').innerHTML = stepContent(steps[index], index) +
    '<button class="film" data-segment type="button">Посмотреть этот участок</button>';
  reader.querySelector('[data-back]').disabled = index === 0;
  reader.querySelector('[data-count-step]').textContent = 'Шаг ' + (index + 1) + ' из ' + steps.length;
  reader.querySelector('[data-next]').textContent = index === steps.length - 1 ? 'Сначала ↺' : 'Дальше →';
  if (geography) drawMap();
}
if (reader) {
  reader.querySelector('[data-back]').onclick = () => selectStep(index - 1);
  reader.querySelector('[data-next]').onclick = () => selectStep((index + 1) % routes[mode].steps.length);
}
function selectMode(next) {
  mode = next;
  const route = routes[mode];
  const guide = main.querySelector('[data-guide]');
  if (guide) guide.href = 'contacts-3.html?mode=' + mode;
  main.querySelectorAll('button[data-mode]').forEach(button => {
    button.setAttribute('aria-pressed', button.dataset.mode === mode);
  });
  main.querySelector('[data-summary]').textContent = route.summary;
  main.querySelectorAll('.directions').forEach(link => {
    link.href = 'https://yandex.ru/maps/?rtext=~' + route.destination;
    link.textContent = mode === 'walk' ? 'Маршрут до входа ↗' : 'Маршрут к въезду ↗';
  });
  film.textContent = mode === 'walk' ? 'Видео пути от метро · 0:50' : 'Видео проезда · 1:20';
  if (reader) {
    selectStep(0);
  } else {
    main.querySelector('.photo-steps').innerHTML = route.steps.map((step, i) =>
      '<li>' + stepContent(step, i) + '</li>').join('');
    if (geography) drawMap();
  }
}
main.querySelectorAll('[data-mode]').forEach(control => {
  control.addEventListener('click', () => selectMode(control.dataset.mode));
});
selectMode(new URLSearchParams(location.search).get('mode') === 'drive' ? 'drive' : 'walk');

// Точки в метрах относительно центра квартала. Контуры улиц взяты из OSM,
// линии маршрутов и метка клиники с карты ledin-clinic.ru/contacts/.
const canvas = map.querySelector('canvas');
const context = canvas.getContext('2d');
const pins = [];
if (reader) {
  routes.walk.steps.forEach((_, i) => {
    const button = document.createElement('button');
    button.className = 'map-pin';
    button.textContent = i + 1;
    button.onclick = () => selectStep(i);
    map.appendChild(button);
    pins.push(button);
  });
}
function drawMap() {
  const width = map.clientWidth;
  const height = map.clientHeight;
  const scale = Math.min((width - 48) / 470, (height - 90) / 292);
  const dpr = Math.min(devicePixelRatio, 2);
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  context.setTransform(dpr, 0, 0, dpr, 0, 0);
  const xy = ([x, y]) => [width / 2 + x * scale, height / 2 + y * scale + 7];
  context.lineJoin = context.lineCap = 'round';
  function path(points, color, weight = 0) {
    context.beginPath();
    points.forEach((p, i) => {
      if (i === 0) context.moveTo(...xy(p));
      else context.lineTo(...xy(p));
    });
    if (weight) {
      context.lineWidth = weight;
      context.strokeStyle = color;
      context.stroke();
    } else {
      context.fillStyle = color;
      context.fill();
    }
  }
  for (const [layer, color, weight] of [
    ['parks', '#d7e1cd', 0], ['water', '#b7d1db', 0], ['footpaths', '#faf9f4', 1.7],
    ['driveways', '#fffef9', 4], ['roads', '#fffef9', 14], ['buildings', '#d4cdbf', 0]
  ]) geography[layer]?.forEach(points => path(points, color, weight * scale));
  function label(text, position, angle = 0, size = 12) {
    context.save();
    context.translate(...xy(position));
    context.rotate(angle);
    context.textAlign = 'center';
    context.font = '500 ' + size + 'px Montserrat, sans-serif';
    context.strokeStyle = '#f6f4ed';
    context.lineWidth = 3;
    context.strokeText(text, 0, 0);
    context.fillStyle = '#514f47';
    context.fillText(text, 0, 0);
    context.restore();
  }
  const fontSize = width > 500 ? 12 : 10;
  label('ул. Ефремова', [-10, 92], -.69, fontSize);
  if (width > 530) label('Трубецкая ул.', [-86, -102], .91, fontSize);
  if (width > 500) label('Комсомольский проспект', [196, 60], -.92, fontSize);
  const colors = {drive: '#ad583a', walk: '#397460'};
  const visible = reader ? [mode] : ['drive', 'walk'];
  for (const key of visible) {
    const points = geography[key];
    path(points, '#fff', 7);
    path(points, colors[key], 4);
    if (reader) {
      const steps = routes[key].steps;
      const start = steps[index].point;
      const end = steps[index + 1]?.point ?? start;
      if (index > 0) path(points.slice(0, start + 1), '#8f8b81', 4);
      if (end > start) {
        const segment = points.slice(start, end + 1);
        path(segment, colors[key], 6);
        const lengths = segment.slice(1).map(([x, y], i) =>
          Math.hypot(x - segment[i][0], y - segment[i][1]));
        let distance = lengths.reduce((total, length) => total + length, 0) / 2;
        const i = lengths.findIndex(length => {
          if (distance <= length) return true;
          distance -= length;
          return false;
        });
        const [x, y] = xy(segment[i]);
        const [x2, y2] = xy(segment[i + 1]);
        const ratio = distance / lengths[i];
        context.save();
        context.translate(x + (x2 - x) * ratio, y + (y2 - y) * ratio);
        context.rotate(Math.atan2(y2 - y, x2 - x));
        context.fillStyle = colors[key];
        context.beginPath();
        context.moveTo(10, 0);
        context.lineTo(-6, -8);
        context.lineTo(-6, 8);
        context.fill();
        context.restore();
      }
    }
    if (!reader) {
      for (const point of [points[0], points.at(-1)]) {
        context.beginPath();
        context.arc(...xy(point), 6, 0, 2 * Math.PI);
        context.fillStyle = colors[key];
        context.fill();
        context.lineWidth = 2;
        context.strokeStyle = 'white';
        context.stroke();
      }
    }
  }
  if (reader) {
    routes[mode].steps.forEach((step, i) => {
      const [x, y] = xy(geography[mode][step.point]);
      const pin = pins[i];
      pin.style.left = x + 'px';
      pin.style.top = y + 'px';
      pin.setAttribute('aria-label', 'Шаг ' + (i + 1) + '. ' + step.title);
      pin.setAttribute('aria-pressed', i === index);
    });
  }
  const [cx, cy] = xy(geography.clinic);
  context.fillStyle = '#514a41';
  context.font = '600 ' + (fontSize + 1) + 'px Montserrat, sans-serif';
  const name = width < 540 ? 'Вход' : 'Ледин Клиника';
  const box = context.measureText(name).width + 24;
  const top = reader && mode === 'drive' ? cy + 12 : cy - (reader ? 61 : 43);
  const left = Math.max(6, cx - (width < 540 ? 32 : 50));
  context.beginPath();
  context.roundRect(left, top, box, 32, 10);
  context.fill();
  context.fillStyle = 'white';
  context.fillText(name, left + 12, top + 21);
  if (mode === 'drive' && reader) {
    context.beginPath();
    context.arc(cx, cy, 5, 0, 2 * Math.PI);
    context.fillStyle = '#514a41';
    context.fill();
  }
  if (!reader || mode === 'walk') label('м. Фрунзенская', [width < 540 ? 94 : 130, -155], 0, fontSize);
  if (!reader) label('Парковка', [-155, -102], 0, fontSize);
}
fetch('contacts/streets.json').then(response => response.json()).then(async data => {
  geography = data;
  await document.fonts.ready;
  new ResizeObserver(drawMap).observe(map);
}).catch(() => {
  map.classList.add('unavailable');
  pins.forEach(pin => pin.hidden = true);
});
