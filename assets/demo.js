(() => {
  const root = document.querySelector('[data-demo]');
  if (!root) return;
  const button = root.querySelector('button');
  const picture = root.querySelector('img');
  const time = root.querySelector('strong');
  const note = root.querySelector('output');
  const bar = root.querySelector('i');
  const hint = root.querySelector('p');
  const phases = JSON.parse(root.dataset.demo);
  const first = Number(root.dataset.first);
  const round = phases.reduce((sum, item) => sum + item[0], 0);
  let timer;
  function reset() {
    window.clearInterval(timer);
    timer = undefined;
    button.textContent = 'サークルを記録';
    hint.textContent = 'ボタンを押すと床の予告が始まります。';
    paint(0, first, first);
  }
  function paint(idx, left, length) {
    const [, label, image] = phases[idx];
    if (picture.getAttribute('src') !== image) picture.setAttribute('src', image);
    if (note.textContent !== label) note.textContent = label;
    time.textContent = (Math.ceil(left / 100) / 10).toFixed(1);
    bar.style.transform = 'scaleX(' + (left / length) + ')';
  }
  button.addEventListener('click', () => {
    if (timer !== undefined) return reset();
    const start = performance.now();
    hint.textContent = '初回は5.5秒後。2回目はその23.6秒後です。';
    button.textContent = '見本をリセット';
    timer = window.setInterval(() => {
      const elapsed = performance.now() - start;
      if (elapsed < first) return paint(0, first - elapsed, first);
      let within = (elapsed - first) % round;
      for (let i = 0; i < phases.length; i++) {
        const length = phases[i][0];
        if (within < length) return paint((i + 1) % phases.length, length - within, length);
        within -= length;
      }
    }, 80);
  });
  button.hidden = false;
  reset();
})();
