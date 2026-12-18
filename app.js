'use strict';

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const html = (selector, content) => { $(selector).innerHTML = content; };
const esc = value => String(value ?? 'N/A').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const rich = value => esc(value).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');

const valid = Number.isFinite;
const num = n => valid(n) ? n.toLocaleString('en-US') : 'N/A';
const fixed = (n, digits = 2) => valid(n) ? n.toFixed(digits) : 'N/A';
const compact = n => fixed(n / 1000, 1) + 'k';
const score = n => fixed(n, 4).replace(/(\.\d\d\d?)0$/, '$1').replace(/(\.\d\d)0$/, '$1');
const sign = n => n > 0 ? '+' : n < 0 ? '−' : '';
const signed = (n, digits = 2) => valid(n) ? sign(n) + fixed(Math.abs(n), digits) : 'N/A';
const change = (a,b) => valid(a) && valid(b) && a > 0 ? (b - a) * 100 / a : null;
const pct = (n, digits = 1) => valid(n) ? signed(n,digits) + '%' : 'N/A';
const tone = n => n > 0 ? 'good' : n < 0 ? 'bad' : 'neutral';
const chip = (label, cls = '') => `<span class="chip ${cls}">${label}</span>`;
const timeoutNote = 'The 5,400s agent timeout occurred before turn.completed. LLM usage is unavailable. V3 clean harness rerenders passed 6/6.';
const missing = (text = 'N/A (5400s)') => `<span class="na" title="${timeoutNote}">${text}</span>`;
const timeoutTag = () => missing('5400s timeout · clean rerender');
const names = ['Control','V2','V3'], codes = ['C','V2','V3'], classes = ['c','v2','v3'];
const arm = i => `<b class="arm ${classes[i]}">${codes[i]}</b>`;
const trio = values => values.map((value,i) => `<span class="${classes[i]}">${arm(i)}${value}</span>`).join('');
const pairs = [[0,2],[1,2],[0,1]];
const fields = ['control','v2','v3'];
const deltaKeys = ['delta_v3_c','delta_v3_v2','delta_v2_c'];
const verdictKeys = ['verdict_vs_control','verdict_vs_v2','verdict_v2_vs_control'];
const frameKeys = ['noskill_url','nanoskill_url','v3_url'];
const featuredFrames = [3,5,4,3,0,3];
const pad = n => String(n).padStart(2, '0');
function timecode(seconds) {
  const ticks = Math.round(seconds * 10);
  return pad(Math.floor(ticks / 600)) + ':' + pad(Math.floor(ticks / 10) % 60) + '.' + ticks % 10;
}

const paths = {
  trio:'M2 5h5v14H2zM9.5 5h5v14h-5zM17 5h5v14h-5z',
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
const money = (usd, digits = 2) => valid(usd) ? symbol() + fixed(usd * factor(), digits) : 'N/A';
const rateFields = [
  ['uncached_in_per_m', 'Uncached input', '1M tok', .25],
  ['cached_in_per_m', 'Cached input', '1M tok', .025],
  ['out_per_m', 'Output', '1M tok', .5],
  ['h20_gpu_per_hr', 'H20 GPU', 'GPU-hr', .1]
];
const arms = t => ids.map(id => t.arms[id]);

let billing = 'paired', frontier = 0, rubric = 0;
const totals = paired => ids.map(id => (paired ? aggregate.paired_n4 : aggregate)[id]);
const inScope = () => tasks.filter(t => billing === 'all' || t.in_paired_n4);
const scopeName = () => $('#gpu').selectedOptions[0].text;
const engines = {blender:['Blender H20','#b197fa'],threejs:['Three.js','#56b4e9'],python2d:['Python 2D','#f5a524']};

function choices(selector, key, initial, onChange) {
  const buttons = selector + ' button';
  mark(buttons,key,initial);
  $$(buttons).forEach(b => b.onclick = () => {
    mark(buttons,key,b.dataset[key]);
    onChange(b.dataset[key]);
  });
}
function comparison(selector, onChange) {
  html(selector,pairs.map(([a,b],i) => {
    const [first,last] = selector === '#pairs' ? [a,b] : [b,a];
    return `<button data-comparison="${i}"><span class="${classes[first]}">${names[first]}</span> vs <span class="${classes[last]}">${names[last]}</span></button>`;
  }).join(''));
  choices(selector,'comparison',0,value => onChange(+value));
}

function setFeature(index) {
  feature = (index + tasks.length) % tasks.length;
  const t = tasks[feature], k = t.keyframes[featuredFrames[feature]];
  $('#featured').src = k.v3_url;
  $('#featured').alt = t.title + ' · V3 · ' + k.beat_label;
  html('#feature-label',`${arm(2)} ${esc(t.short_title)} <span>${timecode(k.t_sec)}</span>`);
}

// Run-level and aggregate billing share one calculation. Missing LLM usage
// invalidates blended totals, but GPU accounting remains independent.
function costs(run) {
  const tk = run.tokens ?? run, gpu = run.gpu ?? run;
  const known = tk.llm_usage_available !== false && tk.llm_complete !== false &&
    [tk.uncached_input_tokens,tk.cached_input_tokens,tk.output_tokens].every(valid);
  const uncached = known ? tk.uncached_input_tokens * rates.uncached_in_per_m / 1e6 : null;
  const cached = known ? tk.cached_input_tokens * rates.cached_in_per_m / 1e6 : null;
  const output = known ? tk.output_tokens * rates.out_per_m / 1e6 : null;
  const llm = known ? uncached + cached + output : null;
  const hours = scope === 'all' ? gpu.total_gpu_hours : scope === 'clean' ? gpu.rerender_gpu_hours : 0;
  const compute = hours * rates.h20_gpu_per_hr;
  const rerender = scope === 'api' ? 0 : gpu.rerender_gpu_hours * rates.h20_gpu_per_hr;
  const agent = scope === 'all' ? gpu.agent_gpu_hours * rates.h20_gpu_per_hr : 0;
  return {uncached,cached,output,llm,compute,agent,rerender,total:known ? llm + compute : null};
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
  $('a[href="#pricing"]').onclick = () => {
    if ($('#rates').hidden) $('#fold').click();
  };
  $('#fold').onclick = () => {
    const hidden = $('#rates').hidden = !$('#rates').hidden;
    $('.disclosure').hidden = hidden;
    $('#fold').setAttribute('aria-expanded', !hidden);
    html('#fold', icon(hidden ? 'down' : 'up'));
  };
  $('#note').innerHTML = esc(pricing.subscription_note).replace('prolite','<strong>prolite</strong>').replace('rate-based API + H20 cloud compute equivalents','<strong>rate-based API + H20 cloud compute equivalents</strong>');
}


function overview() {
  const six = totals(false), four = totals(true);
  const api = four.map(costs), gpu = six.map(costs);
  const detail = (label,values) => `<span>${label} <b>${values.join(' / ')}</b></span>`;
  const deltas = (values, quality = false) => [0,1].map(i => {
    const delta = quality ? values[2]-values[i] : change(values[i],values[2]);
    return chip(`V3 vs ${codes[i]} <b>${quality ? signed(delta) : pct(delta)}</b>`,tone(quality ? delta : -delta));
  }).join('');
  function metric(name,glyph,sample,values,sub,lines) {
    return `<article class="panel metric">
      <h4>${icon(glyph)}${name}<small>${sample}</small></h4>
      <div class="value">${trio(values)}</div>
      <div class="metric-sub">${sub}</div>
      <div class="detail">${lines.join('<i>·</i>')}</div></article>`;
  }
  const passed = six.reduce((n,a) => n + a.media_pass,0);
  const runs = six.reduce((n,a) => n + a.runs,0);
  html('#kpis',
    metric('Media Pass & Delivery','check',`${passed} / ${runs} PASS`,six.map(a => a.media_pass + '/' + a.runs),
      `<strong>Agent direct</strong> ${six.map(a => a.agent_completed + '/' + a.runs).join(' · ')}`,
      [`<span class="warn">${six[2].timed_out_runs}× 5400s timeout</span>`,`V3 clean rerender ${six[2].rerender_ok}/${six[2].runs}`]) +
    metric('Authored Code Tokens','code','n=6',six.map(a => compact(a.authored_tokens)),deltas(six.map(a => a.authored_tokens)),
      [detail('Files',six.map(a => a.src_files)),detail('Pure code',six.map(a => compact(a.pure_code_tokens)))]) +
    metric('Paired LLM Input','api','n=4',four.map(a => fixed(a.input_tokens/1e6,1)+'M'),deltas(four.map(a => a.input_tokens)),
      ['4 complete runs (L/S/B/D)',detail('Output',four.map(a => fixed(a.output_tokens/1000,0)+'k'))]) +
    metric('LLM API Cost','wallet','paired n=4',api.map(a => money(a.llm)),deltas(api.map(a => a.llm)),
      [detail('Blended n=4',api.map(a => money(a.total)))]) +
    metric('H20 GPU-Hours','gpu','Cluster · n=6',six.map(a => fixed(a.total_gpu_hours)+'h'),deltas(six.map(a => a.total_gpu_hours)),
      [detail('GPU',gpu.map(a => money(a.compute))),`<span class="split-hours" tabindex="0" title="${six.map((a,i) => codes[i]+' '+fixed(a.agent_gpu_hours,4)+'h + '+fixed(a.rerender_gpu_hours,4)+'h').join(' · ')}">Agent + Re-render ${icon('info')}</span>`]) +
    metric('Astra xhigh Quality','star','n=6',six.map(a => fixed(a.astra_quality_mean)),deltas(six.map(a => a.astra_quality_mean),true),
      [detail('Picture',six.map(a => fixed(a.picture_only_mean))),detail('Audio',six.map(a => fixed(a.audio_only_mean)))+
        ' <span class="good">('+signed(aggregate.deltas.v3_vs_v2.audio_only_delta)+' vs V2)</span>'])
  );
  bindTip($('.split-hours'),'<strong>Agent + Re-render · H20 hours</strong>'+six.map((a,i) =>
    `<div>${arm(i)}<b>${fixed(a.agent_gpu_hours,4)} + ${fixed(a.rerender_gpu_hours,4)}</b></div>`).join(''));
}
function refreshCosts() {
  mark('#presets button','preset',preset);
  $('#custom').hidden = preset !== 'custom';
  overview();
  $$('.task-cost').forEach((el,i) => {
    const v = costs(arms(tasks[i])[2]);
    el.innerHTML = valid(v.total) ? `V3 blended <b>${money(v.total)}</b>` : timeoutTag();
  });
  renderInsight();
  renderTable();
  renderCharts();
}


// The active set is always in screen order. Its first player owns the clock.
const videos = $$('.screens video');
let live = [], audio = -1, mode = 'dual', pairIndex = 0, moment = 0, paired = false, sheetType = '3';
let playing = false, holding = false, generation = 0, raf = 0, position = 0;
const current = () => tasks[active];
const ready = v => !v.seeking && v.readyState >= 2;
const clock = () => live[0]?.readyState ? live[0].currentTime : position;
function showTime(seconds) {
  position = Math.min(current().duration_s,Math.max(0,seconds));
  $('#timeline').value = position;
  $('#timeline').style.setProperty('--elapsed',position / current().duration_s * 100 + '%');
  $('#now').textContent = timecode(position);
  if (live.length) {
    const i = current().keyframes.findLastIndex(k => k.t_sec <= position + .025);
    if (i !== moment || $('#moments').dataset.selected !== String(i)) {
      moment = Math.max(0,i);
      highlightMoment(i);
    }
  }
}
function highlightMoment(i) {
  $('#moments').dataset.selected = i;
  mark('#moments button','moment',i);
}
function playButton() {
  html('#play',icon(playing ? 'pause' : 'play'));
  $('#play').setAttribute('aria-label',(playing ? 'Pause' : 'Play') + ' active videos');
}
function holdClocks() {
  if (holding) return;
  holding = true;
  generation++;
  live.forEach(v => v.pause());
}
function sync(force = false) {
  const master = live[0];
  if (!master?.readyState) return;
  const others = live.slice(1).filter(v => v.readyState);
  const drift = v => Math.abs(master.currentTime - v.currentTime);
  if (!others.some(v => drift(v) > (force ? .001 : .08))) return;
  if (playing) holdClocks();
  // Once stopped, issue any necessary seeks together so a second long
  // decode doesn't start just as the slowest player becomes ready.
  for (const v of others) if (drift(v) > .001) v.currentTime = master.currentTime;
}
function seek(seconds) {
  const time = Math.max(0,Math.min(current().duration_s,seconds));
  if (time === current().duration_s) pause();
  if (playing) holdClocks();
  showTime(time);
  for (const v of live) if (v.readyState && Math.abs(v.currentTime-time) > .001) v.currentTime = time;
}
function pause() {
  generation++;
  playing = holding = false;
  cancelAnimationFrame(raf);
  videos.forEach(v => v.pause());
  sync(true);
  if (live.length) showTime(clock());
  playButton();
}
function playbackError() {
  pause();
  $('#play-error').textContent = 'Playback paused. Check local MP4 availability and browser codec support, then press Play.';
  $('#play-error').hidden = false;
}
async function startClocks() {
  const run = ++generation;
  holding = false;
  try {
    await Promise.all(live.map(v => v.play()));
  } catch {
    // A new task, a seek, or a pause invalidates pending play promises.
    if (generation === run) playbackError();
  }
}
function tick() {
  if (!playing) return;
  if (live.some(v => v.error)) return playbackError();
  if (live.some(v => v.ended)) return seek(current().duration_s);
  if (holding) {
    if (live.every(ready)) {
      sync(true);
      if (live.every(ready)) startClocks();
    }
  } else {
    sync();
  }
  showTime(clock());
  raf = requestAnimationFrame(tick);
}
function togglePlay() {
  if (playing) return pause();
  if (!live.length) return;
  if (clock() >= current().duration_s - .01) seek(0);
  $('#play-error').hidden = true;
  playing = true;
  playButton();
  sync(true);
  if (live.some(v => v.seeking)) holdClocks();
  if (!holding) startClocks();
  tick();
}
function setAudio(index) {
  audio = live.includes(videos[index]) ? index : -1;
  videos.forEach(v => v.muted = true);
  if (audio !== -1) videos[audio].muted = false;
  $$('#sound button').forEach(b => {
    b.disabled = +b.dataset.audio !== -1 && !live.includes(videos[+b.dataset.audio]);
  });
  mark('#sound button','audio',audio);
  $$('.speaker').forEach((b,i) => b.hidden = i !== audio);
}
function loadTask(i) {
  pause();
  live = [];
  active = i;
  moment = position = 0;
  const t = current(), q = t.quality;
  mark('#tasks button','task',active);
  $('#film-title').textContent = t.short_title;
  $('#play-error').hidden = true;
  arms(t).forEach((a,j) => {
    const v = videos[j], field = fields[j];
    const metrics = 'Picture ' + score(q.picture_only[field]) + ' · Audio ' + score(q.audio_only[field]);
    $$('.slate')[j].innerHTML = `<div class="row"><strong class="${classes[j]}">${arm(j)}
      ${esc(j ? data.meta.arm_labels[a.arm].split(' · ')[1] : 'Control · no-skill')} <span class="speaker">${icon('sound')}</span></strong>
      <span title="${metrics}">Astra <b>${score(q.overall[field])}</b></span></div>
      <div class="media-meta">${fixed(a.mp4_mib)} MiB · ${fixed(a.objective.video.video_bitrate_kbps/1000)} Mbps ·
      ${num(a.code.authored_tokens)} authored tokens · ${a.code.src_files} files
      ${a.tokens.timeout_5400s ? timeoutTag() : ''}</div>`;
    v.muted = true;
    v.poster = t.keyframes[0][frameKeys[j]];
    v.defaultPlaybackRate = v.playbackRate = Number($('#speed').value);
    v.src = a.video_url;
    v.load();
  });
  $('#timeline').max = t.duration_s;
  $('#duration').textContent = timecode(t.duration_s);
  showTime(0);
  html('#ticks',t.keyframes.map(k => `<i style="left:${k.t_sec/t.duration_s*100}%"></i>`).join(''));
  html('#moments',t.keyframes.map((k,j) => `<button data-moment="${j}"><b>t${k.idx} · ${timecode(k.t_sec)}</b>${esc(k.beat_label)}</button>`).join(''));
  $$('#moments button').forEach((b,j) => b.onclick = () => {
    if (mode === 'sheet') setMode('wipe');
    jump(j);
  });
  setMode(mode);
  telemetry(t);
}
function jump(i) {
  moment = i;
  seek(current().keyframes[i].t_sec);
  highlightMoment(i);
  if (mode === 'wipe') renderFrame();
}
function setMode(value) {
  const resume = playing;
  pause();
  mode = value;
  const moving = mode === 'dual' || mode === 'trio';
  const visible = mode === 'trio' ? [0,1,2] : mode === 'dual' ? pairs[pairIndex] : [];
  live = visible.map(i => videos[i]);
  setAudio(audio);
  videos.forEach(v => v.parentElement.hidden = !live.includes(v));
  $('.screens').className = 'screens ' + (mode === 'trio' ? 'trio' : 'dual');
  mark('#modes button','mode',mode);
  $('#pairs').hidden = !['dual','wipe'].includes(mode);
  $('#format').hidden = !$('#pairs').hidden;
  $('#video').hidden = $('#shortcut').hidden = !moving;
  $('#wipe').hidden = mode !== 'wipe';
  $('#sheet').hidden = mode !== 'sheet';
  if (moving) {
    seek(position);
    if (resume) togglePlay();
  } else if (mode === 'wipe') jump(moment);
  else showSheet();
}
function renderFrame() {
  const k = current().keyframes[moment];
  $('#frame-info').textContent = `t${k.idx} / ${timecode(k.t_sec)} · Frame ${k.frame_24fps} · ${k.beat_label}`;
  $('#split').hidden = paired;
  $('#side').hidden = !paired;
  $('#pair').setAttribute('aria-pressed',paired);
  pairs[pairIndex].forEach((j,index) => {
    const badge = $$('.corner')[index];
    badge.className = 'corner ' + classes[j];
    badge.innerHTML = arm(j) + (j ? '' : ' Control');
    const alt = `${current().title} · ${names[j]} · t${k.idx} ${k.beat_label}`;
    for (const img of [$(index ? '#after' : '#before'),$$('#side img')[index]]) {
      img.src = k[frameKeys[j]];
      img.alt = alt;
    }
  });
}
function showSheet() {
  const t = current(), three = sheetType === '3';
  mark('.sheet-select button','sheet',sheetType);
  for (const img of [$('#sheet img'),$('.viewer img')]) {
    img.src = three ? t.compare_sheet_3way_url : t.compare_sheet_2way_url;
    img.alt = t.title + ' · 9 segments · ' + (three ? 'C / V2 / V3' : 'C / V2');
  }
  $('.viewer').scrollTo(0,0);
}
function telemetry(t) {
  const runs = arms(t), q = t.quality;
  function section(title,items) {
    return `<article class="panel"><h4>${title}</h4><div class="readings">
      <div><span></span>${codes.map((_,i) => arm(i)).join('')}</div>
      ${items.map(([label,fn]) => `<div><span>${label}</span>${runs.map((a,i) => `<span class="${classes[i]}">${fn(a)}</span>`).join('')}</div>`).join('')}
      </div></article>`;
  }
  html('#telemetry',
    section('Video &amp; audio',[
      ['Loudness · LUFS',a => fixed(a.objective.audio.lufs,1)],
      ['LRA · LU',a => fixed(a.objective.audio.lra_lu,1)],
      ['Stereo width',a => fixed(a.objective.audio.stereo_width,3)],
      ['Sharpness',a => fixed(a.objective.video.edge_sharpness_laplacian)],
      ['Temporal MAD',a => fixed(a.objective.video.temporal_mad_mean,3)]
    ]) +
    section('Code economy',[
      ['Authored tokens',a => num(a.code.authored_tokens)],['Pure code',a => num(a.code.pure_code_tokens)],
      ['LOC',a => num(a.code.loc)],['Files',a => a.code.src_files]
    ]) +
    section('Compute &amp; trajectory',[
      ['H20 GPU-h',a => fixed(a.gpu.total_gpu_hours,4)],['Clean rerender',a => timecode(a.render_s)],
      ['Commands',a => a.trajectory.shell_cmds],['view_image',a => a.trajectory.view_image_calls],
      ['Visual-fix cycles',a => a.trajectory.visual_fix_cycles]
    ]) +
    `<article class="panel"><h4 class="v3">V3 craft highlight</h4><p>${rich(q.strongest_v3_dev)}</p>
      <h4 class="bad">Remaining weakness</h4><p>${rich(q.main_remaining_weakness)}</p></article>`);
}
function openFilm(i,index = 0) {
  pairIndex = index;
  mark('#pairs button','comparison',index);
  mode = 'dual';
  loadTask(i);
  $('#play').focus({preventScroll:true});
  $('.cinema').scrollIntoView();
}
function initTheater() {
  html('#tasks',tasks.map((t,i) => {
    const q = t.quality.overall;
    return `<button data-task="${i}" title="${esc(t.title)}">
      <span class="thumb"><img src="${t.keyframes[featuredFrames[i]].v3_url}" alt="${esc(t.short_title)} V3">${arm(2)}<small>${t.duration_s}s</small></span>
      <strong>${esc(t.short_title)}</strong><span class="engine" style="--engine:${engines[t.engine][1]}">${esc(t.category)}</span>
      <span class="task-deltas" title="Astra overall score difference">${[q.delta_v3_c,q.delta_v3_v2].map((d,j) => chip('V3−'+codes[j]+' '+signed(d),tone(d))).join('')}</span>
      <span class="task-cost"></span></button>`;
  }).join(''));
  $$('#tasks button').forEach((b,i) => b.onclick = () => loadTask(i));
  $$('#modes button').forEach(b => b.onclick = () => setMode(b.dataset.mode));
  comparison('#pairs',index => { pairIndex = index; setMode(mode); });
  html('#sound',['Mute',...names].map((name,i) =>
    `<button data-audio="${i-1}">${icon(i ? 'sound' : 'mute')}${name}</button>`).join(''));
  $$('#sound button').forEach(b => b.onclick = () => setAudio(+b.dataset.audio));
  $('#play').onclick = togglePlay;
  $('#timeline').oninput = e => seek(Number(e.target.value));
  $('#speed').onchange = e => {
    videos.forEach(v => v.defaultPlaybackRate = v.playbackRate = Number(e.target.value));
    sync(true);
  };
  videos.forEach(v => {
    v.onclick = togglePlay;
    v.onloadedmetadata = () => {
      if (!live.includes(v)) return;
      if (position > 0) v.currentTime = position;
      sync(true);
    };
    v.onended = () => {
      if (playing && live.includes(v) && v.ended) seek(current().duration_s);
    };
    v.onpause = () => {
      if (playing && !holding && live.includes(v) && v.paused && !v.ended) pause();
    };
    v.onseeked = () => {
      if (live[0] === v && !playing) { sync(true); showTime(clock()); }
    };
  });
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

  $$('.sheet-select').forEach(group => group.innerHTML =
    '<button data-sheet="3">3-Way Sheet (C / V2 / V3)</button><button data-sheet="2">2-Way Sheet (C / V2)</button>');
  choices('.sheet-select','sheet',sheetType,value => { sheetType = value; showSheet(); });
  $$('#lightbox,.enlarge').forEach(b => b.onclick = () => {
    pause();
    $('#caption').textContent = current().title + ' · 9 segments';
    showSheet();
    zoom(false);
    modal.showModal();
  });
  $('#close').onclick = () => modal.close();
  modal.onclick = e => { if (e.target === modal) modal.close(); };
  document.addEventListener('keydown',e => {
    if (modal.open || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'Escape' && !document.fullscreenElement) expandWipe(false);
    if (!live.length || e.target.closest('input:not([type=range]),select,textarea,[contenteditable]')) return;
    const key = e.key.toLowerCase();
    if (key === ' ' && e.target.closest('button,summary') && !e.target.closest('#theater')) return;
    if (key === ' ') {
      e.preventDefault();
      if (!e.repeat) togglePlay();
    } else if (['j','l','[',']'].includes(key)) {
      e.preventDefault();
      seek(clock() + ('j['.includes(key) ? -2 : 2));
    }
  });
  loadTask(0);
  setFeature(2);
  $('#prev-feature').onclick = () => setFeature(feature - 1);
  $('#next-feature').onclick = () => setFeature(feature + 1);
  $('#open-feature').onclick = () => { openFilm(feature); jump(featuredFrames[feature]); togglePlay(); };
}



// Billing scope affects the comparison, never the underlying six-task ledger.
const parts = [
  ['uncached','Uncached In','#7dd3fc'],['cached','Cached In','#4086c0'],
  ['output','Output','#f5b852'],['compute','H20 GPU','#ab91f0']
];
const legend = entries => entries.map(([label,color]) => `<span><svg width="9" height="9" aria-hidden="true"><rect width="9" height="9" rx="2" fill="${color}"/></svg>${label}</span>`).join('');
const header = labels => '<thead><tr>' + labels.map(s => '<th scope="col">' + s + '</th>').join('') + '</tr></thead>';
function renderInsight() {
  const paired = billing === 'paired', runs = totals(paired), amounts = runs.map(costs);
  const presetName = pricing.presets.find(p => p.id === preset)?.label ?? 'Custom';
  const note = paired ? 'Complete billing across Slow Light, Snowflake, Tide Bell 2D and Concorde.' :
    `Space Elevator V3 and Gummy Bears V3 have no LLM billing after the 5,400s timeout. V3 reported ${money(costs(totals(true)[2]).llm)} across 4 of 6 runs. All six clean rerenders passed.`;
  const metric = (key,label) => {
    const values = amounts.map(a => a[key]);
    const deltas = [0,1].map(i => {
      const d = change(values[i],values[2]);
      return chip('V3 vs '+codes[i]+' '+pct(d,2),tone(-d));
    });
    return `<div class="expense"><h4>${label}</h4><div class="value">${trio(values.map(v => valid(v) ? money(v) : missing('N/A')))}</div>
      <div class="group">${deltas.join('')}</div></div>`;
  };
  html('#insight',`<div class="row"><strong>${paired ? 'Paired n=4' : 'All 6 tasks'} · ${esc(presetName)} · ${currency} · ${scopeName()}</strong>
      <small>Logged H20 hours &nbsp; ${runs.map((a,i) => `<b class="${classes[i]}">${codes[i]} ${fixed(a.total_gpu_hours)}h</b>`).join(' / ')}</small></div>
    <div class="expenses">${metric('llm','LLM API') + metric('compute','H20 GPU') + metric('total','Blended cost')}</div>
    <p>${note}${amounts.some(a => [a.compute,a.llm].includes(0)) ? ' Percentage changes from a zero baseline are N/A.' : ''}</p>`);
  $('#cost-unit').textContent = currency + ' · C / V2 / V3';
  $('#scope-note').textContent = currency + ' · ' + scopeName() + ' · Hours show all logged usage';
}
function renderTable() {
  function rows(label,runs,summary = false,cls = '') {
    const amounts = runs.map(costs);
    return runs.map((a,j) => {
      const gpu = a.gpu ?? a, code = a.code ?? a, tk = a.tokens ?? a, cost = amounts[j];
      const known = valid(cost.llm);
      const na = known ? '' : missing(summary ? 'N/A' : 'N/A (5400s)');
      const partial = !known && summary ? missing(`N/A (4/6: ${money(costs(totals(true)[2]).llm)}*)`) : na;
      const delta = change(amounts[0].total,cost.total);
      const tokens = known ? [num(tk.uncached_input_tokens),num(tk.cached_input_tokens),fixed(tk.cache_hit_pct)+'%',num(tk.output_tokens)] : Array(4).fill(na);
      return `<tr class="${cls}"><th scope="row">${esc(label)} ${arm(j)}</th>
        ${tokens.map(v => `<td>${v}</td>`).join('')}<td>${num(code.authored_tokens)}</td>
        <td>${fixed(gpu.agent_gpu_hours,4)}</td><td>${fixed(gpu.rerender_gpu_hours,4)}</td><td>${fixed(gpu.total_gpu_hours,4)}</td>
        <td>${known ? money(cost.llm) : partial}</td><td class="violet">${money(cost.compute)}</td>
        <td><b>${known ? money(cost.total) : na}</b></td>
        <td>${!j ? '—' : !known ? na : chip(pct(delta,2),tone(-delta))}</td></tr>`;
    }).join('');
  }
  function summary(key,label) {
    const cls = billing === key ? 'included' : '';
    return `<tr class="summary-title ${cls}"><th colspan="13">${label}${cls ? chip('Active scope','c') : ''}</th></tr>` +
      rows(key === 'paired' ? 'Paired n=4' : 'All 6 tasks',totals(key === 'paired'),true,cls);
  }
  html('#breakdown',header(['Task / Arm','Uncached In','Cached In','Cache Hit','Output','Authored Code','Agent GPU-h','Re-render GPU-h','Total GPU-h','LLM Cost','GPU Cost','Total Cost','Δ vs C']) +
    tasks.map(t => `<tbody class="${billing === 'all' || t.in_paired_n4 ? 'included' : 'outside'}">${rows(t.short_title,arms(t))}</tbody>`).join('') +
    '<tfoot>' + summary('paired','Paired n=4 Total (Complete Billing: L, S, B, D)') +
    summary('all','All 6 Tasks Total (WE/GB V3 LLM N/A)') + '</tfoot>');
}
function renderJobs() {
  const groups = tasks.filter(t => t.engine === 'blender').flatMap(t => arms(t).map((a,i) => {
    function jobRow(job,stage) {
      return `<tr><th>${esc(t.short_title)} ${arm(i)}</th><td>${stage}</td>
        <td>${esc(job.job_id)}${job.note ? '<p>'+esc(job.note)+'</p>' : ''}</td>
        <td>${esc(job.mode)}</td><td>${esc(job.status.replaceAll('_',' '))}</td><td>${num(job.gpus)}</td>
        <td>${fixed(job.wall_s)}</td><td>${fixed(job.render_s)}</td><td>${num(job.files)}</td><td>${fixed(job.gpu_hours,4)}</td></tr>`;
    }
    return `<tbody>${a.gpu.agent_jobs.map(j => jobRow(j,'Agent')).join('')}${a.gpu.rerender_jobs.map(j => jobRow(j,'Re-render')).join('')}</tbody>`;
  }));
  html('#method',`<p>${esc(data.meta.gpu_methodology)}</p><p>${esc(data.meta.llm_accounting_note)}</p>
    <div class="scroll" tabindex="0" role="region" aria-label="H20 batch jobs"><table>
    ${header(['Task / Arm','Stage','Batch job ID','Mode','Status','H20 GPUs','Wall s','Render s','Files','GPU-h'])}${groups.join('')}</table></div>`);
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
  const selection = inScope(), runs = selection.map(t => arms(t).map(costs));
  const high = Math.max(...runs.flat().map(v => (v.total ?? v.compute) * factor()),.01);
  const step = niceStep(high / 4);
  const count = runs.length;
  const cols = width >= count*91+48 ? count : width > 325 && count === 6 ? 3 : 2;
  const rows = count/cols, height = rows === 1 ? 380 : 242;
  const margin = 52, w = Math.max(width,cols*94+margin), gap = (w-margin)/cols;
  const pitch = Math.min(gap*.296,58), bw = Math.min(35,pitch*.74);
  let body = '';
  for (let row = 0; row < rows; row++) {
    const base = (row+1)*height-51, h = height-90;
    for (let n=0; n<=4; n++) {
      const y = base - h*n/4;
      const tick = n*step;
      const label = tick && tick < .1 ? symbol()+fixed(tick,4) : shortMoney(tick/factor()).replace(/\.00$/,'');
      body += line(margin,y,w,y) + txt(margin-6,y+3,label,'tick','end');
    }
    for (let j=0; j<cols; j++) {
      const i = row*cols+j, mid = margin+(j+.5)*gap, t = selection[i];
      runs[i].forEach((v,k) => {
        const x = mid+(k-1)*pitch, known = valid(v.total);
        const label = t.short_title+' '+codes[k]+' '+(known ? money(v.total) : 'GPU only '+money(v.compute)+' · LLM N/A');
        let y = base;
        body += `<g class="bar" tabindex="0" data-index="${i}" data-arm="${k}" aria-label="${esc(label)}">
          <rect x="${x-pitch/2}" y="${base-h-30}" width="${pitch}" height="${h+53}" fill="transparent"/>`;
        for (const [key,,color] of parts) {
          if (!valid(v[key])) continue;
          const size = h * v[key]*factor()/(4*step);
          y -= size;
          body += `<rect x="${x-bw/2}" y="${y}" width="${bw}" height="${size}" fill="${color}"/>`;
        }
        if (!known) {
          const top = base-h-6, note = scope === 'api' ? 'GPU excluded' : 'GPU only';
          body += line(x-bw/2,y-2,x+bw/2,y-2,'cap') + line(x,top,x,y-4,'connector') +
            (gap < 122 ? txt(x,top-16,note,'incomplete') + txt(x,top-4,'LLM N/A','incomplete') :
              txt(mid,top-5,note+' · LLM N/A','incomplete'));
        } else if (pitch >= (high < 100 ? 40 : 46) && high < 1000 && t.in_paired_n4) {
          body += txt(x,y-7,shortMoney(v.total),'total');
        }
        body += txt(x,base+17,codes[k],classes[k]) + '</g>';
      });
      body += txt(mid,base+37,t.short_title,'task-label');
    }
  }
  html('#bars',svg(w,height*rows,body,'Cost by task and arm · C, V2, V3'));
  $$('.bar').forEach(g => {
    const i = +g.dataset.index, j = +g.dataset.arm, v = runs[i][j];
    bindTip(g,`<strong class="${classes[j]}">${esc(selection[i].short_title)} · ${codes[j]}</strong>` +
      (!valid(v.llm) ? '<p class="warn">LLM: N/A (5400s timeout)</p>' : '') +
      [['Uncached In',v.uncached],['Cached In',v.cached],['Output',v.output],['LLM API',v.llm],
        ['Agent H20 GPU',v.agent],['Re-render H20 GPU',v.rerender],['Total',v.total]]
      .map(([name,value]) => `<div>${name}<b>${money(value,4)}</b></div>`).join(''));
  });
}


function scatterChart() {
  const width = $('#scatter').clientWidth;
  if (!width) return;
  const [from,to] = pairs[frontier], points = [], notes = [];
  let zeroBase = false;
  for (const t of inScope()) {
    const runs = arms(t), prices = runs.map(costs);
    const dx = {
      cost:change(prices[from].total,prices[to].total),
      llm:change(prices[from].llm,prices[to].llm),
      code:change(runs[from].code.authored_tokens,runs[to].code.authored_tokens)
    };
    if (!valid(dx[axis])) {
      if (valid(prices[to].llm)) zeroBase = true;
      continue;
    }
    points.push({i:tasks.indexOf(t),t,dx,dy:t.quality.overall[deltaKeys[frontier]]});
  }
  if (billing === 'all' && to === 2 && axis !== 'code') {
    notes.push('Space Elevator (WE) and Gummy Bears (GB) are excluded from cost Δ%. V3 LLM billing is unavailable after the 5,400s timeout. Authored code covers all six tasks.');
  }
  if (zeroBase) notes.push('Points with zero baseline cost have no percentage change.');
  $('#exclusions').textContent = notes.join(' ');
  const w = Math.max(width,350), height = 365;
  const l = 44, r = w-25, top = 32, bottom = height-53;
  const values = points.map(p => p.dx[axis]);
  const low = Math.min(-5,...values), high = Math.max(5,...values);
  const spacing = niceStep((high-low)/6);
  const min = Math.floor(Math.min(low*1.1,-high*.32)/spacing)*spacing;
  const max = Math.ceil(Math.max(high*1.1,-low*.32)/spacing)*spacing;
  const X = v => l + (r-l)*(v-min)/(max-min);
  const ymin = Math.floor((Math.min(-.2,...points.map(p => p.dy))-.13)*5)/5;
  const ymax = Math.ceil((Math.max(.2,...points.map(p => p.dy))+.1)*5)/5;
  const Y = v => top + (bottom-top)*(ymax-v)/(ymax-ymin);
  const zero = X(0), horizon = Y(0);
  let body = `<rect x="${l}" y="${top}" width="${zero-l}" height="${horizon-top}" fill="#34d399" opacity=".065"/>
    <rect x="${l}" y="${horizon}" width="${zero-l}" height="${bottom-horizon}" fill="#f5a524" opacity=".04"/>
    <rect x="${zero}" y="${horizon}" width="${r-zero}" height="${bottom-horizon}" fill="#fb7185" opacity=".065"/>`;
  const stride = Math.max(1,Math.ceil((max-min)/spacing/Math.floor((r-l)/52)));
  for (let n=Math.round(min/spacing); n<=Math.round(max/spacing); n++) {
    const x = X(n*spacing);
    body += line(x,top,x,bottom,n ? 'gridline' : 'zero');
    if (!(n%stride)) body += txt(x,bottom+17,num(n*spacing)+'%','tick');
  }
  for (let n=Math.round(ymin*5); n<=Math.round(ymax*5); n++) {
    const y = Y(n/5);
    body += line(l,y,r,y,n ? 'gridline' : 'zero') + txt(l-7,y+4,signed(n/5,1),'tick','end');
  }
  const code = axis === 'code';
  body += txt(l,14,`Astra Quality Δ (${codes[to]} − ${codes[from]})`,'axis-label','start') +
    txt(w/2,height-7,$('#axis [aria-pressed=true]').textContent,'axis-label') +
    txt(l+8,top+17,'Win-Win','zone','start') +
    txt(l+8,bottom-9,(zero-l > 116 ? (code ? 'Smaller' : 'Cheaper')+' · ' : '')+'Trade-off','zone','start') +
    txt(r-6,bottom-9,(r-zero > 130 ? (code ? 'Larger' : 'Costlier')+' · ' : '')+'Lower quality','zone','end');
  points.forEach(p => { p.x = X(p.dx[axis]); p.y = Y(p.dy); });
  const taken = points.map(p => [p.x-9,p.y-9,p.x+9,p.y+9]);
  let labels = '', dots = '';
  // Fit names into the plot, reserving all marks and both caption bands.
  for (const p of points) {
    const length = p.t.short_title.length*6.4+8, candidates = [];
    for (let dy=0; dy<bottom-top; dy+=16) {
      for (const y of [p.y+dy,p.y-dy]) {
        if (y < top+28 || y > bottom-29) continue;
        for (const start of [p.x+11,p.x-length-11,p.x-length/2]) {
          const x = Math.max(l+2,Math.min(r-length,start));
          if (taken.some(([a,b,c,d]) => x<c && x+length>a && y-8<d && y+8>b)) continue;
          candidates.push({x,y,cost:Math.hypot(Math.max(x-p.x,p.x-x-length,0),dy)});
        }
      }
      if (candidates.length) break;
    }
    const {x,y} = candidates.sort((a,b) => a.cost-b.cost)[0];
    taken.push([x,y-8,x+length,y+8]);
    if (y !== p.y) body += line(p.x,p.y,Math.max(x+5,Math.min(x+length-5,p.x)),y,'leader');
    labels += txt(x+length/2,y+4,p.t.short_title,'point-label');
    dots += `<g tabindex="0" role="button" data-point="${p.i}" aria-label="Load ${esc(p.t.title)} in Theater"
      transform="translate(${p.x} ${p.y})" fill="${engines[p.t.engine][1]}">
      <circle r="11" opacity=".15"/><circle r="6" stroke="#11151f" stroke-width="1.5"/></g>`;
  }
  html('#scatter',svg(w,height,body+labels+dots,'Astra quality and efficiency by task'));
  $$('[data-point]').forEach((g,i) => {
    const p = points[i];
    bindTip(g,`<strong>${esc(p.t.short_title)} · ${codes[to]} vs ${codes[from]}</strong>
      <div>Quality Δ<b>${sign(p.dy)+score(Math.abs(p.dy))}</b></div>
      <div>Total cost Δ<b>${pct(p.dx.cost,2)}</b></div><div>LLM cost Δ<b>${pct(p.dx.llm,2)}</b></div>
      <div>Authored code Δ<b>${pct(p.dx.code,2)}</b></div><small>Open in Theater</small>`);
    g.onclick = () => { hideTip(); openFilm(p.i,frontier); };
    g.onkeydown = e => {
      if (['Enter',' '].includes(e.key)) { e.preventDefault(); e.stopPropagation(); g.onclick(); }
    };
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



// The judge supplies deltas independently of the rounded means.
const verdictNames = {
  MIXED_OR_PARITY:'Mixed / parity', SLIGHT_IMPROVEMENT:'Slight improvement',
  SLIGHT_REGRESSION:'Slight regression', CLEAR_REGRESSION:'Clear regression'
};
function verdict(q,index,showPair = false) {
  const value = q[verdictKeys[index]], [a,b] = pairs[index];
  const color = value.includes('IMPROVEMENT') ? 'good' : value === 'CLEAR_REGRESSION' ? 'bad' :
    value === 'SLIGHT_REGRESSION' ? 'warn' : '';
  return chip((showPair ? codes[b]+' vs '+codes[a]+' · ' : '')+verdictNames[value],color);
}
let selectedCell = '0-0';
function dimension(i,j) {
  const q = tasks[i]?.quality, dim = data.dimensions_schema[j];
  if (dim) {
    if (q) return q.dimensions.find(v => v.id === dim.id);
    const mean = aggregate.dimensions_mean.find(v => v.id === dim.id);
    return {...mean,control:mean.control_mean,v2:mean.v2_mean,v3:mean.v3_mean};
  }
  const picture = j === data.dimensions_schema.length;
  const name = picture ? 'Picture' : 'Overall';
  if (q) {
    const audio = q.dimensions.find(v => v.id === 'audio');
    return {...(picture ? q.picture_only : q.overall),name,weight:picture ? 1-audio.weight : 1,
      justification_v3:picture ? q.strongest_v3_dev+'. '+q.main_remaining_weakness+'.' : q.executive_summary};
  }
  const key = picture ? 'picture_only' : 'astra_quality';
  const [control,v2,v3] = totals(false).map(a => a[key+'_mean']);
  const deltas = aggregate.deltas;
  return {name,control,v2,v3,delta_v3_c:deltas.v3_vs_c[key+'_delta'],
    delta_v3_v2:deltas.v3_vs_v2[key+'_delta'],delta_v2_c:deltas.v2_vs_c[key+'_delta']};
}
function inspectCell(button) {
  selectedCell = button.dataset.cell;
  const [i,j] = selectedCell.split('-').map(Number), d = dimension(i,j);
  $('#heatmap .selected')?.classList.remove('selected');
  button.classList.add('selected');
  const weight = v => valid(v.weight) ? 'Weight '+Math.round(v.weight*100)+'%' : 'Task-specific weights';
  const evidence = v => {
    const v2 = v.justification_v2 ? `<p>${arm(1)} ${rich(v.justification_v2)}</p>` : '';
    const v3 = `<p>${arm(2)} ${rich(v.justification_v3)}</p>`;
    return rubric === 2 ? v2+v3 : v3+v2;
  };
  const notes = tasks[i] ? evidence(d) :
    '<details><summary>Inspect all six justifications</summary>'+tasks.map((t,index) => {
      const item = dimension(index,j);
      return `<h4>${esc(t.short_title)} · ${weight(item)}</h4>${evidence(item)}`;
    }).join('')+'</details>';
  html('#inspect',`<div><strong>${esc(tasks[i]?.title ?? '6-Task Mean')} · ${esc(d.name)}</strong>
    ${chip(weight(d))}<span class="triplet">${trio(fields.map(f => score(d[f])))}</span>
    ${deltaKeys.map((k,n) => `<span ${n===2 && rubric!==2 ? 'hidden' : ''}>${chip(['V3−C','V3−V2','V2−C'][n]+' '+sign(d[k])+score(Math.abs(d[k])),tone(d[k]))}</span>`).join('')}</div>${notes}`);
}
function renderMatrix() {
  const columns = [...data.dimensions_schema.map(d => d.short_name),'Picture','Overall'];
  const [a,b] = pairs[rubric];
  function row(i) {
    const t = tasks[i];
    const cells = columns.map((name,j) => {
      const d = dimension(i,j), n = d[deltaKeys[rubric]];
      const color = n > 0 ? '52,211,153' : n < -.6 ? '251,113,133' : n < 0 ? '245,165,36' : '150,164,188';
      const values = (t ? [a,b] : [0,1,2]).map(k =>
        `<span class="${classes[k]}">${codes[k]} ${fixed(d[fields[k]])}</span>`).join(' ');
      const hint = fields.map((f,k) => codes[k]+' '+score(d[f])).join(' / ')+' · Δ '+sign(n)+score(Math.abs(n));
      return `<td><button data-cell="${i}-${j}" title="${hint}" aria-label="${esc(t?.short_title ?? 'Mean')} ${name} · ${hint}"
        style="background:rgba(${color},${.05+Math.min(.3,Math.abs(n)*.2)})">
        ${values}<strong class="${n < 0 && n >= -.6 ? 'warn' : tone(n)}">${signed(n)}</strong></button></td>`;
    }).join('');
    const inspect = `data-overall="${i}-${columns.length-1}" title="Inspect overall scores"`;
    return `<tr><th scope="row"><button ${inspect}>${t ? esc(t.short_title) : '6-Task Mean'}</button></th>${cells}
      <td><button ${inspect}>${t ? verdict(t.quality,rubric) : codes[b]+' − '+codes[a]}</button></td></tr>`;
  }
  html('#heatmap',header(['Task',...columns,'Verdict'])+'<tbody>'+tasks.map((_,i) => row(i)).join('')+'</tbody><tfoot>'+row(tasks.length)+'</tfoot>');
  $$('[data-cell]').forEach(b => b.onclick = b.onfocus = () => inspectCell(b));
  $$('[data-overall]').forEach(b => b.onclick = b.onfocus = () => inspectCell($('[data-cell="'+b.dataset.overall+'"]')));
  inspectCell($('[data-cell="'+selectedCell+'"]'));
}

function renderCauses(key) {
  const status = {IMPROVED:'good',FIXED_PARTIAL:'c',PARTIAL:'warn',STILL_OPEN:'warn',WORSENED:'bad',RISK_HIT:'bad'};
  const rows = data.empirical_audit[key].map(r => `<tr>
    <th scope="row">${esc(r.id)}</th><td><strong>${esc(r.title)}</strong></td><td>${esc(r.static_prediction)}</td>
    <td>${chip(esc(r.status_badge),status[r.status_badge])}
      ${r.empirical_verdict === r.status_badge ? '' : '<p>'+esc(r.empirical_verdict.replaceAll('_',' '))+'</p>'}</td>
    <td>${rich(r.evidence)}</td><td><code>${esc(r.governing_lines)}</code></td></tr>`);
  html('#resolution',header(['ID','Root cause / risk','Static prediction','Empirical V3 verdict','Matched empirical evidence','Verified governing lines'])+
    '<tbody>'+rows.join('')+'</tbody>');
}
function renderEmpirical() {
  const audit = data.empirical_audit, f = audit.v2_regression_fates, w = audit.v2_wins_retention, all = aggregate.audit_rollup;
  html('#headline',rich(audit.headline));
  html('#rollup',chip(`<strong>${f.total} V2 regressions</strong> <span class="good">${f.FIXED_IN_V3} fixed</span> · ${f.PARTIALLY_FIXED} partial · ${f.STILL_OPEN} still open · <span class="bad">${f.WORSENED} worsened</span>`) +
    chip(`<strong>${w.total_v2_wins} V2 wins</strong> ${w.retained_or_improved} retained · ${w.lost_in_v3} lost`) +
    chip(all.new_v3_regressions_total+' new V3 regressions','bad') + chip(all.new_v3_wins_total+' new V3 wins','good'));
  choices('#causes','causes','r1_r8_scorecard',renderCauses);
  renderCauses('r1_r8_scorecard');
  html('#roadmap',audit.v4_patch_roadmap.map(p => `<article class="panel patch">
    <div class="group"><b class="mono c">${p.id}</b>${chip(esc(p.priority),p.priority.startsWith('Critical') ? 'warn' : 'c')}</div>
    <h4>${esc(p.title)}</h4>
    <dl>
      <dt>Root causes</dt><dd>${esc(p.root_causes)}</dd>
      <dt>V3 skill anchors</dt><dd>${esc(p.anchors)}</dd>
      <dt>Gross allowance</dt><dd>${num(p.authored_allowance)} authored / ${num(p.pure_code_allowance)} pure-code tokens</dd>
      <dt>Workflow change</dt><dd>${rich(p.workflow_change)}</dd>
      <dt>Expected recovery</dt><dd class="good">${rich(p.expected_recovery)}</dd>
    </dl></article>`).join(''));
}

const behavior = [
  ['shell_cmds','Shell cmds'],['view_image_calls','view_image'],['visual_fix_cycles','Visual-fix cycles'],
  ['post_full_fix_cycles','Post-full fix'],['preview_cmds','Previews'],['qa_cmds','QA cmds'],
  ['contact_sheets','Contact sheets'],['subagents','Subagents']
];
const fates = {FIXED_IN_V3:'Fixed in V3',PARTIALLY_FIXED:'Partially Fixed',STILL_OPEN:'Still Open',WORSENED:'Worsened'};
const fateTone = {FIXED_IN_V3:'good',PARTIALLY_FIXED:'c',STILL_OPEN:'warn',WORSENED:'bad'};
const categories = ['V2 Regression Fates','New V3 Regressions','New V3 Wins'];
let filter = 'all';
function auditItems(index,tab) {
  const el = $$('.audit')[index], q = tasks[index].quality;
  const results = [q.v2_regression_fates.filter(r => filter === 'all' || r.fate === filter),q.new_v3_regressions,q.new_v3_wins];
  $$('.audit-tabs button',el).forEach((b,j) => {
    b.textContent = categories[j]+' ('+results[j].length+')';
    b.setAttribute('aria-pressed',j === tab);
  });
  $('.findings',el).innerHTML = results[tab].map(item => {
    const level = item.severity ?? item.impact;
    const color = tab === 0 ? fateTone[item.fate] : tab === 2 ? 'good' : level === 'High' ? 'bad' : 'warn';
    return `<article class="finding"><div>${chip(esc(item.id))}
      ${chip(esc(item.fate ?? (tab === 1 ? 'Severity · ' : 'Impact · ')+level),color)}</div>
      <h4>${rich(item.title)}</h4><p>${rich(item.summary)}</p>
      ${item.root_cause ? `<p><b>Root cause</b> ${rich(item.root_cause)}</p>` : ''}</article>`;
  }).join('') || '<p>No regressions match this filter for this task.</p>';
}
function renderAudits() {
  html('#audits',tasks.map((t,i) => {
    const q = t.quality, runs = arms(t), v3 = runs[2].trajectory;
    const tally = Object.keys(fates).map((f,j) => `<span class="${fateTone[f]}">${'FPOW'[j]} ${q.v2_fate_counts[f]}</span>`).join(' / ');
    return `<details class="panel audit" ${i === active ? 'open' : ''}><summary>
      ${icon('down')}<strong>${esc(t.title)}</strong>${chip(esc(t.category))}
      ${verdict(q,0,true)}${verdict(q,1,true)}
      <span class="triplet">${trio(fields.map(f => score(q.overall[f])))}</span>
      <span class="count mono" title="Fixed / Partial / Open / Worsened">${tally}</span>
      <button class="basic load">${icon('play')}Load in Theater</button></summary>
      <div class="audit-content"><h4>Executive summary</h4><p>${rich(q.executive_summary)}</p>
      <div class="callouts"><div><h4 class="good">Strongest V3 Development</h4><p>${rich(q.strongest_v3_dev)}</p></div>
        <div><h4 class="bad">Most Consequential Remaining Weakness</h4><p>${rich(q.main_remaining_weakness)}</p></div></div>
      <h4>Trajectory telemetry</h4><div class="behavior">${behavior.map(([key,name]) =>
        `<div>${name}<span class="triplet">${trio(runs.map(a => num(a.trajectory[key])))}</span></div>`).join('')}</div>
      <div class="group checks">${arm(2)} BT.709 initial pass ${chip(v3.bt709_initial_pass ? 'Yes' : 'No',v3.bt709_initial_pass ? 'good' : 'warn')}
        · Irrelevant stack refs read ${chip(num(v3.irrelevant_stack_refs_read))}</div>
      <div class="tabs audit-tabs">${categories.map(() => '<button></button>').join('')}</div>
      <div class="findings"></div></div></details>`;
  }).join(''));
  $$('.audit').forEach((el,i) => {
    $('.load',el).onclick = e => { e.preventDefault(); openFilm(i); };
    $$('.audit-tabs button',el).forEach((b,j) => b.onclick = () => auditItems(i,j));
    auditItems(i,0);
  });
  html('#filter',Object.entries({all:'All V2 Fates',...fates}).map(([k,v]) => `<button data-filter="${k}">${v}</button>`).join(''));
  choices('#filter','filter',filter,value => {
    filter = value;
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
  html('#status',`<strong>${passed}/${runs} MEDIA PASS</strong> · 1080p @ 24fps · ${esc(data.meta.model)}`);
  html('#scope-summary',`${pad(tasks.length)} tasks <span>/</span> ${runs} films <span>/</span> 3 arms <span>/</span> xhigh audit`);
  html('#arms',ids.map((id,i) => `<span class="${classes[i]}">${arm(i)}${i ? '' : 'Control'} <code>${esc(data.meta.arm_labels[id].split(' · ')[1])}</code></span>`).join('<small>vs</small>'));
  $$('.judge').forEach(el => el.textContent = data.meta.model + ' · xhigh');
  initPricing();
  initTheater();
  html('#segments',legend(parts.map(([,name,color]) => [name,color])));
  html('#engines',legend(Object.values(engines)));
  comparison('#frontier',value => { frontier = value; scatterChart(); });
  comparison('#rubric',value => { rubric = value; renderMatrix(); });
  choices('#axis','axis',axis,value => { axis = value; scatterChart(); });
  choices('#billing','billing',billing,value => { billing = value; refreshCosts(); });
  selectPreset(pricing.default_preset);
  renderJobs();
  renderMatrix();
  renderEmpirical();
  renderAudits();
  let lastWidth = 0;
  const observer = new ResizeObserver(() => {
    const width = $('#bars').clientWidth;
    if (lastWidth === width) return;
    lastWidth = width;
    renderCharts();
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
  $('#error').textContent = 'Could not open the benchmark. Start serve.py and reload this page. ' + err.message;
  $('#error').hidden = false;
  console.error(err);
});

