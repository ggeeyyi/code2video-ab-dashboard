'use strict';

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const html = (selector, content) => { $(selector).innerHTML = content; };
const esc = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const rich = value => esc(value).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
const num = n => n.toLocaleString('en-US');
const fixed = (n, digits = 2) => n.toFixed(digits);
const compact = n => fixed(n / 1000, 1) + 'k';
const score = n => fixed(n, 3).replace(/(\.\d\d)0$/, '$1');
const sign = n => n > 0 ? '+' : n < 0 ? '−' : '';
const signed = (n, digits = 2) => sign(n) + fixed(Math.abs(n), digits);
const change = (a, b) => a ? (b - a) * 100 / a : b ? null : 0;
const pct = (n, digits = 1) => n == null ? '—' : signed(n, digits) + '%';
const tone = n => n > 0 ? 'good' : n < 0 ? 'bad' : 'neutral';
const chip = (label, cls = '') => `<span class="chip ${cls}">${label}</span>`;
const deltaChip = (n, digits) => chip(pct(n, digits), tone(-n));
const pair = (c, t) => `<span class="c">${c}</span><span class="arrow">→</span><span class="t">${t}</span>`;
const pad = n => String(n).padStart(2, '0');
function timecode(seconds) {
  const ticks = Math.round(seconds * 10);
  return pad(Math.floor(ticks / 600)) + ':' + pad(Math.floor(ticks / 10) % 60) + '.' + ticks % 10;
}

const paths = {
  settings:'M3 6h5m4 0h9M3 12h10m4 0h4M3 18h3m4 0h11M8 4h4v4H8zM13 10h4v4h-4zM6 16h4v4H6z',
  check:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M7.5 12l3 3 6-6',
  code:'M7 7l-5 5 5 5M17 7l5 5-5 5M14 4l-4 16',
  files:'M3 7V5a2 2 0 0 1 2-2h5l3 4h6a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 10h18',
  star:'M12 2l3 6.6 7 .9-5.2 5 1.3 7-6.1-3.3-6.1 3.3 1.3-7-5.2-5 7-.9z',
  api:'M12 2l9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10M7.5 4.5l9 5',
  wallet:'M20 7V4a1 1 0 0 0-1-1L5 5A2 2 0 0 0 3 7v11a2 2 0 0 0 2 2h16V8H5a2 2 0 0 1-2-1M21 12h-5a2 2 0 1 0 0 4h5',
  gpu:'M5 5h14v14H5zM9 9h6v6H9zM8 2v3m4-3v3m4-3v3M8 19v3m4-3v3m4-3v3M2 8h3m-3 4h3m-3 4h3M19 8h3m-3 4h3m-3 4h3',
  info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v6M12 7v.5',
  film:'M2 5h20v14H2zM7 5v14M17 5v14M2 10h5m-5 4h5m10-4h5m-5 4h5',
  grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  dual:'M2 5h8v14H2zM14 5h8v14h-8z', wipe:'M9 5H2v14h7M15 5h7v14h-7M12 2v20',
  full:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
  chart:'M3 3v18h18M8 16v-4m5 4V5m5 11V9',
  scan:'M3 8V3h5m8 0h5v5m0 8v5h-5m-8 0H3v-5M2 12h20M8 9l3-3 5 3M8 15l3 3 5-3',
  sound:'M11 4L5 9H2v6h3l6 5zM15 8q4 4 0 8m3-11q7 7 0 14',
  mute:'M11 4L5 9H2v6h3l6 5zM16 9l6 6m0-6-6 6',
  down:'M6 9l6 6 6-6', up:'M6 15l6-6 6 6', left:'M15 5l-7 7 7 7', right:'M9 5l7 7-7 7',
  close:'M5 5l14 14M5 19L19 5', play:'M6 4L20 12 6 20Z', pause:'M6 4h4v16H6zM14 4h4v16h-4z',
  plus:'M5 12h14M12 5v14', minus:'M5 12h14'
};
function icon(name) {
  const fill = ['play','pause'].includes(name) ? 'currentColor' : 'none';
  return `<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="${fill}" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;
}
function mark(selector, key, value) {
  $$(selector).forEach(b => b.setAttribute('aria-pressed', b.dataset[key] === String(value)));
}

let data, tasks, aggregate, ids, active, pricing, rates, preset, feature, axis = 'cost';
let currency = 'USD', scope = 'all';
const factor = () => currency === 'USD' ? 1 : pricing.fx_usd_to_cny;
const symbol = () => currency === 'USD' ? '$' : '¥';
const money = (usd, digits = 2) => symbol() + fixed(usd * factor(), digits);
const diffMoney = n => sign(n) + money(Math.abs(n));
const rateFields = [
  ['uncached_in_per_m', 'Uncached input', '1M tok', .25],
  ['cached_in_per_m', 'Cached input', '1M tok', .025],
  ['out_per_m', 'Output', '1M tok', .5],
  ['h20_gpu_per_hr', 'H20 GPU', 'GPU-hr', .1]
];
const arms = t => ids.map(id => t.arms[id]);
const names = ['Control', 'Treatment'];
const armClass = ['c', 't'];
const filmTitles = ['Wandering Earth Elevator', 'Gummy Bears Merge', 'Slow Light', 'Life of a Snowflake', 'Tide Bell 2D', 'Concorde 105s'];
const featuredFrames = [3, 5, 4, 4, 0, 3];
function setFeature(index) {
  feature = (index + tasks.length) % tasks.length;
  const t = tasks[feature], k = t.keyframes[featuredFrames[feature]];
  $('#featured').src = k.nanoskill_url;
  $('#featured').alt = t.title + ' treatment frame';
  html('#open-feature', `${icon('play')} ${esc(t.short_title)} <span class="mono">${timecode(k.t_sec)}</span>`);
  $('#open-feature').title = 'View Treatment frame in theater';
}

// The aggregate has flattened metrics. Task arms group the same fields by source.
function costs(run) {
  const tk = run.tokens ?? run, gpu = run.gpu ?? run;
  const uncached = tk.uncached_input_tokens * rates.uncached_in_per_m / 1e6;
  const cached = tk.cached_input_tokens * rates.cached_in_per_m / 1e6;
  const output = tk.output_tokens * rates.out_per_m / 1e6;
  const llm = uncached + cached + output;
  const hours = scope === 'all' ? gpu.total_gpu_hours : scope === 'clean' ? gpu.rerender_gpu_hours : 0;
  const compute = hours * rates.h20_gpu_per_hr;
  const rerender = scope === 'api' ? 0 : gpu.rerender_gpu_hours * rates.h20_gpu_per_hr;
  const agent = scope === 'all' ? gpu.agent_gpu_hours * rates.h20_gpu_per_hr : 0;
  return {uncached, cached, output, llm, compute, agent, rerender, total:llm + compute};
}
function selectPreset(id) {
  preset = id;
  rates = {...pricing.presets.find(p => p.id === id)};
  renderRates();
  refreshCosts();
}
function renderRates() {
  mark('.currency button', 'currency', currency);
  rateFields.forEach(([key, , unit]) => {
    const input = $('#' + key);
    const value = rates[key] * factor();
    input.value = Number(value.toFixed(8)).toLocaleString('en-US', {minimumFractionDigits:2, maximumFractionDigits:8, useGrouping:false});
    $('#unit-' + key).textContent = symbol() + '/' + unit;
  });
}
function initPricing() {
  html('#presets', pricing.presets.map(p => `<button data-preset="${p.id}" title="${esc(p.subtitle)}">${esc(p.label)}</button>`).join('') +
    '<span class="chip" id="custom" hidden>Custom</span>');
  $$('#presets button').forEach(b => b.onclick = () => selectPreset(b.dataset.preset));
  $('#fx').textContent = 'USD ↔ CNY @ ' + pricing.fx_usd_to_cny;
  $$('.currency').forEach(group => {
    group.innerHTML = '<button data-currency="USD">USD $</button><button data-currency="CNY">CNY ¥</button>';
    $$('button', group).forEach(b => b.onclick = () => {
      currency = b.dataset.currency;
      renderRates();
      refreshCosts();
    });
  });
  $('#rates').insertAdjacentHTML('afterbegin', rateFields.map(([key,label]) =>
    `<div class="rate"><label for="${key}">${label} <small id="unit-${key}"></small></label>
      <div class="field"><button data-step="-1" aria-label="Decrease ${label}">${icon('minus')}</button>
      <input id="${key}" type="number" step="any" min="0" inputmode="decimal" autocomplete="off">
      <button data-step="1" aria-label="Increase ${label}">${icon('plus')}</button></div></div>`).join(''));
  rateFields.forEach(([key,,,step]) => {
    const input = $('#' + key);
    const adjust = value => {
      rates[key] = Math.max(0, value);
      preset = 'custom';
      refreshCosts();
    };
    input.oninput = () => {
      if (Number.isFinite(input.valueAsNumber) && input.valueAsNumber >= 0 && input.valueAsNumber <= 1e8) {
        adjust(input.valueAsNumber / factor());
      }
    };
    input.onblur = renderRates;
    $$('button', input.parentElement).forEach(b => b.onclick = () => {
      adjust(Number((rates[key] + Number(b.dataset.step) * step).toFixed(10)));
      renderRates();
    });
  });
  $('#gpu').onchange = event => { scope = event.target.value; refreshCosts(); };
  $('#fold').onclick = () => {
    const hidden = $('#rates').hidden = !$('#rates').hidden;
    $('#fold').setAttribute('aria-expanded', !hidden);
    html('#fold', icon(hidden ? 'down' : 'up'));
  };
  $('#note').innerHTML = esc(pricing.subscription_note).replace('prolite','<strong>prolite</strong>').replace('rate-based API + H20 cloud compute equivalents','<strong>rate-based API + H20 cloud compute equivalents</strong>');
}

function kpi(name, glyph, value, sub, detail, type = '') {
  return `<article class="panel metric ${type}"><h4>${icon(glyph)}${name}</h4><div class="value">${value}</div>
    <div class="metric-sub">${sub}</div><div class="detail">${detail}</div></article>`;
}
function overview(c, t) {
  const [a,b] = ids.map(id => aggregate[id]), d = aggregate.delta, verdict = aggregate.audit_rollup.verdict_counts;
  const resets = tasks.flatMap(arms).reduce((sum, run) => sum + run.banked_resets, 0);
  const costKpi = (key, title, glyph, detail) => {
    const diff = t[key] - c[key];
    return kpi(title, glyph, pair(money(c[key]), money(t[key])), deltaChip(change(c[key], t[key]),2) +
      `<strong class="${tone(-diff)}">${diffMoney(diff)}</strong>`, detail, 'price');
  };
  const split = [c,t].map((cost,i) => `<div class="splitbar" title="${names[i]} · LLM ${money(cost.llm)} · H20 ${money(cost.compute)}">
    <b class="${armClass[i]}">${names[i][0]}</b><span style="--share:${cost.total ? cost.llm / cost.total * 100 : 0}%;${cost.total ? '' : 'background:var(--line)'}"></span></div>`).join('');
  html('#kpis',
    kpi('Benchmark pass rate','check',`${a.media_pass+b.media_pass} <span class="slash">/</span> ${a.runs+b.runs} ${chip('PASS','good')}`,
      `<span class="c">${a.media_pass}/${a.runs} Control</span> · <span class="t">${b.media_pass}/${b.runs} Treatment</span>`, `${resets} banked resets`, 'passed') +
    kpi('Authored code tokens','code',pair(compact(a.authored_tokens),compact(b.authored_tokens)), deltaChip(d.authored_tokens_sum_pct),
      `LOC ${num(a.loc)} → ${num(b.loc)} (${pct(d.loc_sum_pct)})`) +
    kpi('Source files','files',pair(a.src_files,b.src_files),deltaChip(d.src_files_sum_pct),`Median ${a.src_files_median} → ${b.src_files_median} files/task`) +
    kpi('Astra xhigh quality','star',pair(fixed(a.astra_quality_mean),fixed(b.astra_quality_mean)),
      chip('Δ ' + signed(d.astra_quality_delta),tone(d.astra_quality_delta)), `${verdict.MIXED_OR_PARITY} parity · ${verdict.SLIGHT_REGRESSION} slight regressions`, 'quality') +
    costKpi('llm','LLM API equivalent','api','Input + cached + output') +
    costKpi('total','Total blended cost','wallet',`<div class="splitbars">${split}</div><div class="splitkey"><span>LLM</span><span>H20</span></div>`));
  fitValues();
}
function fitValues() {
  $$('.value').forEach(el => {
    el.style.fontSize = '';
    el.classList.remove('long');
    let size = parseFloat(getComputedStyle(el).fontSize);
    while (el.scrollWidth > el.clientWidth && size > 12) el.style.fontSize = --size + 'px';
    el.classList.toggle('long', el.scrollWidth > el.clientWidth);
  });
}
function refreshCosts() {
  mark('#presets button','preset',preset);
  $('#custom').hidden = preset !== 'custom';
  const [c, t] = ids.map(id => costs(aggregate[id]));
  overview(c,t);
  $$('.task-cost').forEach((el,i) => {
    const [a,b] = arms(tasks[i]).map(costs);
    el.innerHTML = chip('Cost ' + pct(change(a.total,b.total)),tone(a.total-b.total));
    el.title = money(a.total) + ' → ' + money(b.total);
  });
  renderInsight(c,t);
  renderTable();
  renderCharts();
}

// The left player owns the clock. An explicit seek survives metadata loading.
const videos = [$('#left'), $('#right')], [left, right] = videos;
let audio = 2, mode = 'video', moment = 0, paired = false;
let playing = false, holding = false, raf = 0, generation = 0, seekTarget = 0;
const current = () => tasks[active];
function showTime(seconds) {
  const s = Math.min(current().duration_s, seconds);
  $('#timeline').value = s;
  $('#timeline').style.setProperty('--elapsed', s / current().duration_s * 100 + '%');
  $('#now').textContent = timecode(s);
}
// Hold the master during a correction. Otherwise a long GOP can take longer
// to decode than the drift threshold, causing a succession of catch-up seeks.
function holdClocks() {
  if (!playing || holding) return;
  holding = true;
  generation++;
  videos.forEach(v => v.pause());
}
function sync(force = false) {
  if (!left.readyState || !right.readyState) return;
  const drift = Math.abs(left.currentTime - right.currentTime);
  if (drift > (force ? .001 : .08)) {
    holdClocks();
    right.currentTime = left.currentTime;
  }
}
function seek(seconds) {
  seekTarget = Math.max(0, Math.min(current().duration_s, seconds));
  if (seekTarget === current().duration_s) pause();
  else holdClocks();
  for (const v of videos) if (v.readyState) v.currentTime = seekTarget;
  showTime(seekTarget);
}
function tick() {
  if (!playing) return;
  if (left.readyState) {
    sync();
    if (holding && videos.every(v => !v.seeking && v.readyState >= 2)) startClocks();
    showTime(left.currentTime);
  }
  raf = requestAnimationFrame(tick);
}
function playButton() {
  html('#play',icon(playing ? 'pause' : 'play'));
  $('#play').setAttribute('aria-label', (playing ? 'Pause' : 'Play') + ' both videos');
}
function pause() {
  generation++;
  playing = false;
  holding = false;
  cancelAnimationFrame(raf);
  videos.forEach(v => v.pause());
  sync(true);
  playButton();
  if (left.readyState) showTime(left.currentTime);
}
function togglePlay() {
  if (playing) return pause();
  if (left.ended || left.currentTime >= current().duration_s - .01) seek(0);
  $('#play-error').hidden = true;
  sync(true);
  playing = true;
  playButton();
  startClocks();
  tick();
}
async function startClocks() {
  const run = ++generation;
  holding = false;
  try {
    await Promise.all(videos.map(v => v.play()));
  } catch (e) {
    if (run !== generation) return;
    pause();
    $('#play-error').textContent = 'Playback paused. Try Play again or check local MP4 support. (' + e.name + ')';
    $('#play-error').hidden = false;
  }
}
function setAudio(index) {
  audio = index;
  videos.forEach(v => v.muted = true);
  if (videos[index]) videos[index].muted = false;
  mark('#sound button','audio',audio);
  $$('.speaker').forEach((b,i) => b.hidden = i !== audio);
}
function loadTask(i) {
  pause();
  active = i;
  moment = 0;
  seekTarget = 0;
  const t = current(), q = t.quality;
  mark('#tasks button','task',active);
  $('#play-error').hidden = true;
  arms(t).forEach((a,j) => {
    const v = videos[j], k = t.keyframes[0];
    $$('.slate')[j].innerHTML = `<div class="row"><strong class="${armClass[j]}">${esc(data.meta.arm_labels[a.arm])} <span class="speaker">${icon('sound')}</span></strong>
        <span>Astra <b>${score(j ? q.overall.treatment : q.overall.control)}</b></span></div>
      <div class="media-meta">${fixed(a.mp4_mib)} MiB · ${fixed(a.objective.video.video_bitrate_kbps / 1000)} Mbps
        · ${num(a.code.authored_tokens)} authored tokens · ${a.code.src_files} files</div>`;
    v.poster = j ? k.nanoskill_url : k.noskill_url;
    v.src = a.video_url;
    v.defaultPlaybackRate = v.playbackRate = Number($('#speed').value);
    v.load();
  });
  setAudio(audio);
  $('#timeline').max = t.duration_s;
  $('#duration').textContent = timecode(t.duration_s);
  showTime(0);
  $('#format').textContent = data.meta.resolution;
  html('#ticks',t.keyframes.map(k => `<i style="left:${k.t_sec / t.duration_s * 100}%"></i>`).join(''));
  html('#moments',t.keyframes.map((k,j) => `<button data-moment="${j}"><b>t${k.idx} · ${fixed(k.t_sec,1)}s</b>${esc(k.beat_label)}</button>`).join(''));
  $$('#moments button').forEach((b,j) => b.onclick = () => {
    if (mode === 'sheet') setMode('wipe');
    jump(j);
  });
  setMode(mode);
  telemetry(t);
  $$('.audit').forEach((el,j) => el.open = j === active);
}
function jump(i) {
  moment = i;
  seek(current().keyframes[i].t_sec);
  mark('#moments button','moment',i);
  if (mode === 'wipe') renderFrame();
}
function setMode(value) {
  if (value !== 'video') pause();
  mode = value;
  mark('#modes button', 'mode', value);
  for (const id of ['video','wipe','sheet']) $('#' + id).hidden = id !== value;
  if (mode === 'sheet') $('#sheet img').src = current().compare_sheet_url;
  if (mode === 'wipe') renderFrame();
  $('#shortcut').hidden = mode !== 'video';
  mark('#moments button','moment',mode === 'video' && !left.currentTime && !seekTarget ? -1 : moment);
}
function renderFrame() {
  const k = current().keyframes[moment];
  $('#frame-info').textContent = 't' + k.idx + '  /  ' + timecode(k.t_sec) + '  ·  Frame ' + k.frame_24fps;
  $('#split').hidden = paired;
  $('#side').hidden = !paired;
  $('#pair').setAttribute('aria-pressed',paired);
  if (paired) {
    const [leftImg, rightImg] = $$('#side img');
    leftImg.src = k.noskill_url;
    rightImg.src = k.nanoskill_url;
  }
  else {
    $('#before').src = k.noskill_url;
    $('#after').src = k.nanoskill_url;
  }
}
function telemetry(t) {
  const runs = arms(t);
  function section(title, items) {
    return `<article class="panel"><h4>${title}</h4>${items.map(([label, fn]) =>
      `<div><span>${label}</span>${pair(...runs.map(fn))}</div>`).join('')}</article>`;
  }
  html('#telemetry',
    section('Video &amp; audio', [
      ['Loudness · LUFS',a => a.objective.audio.lufs],
      ['LRA · LU', a => a.objective.audio.lra_lu],
      ['Stereo width',a => a.objective.audio.stereo_width],
      ['Laplacian sharpness',a => a.objective.video.edge_sharpness_laplacian],
      ['Temporal MAD',a => a.objective.video.temporal_mad_mean]
    ]) +
    section('Code economy', [['Authored tokens',a => num(a.code.authored_tokens)],['LOC',a => num(a.code.loc)],['Source files',a => a.code.src_files]]) +
    section('Compute', [['H20 GPU-h',a => fixed(a.gpu.total_gpu_hours,4)],['Render time',a => timecode(a.render_s)],['Agent wall time',a => timecode(a.agent_wall_s)]]) +
    `<article class="panel"><h4>Visual notes</h4><p>${rich(t.visual_note)}</p></article>`);
}
function openFilm(i) {
  mode = 'video';
  loadTask(i);
  $(innerWidth <= 760 ? '.cinema' : '#theater').scrollIntoView();
}
function initTheater() {
  html('#tasks',tasks.map((t,i) => `<button data-task="${i}" title="${esc(t.title)}">
      <span class="thumb"><img src="${t.keyframes[featuredFrames[i]].nanoskill_url}" alt=""><small>${t.duration_s}s</small></span>
      <strong>${esc(filmTitles[i])}</strong><span class="engine" style="--engine:${engines[t.engine][1]}">${esc(t.category)}</span>
      <span class="task-deltas">${chip('Q ' + signed(t.quality.overall.delta),tone(t.quality.overall.delta))}<span class="task-cost"></span></span>
    </button>`).join(''));
  $$('#tasks button').forEach((b,i) => b.onclick = () => loadTask(i));
  $$('#modes button').forEach(b => b.onclick = () => setMode(b.dataset.mode));
  html('#sound', ['Control Audio','Treatment Audio','Muted'].map((name,i) =>
    `<button data-audio="${i}">${icon(i === 2 ? 'mute' : 'sound')}${name}</button>`).join(''));
  $$('#sound button').forEach((b,i) => b.onclick = () => setAudio(i));
  $('#play').onclick = togglePlay;
  $('#timeline').oninput = e => seek(Number(e.target.value));
  $('#speed').onchange = e => {
    videos.forEach(v => v.playbackRate = Number(e.target.value));
    sync(true);
  };
  videos.forEach(v => {
    v.onclick = togglePlay;
    v.onloadedmetadata = () => {
      if (seekTarget > 0) v.currentTime = seekTarget;
      sync(true);
    };
    v.onended = () => {
      if (playing) {
        pause();
        seek(current().duration_s);
      }
    };
    v.onpause = () => {
      if (playing && !holding && v.paused && !v.ended) pause();
    };
  });
  left.onseeking = () => sync(true);
  left.onseeked = () => { sync(!playing); showTime(left.currentTime); };
  left.onratechange = () => {
    if (right.playbackRate !== left.playbackRate) right.playbackRate = left.playbackRate;
    sync(true);
  };
  $('#position').oninput = e => $('#split').style.setProperty('--pos',e.target.value + '%');
  $('#previous-frame').onclick = () => jump((moment + current().keyframes.length - 1) % current().keyframes.length);
  $('#next-frame').onclick = () => jump((moment + 1) % current().keyframes.length);
  $('#pair').onclick = () => { paired = !paired; renderFrame(); };
  const wipe = $('#wipe');
  function expandWipe(on) {
    wipe.classList.toggle('expanded',on);
    $('#fullscreen span').textContent = on ? 'Exit Fullscreen' : 'Open Fullscreen';
  }
  $('#fullscreen').onclick = async () => {
    if (document.fullscreenElement) return document.exitFullscreen();
    if (wipe.classList.contains('expanded')) return expandWipe(false);
    try { await wipe.requestFullscreen(); }
    catch { expandWipe(true); }
  };
  document.onfullscreenchange = () => expandWipe(document.fullscreenElement === wipe);
  const modal = $('#modal');
  function zoom(native) {
    $('.viewer').classList.toggle('native',native);
    mark('#zoom button','native',native);
    $('.viewer').scrollTo(0,0);
  }
  $$('#zoom button').forEach(b => b.onclick = () => zoom(b.dataset.native === 'true'));
  $('#lightbox').onclick = $('#sheet button').onclick = () => {
    pause();
    $('#caption').textContent = current().title + ' · 9 segments';
    $('.viewer img').src = current().compare_sheet_url;
    zoom(false);
    modal.showModal();
  };
  $('#close').onclick = () => modal.close();
  modal.onclick = e => { if (e.target === modal) modal.close(); };
  document.addEventListener('keydown',e => {
    if (modal.open || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'Escape' && !document.fullscreenElement) expandWipe(false);
    if (mode !== 'video' || e.target.closest('input:not([type=range]),select,textarea,[contenteditable]')) return;
    const key = e.key.toLowerCase();
    if (key === ' ') {
      e.preventDefault();
      if (!e.repeat) togglePlay();
    } else if (['j','l','[',']'].includes(key)) {
      e.preventDefault();
      seek((left.readyState ? left.currentTime : seekTarget) + ('j['.includes(key) ? -2 : 2));
    }
  });
  loadTask(0);
  setFeature(2);
  $('#prev-feature').onclick = () => setFeature(feature - 1);
  $('#next-feature').onclick = () => setFeature(feature + 1);
  $('#open-feature').onclick = () => { openFilm(feature); jump(featuredFrames[feature]); togglePlay(); };
}

// Cost ledger and GPU job provenance
const parts = [
  ['uncached','Uncached in','#38bdf8'],['cached','Cached in','#0284c7'],
  ['output','Output','#f5a524'],['compute','H20 GPU','#a78bfa']
];
const engines = {blender:['Blender H20','#a78bfa'],threejs:['Three.js','#56b4e9'],python2d:['Python 2D','#f5a524']};
const legend = entries => entries.map(([label,color]) => `<span><i style="background:${color}"></i>${label}</span>`).join('');
const scopeName = () => $('#gpu').selectedOptions[0].text;
function renderInsight(c,t) {
  const sentence = (key, label) => {
    const d = t[key] - c[key];
    return `${label} <strong class="${tone(-d)}">${d < 0 ? 'falls by ' : d > 0 ? 'rises by ' : 'is unchanged at '}${money(Math.abs(d || c[key]))}${d ? ' (' + pct(change(c[key],t[key]),2) + ')' : ''}</strong>`;
  };
  const gpuPair = (i, withMode = false) => {
    const [a,b] = arms(tasks[i]);
    const hours = v => `<b>${fixed(v.gpu.total_gpu_hours)}h</b>${withMode ? ' <code>' + v.gpu.agent_jobs[0].mode + '</code>' : ''}`;
    return hours(b) + ' vs ' + hours(a);
  };
  const result = scope === 'api' ? 'The current estimate excludes all GPU time.' :
    scope === 'clean' ? 'Only clean re-renders count toward GPU cost.' :
    t.compute - c.compute > c.llm - t.llm && t.llm < c.llm ? 'Extra H20 time outweighs the API savings.' :
    t.compute > c.compute ? 'Treatment uses more H20 time.' : 'All H20 hours are included.';
  html('#insight', `<div><h3>${sentence('llm','LLM API cost')} · ${sentence('total','Total cost')}</h3>
    <p>${result} The largest increases in logged H20 time came from Concorde (${gpuPair(5,true)}) and Gummy Bears (${gpuPair(1)}), Treatment vs Control.</p></div>
    <div><small>H20 cost · ${currency}</small><strong>${pair(money(c.compute),money(t.compute))}</strong></div>`);
  $('#cost-unit').textContent = currency + ' · C / T';
  $('#scope-note').textContent = currency + ' · ' + scopeName() + ' · Hours show all logged usage';
}
const header = labels => '<thead><tr>' + labels.map(s => '<th scope="col">' + s + '</th>').join('') + '</tr></thead>';
function renderTable() {
  function rows(label, runs) {
    const amounts = runs.map(costs);
    return runs.map((a,j) => {
      const gpu = a.gpu ?? a, code = a.code ?? a, tk = a.tokens ?? a, cost = amounts[j];
      return `<tr><th scope="row">${esc(label)} <b class="${armClass[j]}">${names[j][0]}</b></th>
        <td>${num(tk.uncached_input_tokens)}</td><td>${num(tk.cached_input_tokens)}</td><td>${fixed(tk.cache_hit_pct)}%</td>
        <td>${num(tk.output_tokens)}</td><td>${num(code.authored_tokens)}</td>
        <td>${fixed(gpu.agent_gpu_hours,4)}</td><td>${fixed(gpu.rerender_gpu_hours,4)}</td><td>${fixed(gpu.total_gpu_hours,4)}</td>
        <td>${money(cost.llm)}</td><td class="violet">${money(cost.compute)}</td><td><b>${money(cost.total)}</b></td>
        <td>${j ? deltaChip(change(amounts[0].total,cost.total),runs[0].tokens ? 1 : 2) : '—'}</td></tr>`;
    }).join('');
  }
  html('#breakdown',header(['Task / Arm','Uncached In','Cached In','Cache Hit','Output','Authored Code','Agent GPU-h','Re-render GPU-h','Total GPU-h','LLM Cost','GPU Cost','Total Cost','Δ%']) +
    tasks.map(t => '<tbody>' + rows(t.short_title,arms(t)) + '</tbody>').join('') +
    '<tfoot>' + rows('Aggregate Total (6 Tasks)',ids.map(id => aggregate[id])) + '</tfoot>');
}
function renderJobs() {
  const groups = tasks.filter(t => t.engine === 'blender').flatMap(t => arms(t).map((a,i) => {
    const gpu = a.gpu;
    function jobRow(job, stage) {
      const mode = job.mode ?? a.gpu_util_summary.split('(')[1].split(',')[0];
      const hardware = job.gpus === 32 ? '4×8 = 32' : job.gpus;
      return `<tr><th>${esc(t.short_title)} <b class="${armClass[i]}">${names[i][0]}</b></th>
        <td>${stage}${job.node != null ? ' · Node ' + job.node : ''}</td>
        <td>${esc(job.job_id)}${job.note ? '<br>' + esc(job.note) : ''}</td><td>${esc(mode)}</td>
        <td>${hardware}</td><td>${fixed(job.wall_s)}</td><td>${fixed(job.render_s)}</td><td>${num(job.files)}</td><td>${fixed(job.gpu_s/3600,4)}</td></tr>`;
    }
    return `<tbody>${gpu.agent_jobs.map(j => jobRow(j,'Agent')).join('')}${gpu.rerender_jobs.map(j => jobRow(j,'Re-render')).join('')}
      <tr><td colspan="9">Lookdev · ${gpu.agent_lookdev_1gpu_frames} frames · ${fixed(gpu.agent_lookdev_1gpu_hours,4)} GPU-h &nbsp; / &nbsp; Failed or aborted submits · ${gpu.failed_or_aborted_submits}</td></tr></tbody>`;
  }));
  html('#method', `<p>${esc(data.meta.gpu_methodology)}</p><p>GPU-hours are rounded independently to four decimals. Concorde’s 32-GPU re-render is listed by node where available.</p>
    <div class="scroll" tabindex="0" role="region" aria-label="H20 batch jobs"><table>
    ${header(['Task / Arm','Stage','H20 job ID','Mode','H20 GPUs','Wall s','Render s','Files','GPU-h'])}${groups.join('')}</table></div>`);
}

// Both charts use pixel-based view boxes. Reflow labels whenever a panel resizes.
const txt = (x,y,s,cls='',anchor='middle') => `<text x="${x}" y="${y}" text-anchor="${anchor}" class="${cls}">${esc(s)}</text>`;
const line = (x,y,X,Y,cls='gridline') => `<path d="M${x} ${y}L${X} ${Y}" class="${cls}"/>`;
const svg = (w,h,body,label) => `<svg viewBox="0 0 ${w} ${h}" role="group" aria-label="${label}">${body}</svg>`;
const shortMoney = n => {
  const v = n * factor();
  if (v < 1000) return symbol() + fixed(v);
  return symbol() + Intl.NumberFormat('en',{notation:'compact',maximumFractionDigits:1}).format(v);
};
function niceStep(x) {
  const scale = 10 ** Math.floor(Math.log10(x || 1));
  return [1,1.25,1.5,2,2.5,3,4,5,6,8,10].find(n => n * scale >= x) * scale;
}
function barsChart() {
  const width = $('#bars').clientWidth;
  if (!width) return;
  const runs = tasks.map(t => arms(t).map(costs));
  const high = Math.max(...runs.flat().map(v => v.total * factor()),.01);
  const step = niceStep(high / 4);
  const columns = width < 515 ? (width < 312 ? 2 : 3) : 6;
  const height = columns === 6 ? 354 : 258;
  const w = Math.max(width, columns * 89 + 43);
  let body = '';
  for (let row = 0; row < tasks.length / columns; row++) {
    const base = height * (row + 1) - 74, h = height - 103;
    const margin = 43, gap = (w - margin) / columns;
    for (let n = 0; n <= 4; n++) {
      const y = base - n * h / 4;
      body += line(margin,y,w,y) + txt(margin-6,y+3,shortMoney(n*step/factor()).replace(/\.00$/,'').replace(/\.0$/,''),'tick','end');
    }
    for (let j = 0; j < columns; j++) {
      const i = row * columns + j, mid = margin + (j + .5) * gap;
      const bw = Math.min(32,gap * .32);
      runs[i].forEach((v,k) => {
        const x = mid + (k ? 1 : -1) * gap * .235;
        let y = base;
        const label = tasks[i].short_title + ' ' + names[k] + ' ' + money(v.total);
        body += `<g class="bar" tabindex="0" data-index="${i}" data-arm="${k}" aria-label="${esc(label)}"><rect x="${x-gap*.23}" y="${base-h-24}" width="${gap*.46}" height="${h+44}" fill="transparent"/>`;
        for (const [key,,color] of parts) {
          const size = h * v[key] * factor() / (4*step);
          y -= size;
          body += `<rect x="${x-bw/2}" y="${y}" width="${bw}" height="${size}" fill="${color}"/>`;
        }
        body += txt(x,y-7,shortMoney(v.total),'total') + txt(x,base+15,names[k][0],armClass[k]) + '</g>';
      });
      const diff = change(runs[i][0].total,runs[i][1].total);
      const cls = tone(-diff);
      body += txt(mid,base+34,tasks[i].short_title,'task-label') +
        `<rect x="${mid-30}" y="${base+43}" width="60" height="19" rx="5" class="${cls}" opacity=".12"/>` +
        txt(mid,base+56,pct(diff),cls);
    }
  }
  html('#bars',svg(w,height * tasks.length / columns,body,'Control and Treatment costs by task'));
  $$('.bar').forEach(g => {
    const i = +g.dataset.index, j = +g.dataset.arm;
    const v = runs[i][j];
    bindTip(g, `<strong class="${armClass[j]}">${tasks[i].short_title} · ${names[j]}</strong>` +
      [['Uncached in',v.uncached],['Cached in',v.cached],['Output',v.output],['Agent GPU',v.agent],['Re-render GPU',v.rerender],['Total',v.total]]
        .map(([k,value]) => `<div>${k}<b>${money(value,4)}</b></div>`).join(''));
  });
}

function scatterChart() {
  const width = $('#scatter').clientWidth;
  if (!width) return;
  const w = Math.max(width,335), h = width < 515 ? 425 : 354;
  const l = 43, r = w-20, top = 29, bottom = h-52;
  const codeAxis = axis === 'code';
  const points = tasks.map((t,i) => {
    const [a,b] = arms(t).map(costs);
    const costDelta = change(a.total,b.total), tokens = t.deltas_pct.authored_tokens;
    return {i,task:t, tokens,costDelta,dx:codeAxis ? tokens : costDelta, dy:t.quality.overall.delta};
  });
  const values = points.map(p => p.dx);
  const spacing = niceStep((Math.max(10,...values) - Math.min(-10,...values))/5);
  const min = Math.floor(Math.min(-10,...values.map(x => x * 1.12)) / spacing) * spacing;
  const max = Math.ceil(Math.max(10,...values.map(x => x * 1.12)) / spacing) * spacing;
  const X = v => l + (r-l)*(v-min)/(max-min);
  const Y = v => top + (bottom-top)*(.2-v);
  const zero = X(0), horizon = Y(0);
  let body = `<rect x="${l}" y="${top}" width="${zero-l}" height="${horizon-top}" fill="#22c55e" opacity=".06"/>
    <rect x="${l}" y="${horizon}" width="${zero-l}" height="${bottom-horizon}" fill="#f5a524" opacity=".036"/>
    <rect x="${zero}" y="${horizon}" width="${r-zero}" height="${bottom-horizon}" fill="#ef4444" opacity=".06"/>`;
  const stride = Math.ceil((max-min)/spacing / Math.floor((r-l)/51));
  for (let n = min; n <= max; n+=spacing) {
    body += line(X(n),top,X(n),bottom,n ? 'gridline':'zero');
    if (!(Math.round(n/spacing) % stride)) body += txt(X(n),bottom+17,n+'%','tick');
  }
  for (let i = -4; i <= 1; i++) {
    body += line(l,Y(i/5),r,Y(i/5),i ? 'gridline':'zero') + txt(l-7,Y(i/5)+4,signed(i/5,1),'tick','end');
  }
  body += txt(l,13,'Astra quality Δ (T − C)','axis-label','start') +
    txt(w/2,h-7,codeAxis ? 'Authored code tokens Δ%' : 'Total cost Δ%','axis-label');
  const area = zero - l;
  if (area > 55) body += txt(l+7,top+18,'Win-Win','zone','start');
  if (area > 83) body += txt(l+6,bottom-8,(area > 156 ? (codeAxis ? 'Smaller' : 'Cheaper') + ' · ' : '') + 'Slight trade-off','zone','start');
  if (r - zero > 74) body += txt(r-6,bottom-8,(r-zero>140 ? (codeAxis ? 'Larger' : 'Costlier') + ' · ' : '') + 'Lower quality','zone','end');
  points.forEach(p => { p.x = X(p.dx); p.y = Y(p.dy); });
  // Search nearby baselines and penalize collisions with any point or previous label.
  const taken = points.map(p => [p.x-9,p.y-9,p.x+9,p.y+9]);
  let labels = '', dots = '';
  for (const p of points) {
    const length = p.task.short_title.length * 6.15 + 6;
    const candidates = [];
    for (const offset of [0,-17,17,-33,33,-49,49,-65,65]) {
      for (const start of [p.x+10,p.x-length-10,p.x-length/2]) {
        const x = Math.max(l+2,Math.min(r-length,start)), y = p.y + offset;
        if (y < horizon + 9 || y > bottom-26) continue;
        const hits = taken.filter(([a,b,c,d]) => x < c && x+length > a && y-9 < d && y+9 > b).length;
        const distance = Math.hypot(Math.max(x-p.x,p.x-x-length,0),offset);
        candidates.push({x,y,cost:hits * 1000 + distance});
      }
    }
    const {x,y} = candidates.sort((a,b) => a.cost - b.cost)[0];
    taken.push([x,y-9,x+length,y+9]);
    const color = engines[p.task.engine][1];
    if (y !== p.y) body += line(p.x,p.y,Math.max(x+5,Math.min(x+length-5,p.x)),y,'leader');
    labels += txt(x+length/2,y+4,p.task.short_title,'point-label');
    dots += `<g tabindex="0" role="button" data-point="${p.i}" aria-label="Load ${esc(p.task.title)} in theater" transform="translate(${p.x} ${p.y})" fill="${color}">
      <circle r="11" opacity=".12"/><circle r="5.5" stroke="#11151f" stroke-width="1.5"/></g>`;
  }
  html('#scatter',svg(w,h,body+labels+dots,'Quality and efficiency by task'));
  $$('[data-point]').forEach((g,i) => {
    const p = points[i];
    bindTip(g, `<strong>${esc(p.task.short_title)}</strong><div>Quality Δ<b>${sign(p.dy)+score(Math.abs(p.dy))}</b></div>
      <div>Cost Δ<b>${pct(p.costDelta)}</b></div><div>Code Δ<b>${pct(p.tokens)}</b></div><small>Open in theater ↗</small>`);
    g.onclick = () => { hideTip(); openFilm(i); };
    g.onkeydown = e => { if (['Enter',' '].includes(e.key)) { e.preventDefault(); e.stopPropagation(); g.onclick(); } };
  });
}
function hideTip() { $('#tip').hidden = true; }
function bindTip(element, content) {
  const tip = $('#tip');
  element.onpointermove = element.onpointerenter = element.onfocus = e => {
    const rect = element.getBoundingClientRect();
    const x = e.clientX ?? rect.x + rect.width/2, y = e.clientY ?? rect.y;
    tip.innerHTML = content;
    tip.hidden = false;
    tip.style.left = Math.max(6,Math.min(innerWidth - tip.offsetWidth - 8,x + 14)) + 'px';
    tip.style.top = Math.max(6,y + tip.offsetHeight + 20 > innerHeight ? y - tip.offsetHeight - 12 : y+12) + 'px';
  };
  element.onpointerleave = element.onblur = hideTip;
}
function renderCharts() {
  hideTip();
  barsChart();
  scatterChart();
}

// Quality scores are judge-supplied, including independently rounded means.
const verdict = q => q.verdict === 'MIXED_OR_PARITY' ? chip('Mixed / parity','neutral') : chip('Slight regression','warn');
function dimension(i,j) {
  const q = tasks[i]?.quality;
  if (j === data.dimensions_schema.length) {
    if (q) return {...q.overall, name:'Overall', weight:1, justification:q.overall.note};
    const [a,b] = ids.map(id => aggregate[id]);
    return {name:'Overall',weight:1,control:a.astra_quality_mean,treatment:b.astra_quality_mean,delta:aggregate.delta.astra_quality_delta};
  }
  const dim = data.dimensions_schema[j];
  if (q) return q.dimensions.find(v => v.id === dim.id);
  const mean = aggregate.dimensions_mean.find(v => v.id === dim.id);
  return {name:dim.name,control:mean.control_mean,treatment:mean.treatment_mean,delta:mean.delta_mean};
}
function renderMatrix() {
  const columns = [...data.dimensions_schema.map(d => d.short_name), 'Overall'];
  function row(i) {
    const t = tasks[i];
    return `<tr><th scope="row">${t ? esc(t.short_title) : '6-Task Mean'}</th>${columns.map((col,j) => {
      const d = dimension(i,j), n = d.delta;
      const color = n > 0 ? '34,197,94' : n < -.6 ? '239,68,68' : n < 0 ? '245,165,36' : '150,164,188';
      return `<td><button data-cell="${i}-${j}" style="background:rgba(${color},${.055 + Math.min(.3,Math.abs(n)*.19)})">
        ${fixed(d.control)} → ${fixed(d.treatment)}<strong class="${n < 0 && n >= -.6 ? 'warn' : tone(n)}">${signed(n)}</strong></button></td>`;
    }).join('')}<td>${t ? verdict(t.quality) : '—'}</td></tr>`;
  }
  html('#heatmap',header(['Task',...columns,'Verdict']) + '<tbody>' + tasks.map((_,i) => row(i)).join('') + '</tbody><tfoot>' + row(tasks.length) + '</tfoot>');
  function inspect(b) {
    const [i,j] = b.dataset.cell.split('-').map(Number), d = dimension(i,j);
    $('#heatmap .selected')?.classList.remove('selected');
    b.classList.add('selected');
    const weight = d.weight ? 'Weight ' + Math.round(d.weight * 100) + '%' : 'Task-specific weights';
    const meanNotes = () => '<details><summary>Inspect all six justifications</summary>' + tasks.map((t,index) => {
      const item = dimension(index,j);
      return `<p><b>${esc(t.short_title)} · ${Math.round(item.weight * 100)}%</b> &nbsp; ${esc(item.justification)}</p>`;
    }).join('') + '</details>';
    html('#inspect', `<div><strong>${esc(tasks[i]?.title ?? '6-Task Mean')} · ${esc(d.name)}</strong>${chip(weight)}
      <b>${pair(score(d.control),score(d.treatment))}</b>${chip('Δ ' + sign(d.delta) + score(Math.abs(d.delta)),tone(d.delta))}</div>
      ${d.justification ? '<p>' + esc(d.justification) + '</p>' : meanNotes()}`);
  }
  $$('[data-cell]').forEach(b => b.onpointerenter = b.onclick = b.onfocus = () => inspect(b));
  inspect($('[data-cell]'));
}
const behavior = [
  ['shell_cmds','Shell cmds'], ['visual_fix_cycles','Visual-fix cycles'], ['post_full_fix_cycles','Post-full fix'],
  ['view_image_calls','view_image'], ['preview_cmds','Previews'], ['qa_cmds','QA cmds'], ['subagents','Subagents'], ['tmp_staged_concat','/tmp concat']
];
function clauses(values) {
  const items = new Map();
  for (const v of values) {
    const file = v.match(/(SKILL|stacks|nano_c2v_prefix)\.md/)?.[0];
    const range = v.match(/L\d+(?:[–-]L?\d+)?/)?.[0];
    const key = file && range ? file + range.replace(/[L]/g,'').replaceAll('-','–') : v.replace(/[, ]/g,'');
    if (!items.has(key) || v.length < items.get(key).length) items.set(key,v);
  }
  return '<div class="clauses">' + [...items.values()].map(v => chip(esc(v))).join('') + '</div>';
}
let filter = 'all';
const categories = ['Regressions','Improvements','Skill Recommendations'];
function matches(item) {
  if (filter === 'high') return item.severity === 'High';
  if (filter === 'skill') return item.cause_type !== 'stochastic';
  if (filter === 'stochastic') return item.cause_type === 'stochastic';
  return true;
}
function auditItems(index, tab) {
  const el = $$('.audit')[index], q = tasks[index].quality;
  const results = [q.regressions.filter(matches),q.improvements,q.recommendations];
  $$('.audit-tabs button',el).forEach((b,j) => {
    b.textContent = categories[j] + ' (' + results[j].length + ')';
    b.setAttribute('aria-pressed',j === tab);
  });
  $('.count',el).textContent = (filter === 'all' ? '' : results[0].length + '/') + q.regressions.length + ' regressions';
  $('.findings',el).innerHTML = results[tab].map(item => {
    const severity = item.severity === 'High' ? 'bad' : item.severity === 'Medium' ? 'warn' : '';
    return `<article class="finding f${tab}"><div>${chip(esc(item.id),['bad','good','c'][tab])}
      ${tab === 0 ? chip(item.severity,severity) + chip(esc(item.cause_type)) : ''}</div>
      <h4>${rich(item.title)}</h4>
      ${tab === 0 ? `<p><b>Evidence</b> ${rich(item.evidence)}</p><p><b>Root cause</b> ${rich(item.root_cause)}</p>` :
        `${item.target ? '<p><b>Target</b> ' + rich(item.target) + '</p>' : ''}<p>${rich(item.summary)}</p>`}
      ${item.clauses ? clauses(item.clauses) : ''}</article>`;
  }).join('') || '<p>No regressions match this filter for this task.</p>';
}
function renderAudits() {
  const a = aggregate.audit_rollup;
  const recs = tasks.reduce((n,t) => n + t.quality.recommendations.length,0);
  html('#rollup',[
    [a.regressions_total,'Regressions','bad'],[a.regressions_high,'High','bad'],
    [a.regressions_skill_induced,'Skill-induced','warn'],[a.regressions_mixed_indirect,'Mixed / indirect-skill','warn'],
    [a.regressions_stochastic,'Stochastic',''],[a.improvements_total,'Improvements','good'],[recs,'Skill recommendations','c']
  ].map(([n,label,cls]) => chip(`<b class="${cls}">${n}</b> ${label}`)).join(''));
  html('#audits',tasks.map((t,i) => {
    const q = t.quality, o = q.overall;
    const attribution = [...q.skill_clauses,...q.regressions.flatMap(v => v.clauses),...q.recommendations.flatMap(v => v.clauses)];
    return `<details class="panel audit" ${i === active ? 'open' : ''}><summary>
      ${icon('down')}<strong>${esc(t.title)}</strong>${chip(esc(t.category))}${verdict(q)}
      <b class="overall">${pair(score(o.control),score(o.treatment))} <span class="${tone(o.delta)}">(${signed(o.delta)})</span></b>
      <span class="count bad"></span><span class="good">${q.improvement_count} improvements</span>
      <button class="basic load">${icon('play')}Load in Theater</button></summary>
      <div class="audit-content"><h4>Judge summary</h4><p>${rich(q.executive_summary)}</p>
      <h4>Trajectory comparison</h4><div class="behavior">${behavior.map(([key,name]) => {
        const values = arms(t).map(run => run.trajectory[key]).map(v => typeof v === 'boolean' ? (v ? 'Yes' : 'No') : v);
        return `<div>${name}<strong>${pair(...values)}</strong></div>`;
      }).join('')}</div>
      <h4>Skill clause attribution</h4>${clauses(attribution)}
      <div class="tabs audit-tabs">${categories.map(() => '<button></button>').join('')}</div>
      <div class="findings"></div></div></details>`;
  }).join(''));
  $$('.audit').forEach((el,i) => {
    $('.load',el).onclick = e => { e.preventDefault(); openFilm(i); };
    $$('.audit-tabs button',el).forEach((b,j) => b.onclick = () => auditItems(i,j));
    auditItems(i,0);
  });
  mark('#filter button','filter',filter);
  $$('#filter button').forEach(b => b.onclick = () => {
    filter = b.dataset.filter;
    mark('#filter button','filter',filter);
    tasks.forEach((_,i) => auditItems(i,0));
  });
  $('#expand').onclick = () => $$('.audit').forEach(el => el.open = true);
  $('#collapse').onclick = () => $$('.audit').forEach(el => el.open = false);
}

async function start() {
  const response = await fetch('./data.json');
  if (!response.ok) throw Error('Local data unavailable');
  data = await response.json();
  ({tasks,aggregate,pricing} = data);
  ids = data.meta.arms;
  const runs = ids.reduce((sum,id) => sum + aggregate[id].runs,0);
  const passed = ids.reduce((sum,id) => sum + aggregate[id].media_pass,0);
  $$('[data-icon]').forEach(el => el.innerHTML = icon(el.dataset.icon));
  html('#status',`<strong>${passed}/${runs} PASS</strong> · 1080p @ 24fps · ${esc(data.meta.model)}`);
  html('#scope-summary', `${pad(tasks.length)} tasks <span>/</span> ${runs} runs <span>/</span> xhigh reasoning`);
  html('#arms', `<span class="c">Control <code>${ids[0]}</code></span><small>vs</small><span class="t">Treatment <code>${ids[1]}</code></span>`);
  $$('.judge').forEach(el => el.textContent = data.meta.model + ' · xhigh');
  initPricing();
  initTheater();
  html('#segments',legend(parts.map(([,name,color]) => [name,color])));
  html('#engines',legend(Object.values(engines)));
  mark('#axis button','axis',axis);
  $$('#axis button').forEach(b => b.onclick = () => {
    axis = b.dataset.axis;
    mark('#axis button','axis',axis);
    scatterChart();
  });
  selectPreset(pricing.default_preset);
  renderJobs();
  renderMatrix();
  renderAudits();
  let lastWidth = 0;
  const observer = new ResizeObserver(() => {
    const width = $('#bars').clientWidth;
    if (lastWidth === width) return;
    lastWidth = width;
    renderCharts();
    fitValues();
  });
  observer.observe($('#bars'));
  const nav = $$('nav a');
  function updateNav() {
    hideTip();
    const currentLink = nav.filter(a => $(a.hash).getBoundingClientRect().top < $('.top').offsetHeight + 70).at(-1) ?? nav[0];
    nav.forEach(a => a.classList.toggle('current',a === currentLink));
  }
  window.addEventListener('scroll',updateNav,{passive:true});
  if (nav.some(a => a.hash === location.hash)) $(location.hash).scrollIntoView({behavior:'instant'});
  updateNav();
}
start().catch(err => {
  $('#error').textContent = 'Could not load benchmark data. Reload this page to retry. ' + err.message;
  $('#error').hidden = false;
  console.error(err);
});
