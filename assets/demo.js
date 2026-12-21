(() => {
  const root = document.querySelector('[data-demo]');
  if (!root) return;
  const button = root.querySelector('.record');
  const modes = root.querySelector('.modes');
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
    const seconds = Math.ceil(left / 1000) + '秒';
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
          : '次の床までの残り秒数です。1秒未満の端数は切り上げます。';
    if (start !== null) {
      const wait = mode === 'clock' ? left : left - (Math.ceil(left / 1000) - 1) * 1000;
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
  modes.hidden = button.hidden = false;
  paint();
})();
