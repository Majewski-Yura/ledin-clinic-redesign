// Окно и пошаговая карта используют один выбранный маршрут из routes.js.
(() => {
  const panel = main.querySelector('.floating');
  const video = panel.querySelector('video');
  const toggle = panel.querySelector('.playback');
  const fold = panel.querySelector('.fold');
  const restore = main.querySelector('.restore');
  const seek = panel.querySelector('input');
  let active;
  let wantsPlay = true;
  let expanded = false;

  function updatePlay() {
    const playing = !video.paused;
    panel.classList.toggle('playing', playing);
    toggle.setAttribute('aria-label', playing ? 'Приостановить видео' : 'Запустить видео');
  }

  function playback() {
    if (panel.hidden || document.hidden || document.querySelector('dialog[open]') || !wantsPlay) {
      video.pause();
    } else {
      video.play().catch(updatePlay);
    }
  }

  function loadRoute() {
    if (active === mode) return;
    active = mode;
    panel.classList.toggle('drive', mode === 'drive');
    video.poster = routes[mode].steps[0].photo;
    video.setAttribute('aria-label', mode === 'drive' ? 'Проезд на машине' : 'Путь от метро');
    video.muted = true;
    video.src = routes[mode].video;
    seek.value = 0;
    wantsPlay = true;
    playback();
  }
  main.addEventListener('click', event => {
    if (event.target.closest('[data-mode]')) loadRoute();
  });
  video.onplay = video.onpause = updatePlay;
  video.onloadedmetadata = () => { seek.max = video.duration; };
  video.ontimeupdate = () => { seek.value = video.currentTime; };
  seek.oninput = () => { video.currentTime = Number(seek.value); };
  toggle.onclick = () => {
    wantsPlay = video.paused;
    if (video.error) video.load();
    playback();
  };
  fold.onclick = () => {
    panel.hidden = true;
    restore.hidden = false;
    playback();
    restore.focus({preventScroll: true});
  };
  restore.onclick = () => {
    panel.hidden = false;
    restore.hidden = true;
    playback();
    fold.focus({preventScroll: true});
  };
  panel.querySelector('.expand').onclick = () => {
    expanded = true;
    video.pause();
    playMovie(false);
    player.currentTime = video.currentTime;
    player.muted = true;
    if (!wantsPlay) player.pause();
  };
  dialog.addEventListener('close', () => {
    if (expanded && !dialog.open) {
      video.currentTime = player.currentTime;
      wantsPlay = !player.paused && !player.ended;
      expanded = false;
    }
  }, true);

  const dialogs = new MutationObserver(playback);
  document.querySelectorAll('dialog').forEach(el => dialogs.observe(el, {attributes: true, attributeFilter: ['open']}));
  document.addEventListener('visibilitychange', playback);
  loadRoute();
})();
