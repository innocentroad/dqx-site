(() => {
  const root = document.querySelector('[data-demo]');
  if (!root) return;
  const button = root.querySelector('.record');
  const modes = root.querySelector('.modes');
  const prefs = root.querySelector('.demo-prefs');
  const decimal = prefs.querySelector('[name=decimal]');
  const meter = prefs.querySelector('[name=meter]');
  const track = root.querySelector('.meter-track');
  const fill = track.querySelector('span');
  const picture = root.querySelector('img');
  const big = root.querySelector('.digits');
  const small = root.querySelector('.secondary');
  const note = root.querySelector('output');
  const hint = root.querySelector('p');
  const phases = JSON.parse(root.dataset.demo);
  const first = Number(root.dataset.first);
  const remaining = Number(root.dataset.remaining);
  const round = phases.reduce((sum, item) => sum + item[0], 0);
  let start = null;
  let timer;
  let mode = 'seconds';

  // Scheduled game time is truncated. Only the final countdown is rounded up.
  function clock(ms) {
    const pad = n => String(Math.floor(n)).padStart(2, '0');
    return pad(ms / 60000) + ':' + pad((ms / 1000) % 60);
  }

  function upcoming(elapsed) {
    if (elapsed < first) return [0, first];
    let due = first + Math.floor((elapsed - first) / round) * round;
    for (let i = 0; i < phases.length; i++) {
      due += phases[i][0];
      if (due > elapsed) return [(i + 1) % phases.length, due];
    }
  }

  function paint() {
    window.clearTimeout(timer);
    const elapsed = start === null ? 0 : Math.max(0, performance.now() - start);
    const [idx, due] = upcoming(elapsed);
    if (due >= remaining) {
      start = null;
      paint();
      hint.textContent = '見本の再生が終わりました。「サークルを記録」で再び始められます。';
      return;
    }
    const [, label, image] = phases[idx];
    const left = due - elapsed;
    const inWindow = left <= 10000;
    const precise = decimal.checked && mode !== 'clock' && inWindow;
    const showMeter = meter.checked && inWindow;
    const tenths = Math.ceil(left / 100);
    const seconds = (precise ? (tenths / 10).toFixed(1) : Math.ceil(left / 1000)) + '秒';
    track.classList.toggle('is-on', showMeter);
    fill.style.transform = 'scaleX(' + (showMeter ? tenths / 100 : 0) + ')';
    decimal.disabled = mode === 'clock';
    if (picture.getAttribute('src') !== image) picture.setAttribute('src', image);
    if (note.textContent !== label) note.textContent = label;
    big.textContent = mode === 'seconds' ? seconds : clock(remaining - due);
    small.textContent = mode === 'both' ? seconds : '';
    button.textContent = start === null ? 'サークルを記録' : '最初からやり直す';
    hint.textContent = start === null
      ? (mode === 'clock' ? '予定時刻は、床が出るときのゲーム内の残り時間です。' : 'ボタンを押すと、次の床までのカウントダウンが始まります。')
      : mode === 'clock'
        ? '床が出るたびに、次の床の予定時刻に切り替わります。'
        : elapsed < first
          ? '記録から5.5秒後に最初の床が出ます。残り秒数は切り上げて表示します。'
          : decimal.checked
            ? '残り10秒から小数第1位まで表示します。床が出るたびに次の予告に切り替わります。'
            : '次の床までの残り秒数です。1秒未満の端数は切り上げます。';
    if (start !== null && !document.hidden) {
      // Recompute from elapsed time at the next visible tick, even after tab suspension.
      const unit = precise || showMeter ? 100 : 1000;
      const wait = mode === 'clock' && !showMeter
        ? (meter.checked ? left - 10000 : left)
        : left - (Math.ceil(left / unit) - 1) * unit;
      timer = window.setTimeout(paint, Math.max(1, Math.ceil(wait)));
    }
  }

  for (const option of modes.querySelectorAll('button')) {
    option.addEventListener('click', () => {
      mode = option.dataset.mode;
      for (const other of modes.querySelectorAll('button')) {
        other.setAttribute('aria-pressed', String(option === other));
      }
      paint();
    });
  }
  button.addEventListener('click', () => {
    start = start === null ? performance.now() : null;
    paint();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) window.clearTimeout(timer);
    else if (start !== null) paint();
  });
  decimal.addEventListener('change', paint);
  meter.addEventListener('change', paint);
  prefs.hidden = modes.hidden = button.hidden = false;
  paint();
})();
