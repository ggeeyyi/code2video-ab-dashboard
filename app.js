'use strict';

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const html = (selector, content) => { $(selector).innerHTML = content; };
const esc = value => String(value ?? 'N/A').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');
const isHF = url => typeof url === 'string' && /^https:\/\/huggingface\.co\//i.test(url);
function mediaUrl(url) {
  if (typeof url !== 'string' || /[\s\\<>"']/.test(url)) return '';
  if (isHF(url)) return url;
  return url.startsWith('./media/') && !/(\.\.|%)/.test(url) ? url : '';
}
function setMedia(el,url,attribute = 'src') {
  const safe = mediaUrl(url);
  if (safe) el.setAttribute(attribute,safe);
  else el.removeAttribute(attribute);
}
const rich = value => esc(value).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');

const valid = Number.isFinite;
const rounded = (n,digits = 2) => {
  if (!valid(n)) return null;
  const scale = 10 ** digits;
  return Math.sign(n) * Math.round((Math.abs(n) + 1e-12) * scale) / scale || 0;
};
const num = n => valid(n) ? rounded(n,3).toLocaleString('en-US') : 'N/A';
const fixed = (n, digits = 2) => valid(n) ? rounded(n,digits).toFixed(digits) : 'N/A';
const compact = n => valid(n) ? fixed(n / 1000, 1) + 'k' : 'N/A';
const score = n => fixed(n, 4).replace(/(\.\d\d\d?)0$/, '$1').replace(/(\.\d\d)0$/, '$1');
const sign = (n,digits = 4) => rounded(n,digits) > 0 ? '+' : rounded(n,digits) < 0 ? '−' : '';
const signed = (n, digits = 2) => valid(n) ? sign(n,digits) + fixed(Math.abs(n), digits) : 'N/A';
const change = (a,b) => valid(a) && valid(b) && a > 0 ? (b - a) * 100 / a : null;
const pct = (n, digits = 1) => valid(n) ? signed(n,digits) + '%' : 'N/A';
const tone = (n,digits = 2) => rounded(n,digits) > 0 ? 'good' : rounded(n,digits) < 0 ? 'bad' : 'neutral';
const chip = (label, cls = '') => `<span class="chip ${cls}">${label}</span>`;
const missing = (timeout = false) => `<span class="na" title="LLM usage unavailable">${timeout ? 'N/A (5400s timeout)' : 'N/A'}</span>`;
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
  if (!valid(seconds)) return '––:––.–';
  const ticks = Math.round(seconds * 10);
  return pad(Math.floor(ticks / 600)) + ':' + pad(Math.floor(ticks / 10) % 60) + '.' + ticks % 10;
}

const paths = {
  search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0M16 16l5 5',
  external:'M6 18L18 6M7 6h11v11',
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
let team, workspace, teamCases, featuredPair, ymPlayer, stagePlayer;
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

let billing, billedTasks, billedCount, subset, frontier = 0, rubric = 0;
const totals = paired => ids.map(id => (paired && aggregate.paired_n4 ? aggregate.paired_n4 : aggregate)[id]);
const inScope = () => billing === 'all' ? tasks : subset;
const complete = () => billedCount === tasks.length;
const coverage = () => `${billedCount}/${tasks.length}`;
const costLabel = () => scope === 'api' ? 'LLM API' : 'Blended';
const subsetLabel = () => `n=${subset.length} ${complete() ? 'Initial-Run Subset' : 'Paired (Complete Billing)'}`;
const allLabel = () => `All ${tasks.length} Tasks`;
const billingLabel = () => `${coverage()} ${complete() ? 'Complete Billing' : 'Billed'}`;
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
  setMedia($('#featured'),k.v3_url);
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
  // Presets use the published sum of billed charges. Custom rates use raw token counts.
  const charge = run.preset_costs?.[preset]?.llm_usd;
  const llm = !known ? null : valid(charge) ? charge : uncached + cached + output;
  const hours = scope === 'all' ? gpu.total_gpu_hours : scope === 'clean' ? gpu.rerender_gpu_hours : 0;
  const gpuCost = h => valid(h) ? h * rates.h20_gpu_per_hr : null;
  const compute = gpuCost(hours);
  const rerender = scope === 'api' ? 0 : gpuCost(gpu.rerender_gpu_hours);
  const agent = scope === 'all' ? gpuCost(gpu.agent_gpu_hours) : 0;
  return {uncached,cached,output,llm,compute,agent,rerender,total:known && valid(compute) ? llm + compute : null};
}
function selectPreset(id) {
  preset = id;
  rates = {...pricing.presets.find(p => p.id === id)};
  if (!billedTasks) initBilling();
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
  html('#presets', pricing.presets.map(p => `<button data-preset="${esc(p.id)}" title="${esc(p.subtitle)}">${esc(p.label)}</button>`).join('') +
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


function initBilling() {
  billedTasks = tasks.filter(t => arms(t).every(a => valid(costs(a).llm)));
  billedCount = billedTasks.length;
  billing = complete() ? 'all' : 'paired';
  subset = complete() ? tasks.filter(t => aggregate.paired_n4?.tasks?.includes(t.id) ?? t.in_paired_n4) : billedTasks;
  $('#billing').hidden = complete() && !aggregate.paired_n4;
  $('#billing [data-billing="all"]').textContent = `${allLabel()} (${billingLabel()})`;
  $('#billing [data-billing="paired"]').textContent = subsetLabel();
  if (complete() && aggregate.paired_n4) {
    $('#billing [data-billing="paired"]').title = subset.map(t => t.short_title+' · '+t.category).join('\n');
  }
  choices('#billing','billing',billing,value => { billing = value; refreshCosts(); });
  $('#billing-note').textContent = data.meta.rerun_note || `${coverage()} tasks have complete LLM billing across all arms.`;
  if (data.meta.rerun_note) {
    html('#quality-rerun-note',icon('info')+' '+esc(data.meta.rerun_note));
    $('#quality-rerun-note').hidden = false;
  }
}

// Partial exports can contain a different set of billed tasks than the optional subset.
function billingTotals(paired) {
  const saved = aggregate.paired_n4?.tasks;
  if (!paired || complete() || (saved?.length === billedCount && billedTasks.every(t => saved.includes(t.id)))) {
    return totals(paired);
  }
  return ids.map(id => {
    const runs = billedTasks.map(t => t.arms[id]);
    const sum = (group,key) => runs.length && runs.every(a => valid(a[group][key])) ?
      runs.reduce((n,a) => n + a[group][key],0) : null;
    const input = sum('tokens','input_tokens'), cached = sum('tokens','cached_input_tokens');
    return {input_tokens:input,cached_input_tokens:cached,cache_hit_pct:input ? 100*cached/input : null,
      uncached_input_tokens:sum('tokens','uncached_input_tokens'),output_tokens:sum('tokens','output_tokens'),
      authored_tokens:sum('code','authored_tokens'),total_gpu_hours:sum('gpu','total_gpu_hours'),
      agent_gpu_hours:sum('gpu','agent_gpu_hours'),rerender_gpu_hours:sum('gpu','rerender_gpu_hours')};
  });
}

function overview() {
  const six = totals(false), selected = billingTotals(billing === 'paired');
  const api = selected.map(costs), gpu = six.map(costs);
  const sample = 'n='+inScope().length, full = 'n='+tasks.length;
  const detail = (label,values) => `<span>${label} <b>${values.join(' / ')}</b></span>`;
  const deltas = (values, quality = false) => [0,1].map(i => {
    const delta = quality ? values[2]-values[i] : change(values[i],values[2]);
    return chip(`V3 vs ${codes[i]} <b>${quality ? signed(delta) : pct(delta)}</b>`,tone(quality ? delta : -delta,quality ? 2 : 1));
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
    metric('Media Pass & Delivery','check',`${num(passed)} / ${num(runs)} PASS`,six.map(a => num(a.media_pass) + '/' + num(a.runs)),
      `<strong>Agent direct</strong> ${six.map(a => num(a.agent_completed) + '/' + num(a.runs)).join(' · ')}`,
      [six[2].timed_out_runs ? `<span class="warn">${num(six[2].timed_out_runs)} timeouts</span>` : '<span class="good">0 timeouts</span>',
        `V3 clean rerender ${num(six[2].rerender_ok)}/${num(six[2].runs)}`]) +
    metric('Authored Code Tokens','code',full,six.map(a => compact(a.authored_tokens)),deltas(six.map(a => a.authored_tokens)),
      [detail('Files',six.map(a => num(a.src_files))),detail('Pure code',six.map(a => compact(a.pure_code_tokens)))]) +
    metric('LLM Input','api',sample,selected.map(a => valid(a.input_tokens) ? fixed(a.input_tokens/1e6,1)+'M' : 'N/A'),deltas(selected.map(a => a.input_tokens)),
      [billing === 'paired' ? subsetLabel() : billingLabel(),detail('Output',selected.map(a => valid(a.output_tokens) ? fixed(a.output_tokens/1000,0)+'k' : 'N/A'))]) +
    metric('LLM API Cost','wallet',sample,api.map(a => money(a.llm)),deltas(api.map(a => a.llm)),
      [detail(costLabel()+' '+sample,api.map(a => money(a.total)))]) +
    metric('H20 GPU-Hours','gpu','Cluster · '+full,six.map(a => valid(a.total_gpu_hours) ? fixed(a.total_gpu_hours)+'h' : 'N/A'),deltas(six.map(a => a.total_gpu_hours)),
      [detail('GPU',gpu.map(a => money(a.compute))),`<span class="split-hours" tabindex="0" title="${six.map((a,i) => codes[i]+' '+fixed(a.agent_gpu_hours,4)+'h + '+fixed(a.rerender_gpu_hours,4)+'h').join(' · ')}">Agent + Re-render ${icon('info')}</span>`]) +
    metric('Astra xhigh Quality','star',full,six.map(a => fixed(a.astra_quality_mean)),deltas(six.map(a => a.astra_quality_mean),true),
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
    const run = arms(tasks[i])[2], v = costs(run);
    el.innerHTML = valid(v.total) ? `V3 ${costLabel()} <b>${money(v.total)}</b>` : missing(run.tokens.timeout_5400s);
  });
  renderInsight();
  renderTable();
  renderGyDeltas();
  if (teamCases) refreshTeamMetrics();
  if (workspace === 'studio') renderCharts();
}


// Ownership includes a pending start, so a late canplay cannot reclaim playback.
let playback = null;
function claimPlayback(owner,stopFn) {
  if (playback?.owner !== owner) stopPlayback();
  playback = {owner,stop:stopFn};
}
function releasePlayback(owner) {
  if (playback?.owner === owner) playback = null;
}
function stopPlayback() {
  const previous = playback;
  playback = null;
  previous?.stop();
}
document.addEventListener('visibilitychange',() => { if (document.hidden) stopPlayback(); });
window.addEventListener('pagehide',stopPlayback);

// The active set is always in screen order. Its first player owns the clock.
const videos = $$('#video video');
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
  live.forEach(v => { if (!v.paused) v.pause(); });
}
function sync(force = false) {
  const master = live[0];
  if (!master?.readyState) return;
  const others = live.slice(1).filter(v => v.readyState);
  const drift = v => Math.abs(master.currentTime - v.currentTime);
  if (!others.some(v => drift(v) > (force ? .03 : .08))) return;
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
  releasePlayback(videos);
  generation++;
  playing = holding = false;
  cancelAnimationFrame(raf);
  videos.forEach(v => { if (!v.paused) v.pause(); });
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
  cancelAnimationFrame(raf);
  if (live.some(v => v.error)) return playbackError();
  if (live.some(v => v.ended)) return seek(current().duration_s);
  if (!live.every(ready)) return holdClocks();
  if (holding) {
    sync(true);
    if (!live.every(ready)) return;
    startClocks();
  } else {
    sync();
  }
  showTime(clock());
  raf = requestAnimationFrame(tick);
}
function togglePlay() {
  if (playing) return pause();
  if (!live.length || document.hidden) return;
  claimPlayback(videos,pause);
  if (clock() >= current().duration_s - .01) seek(0);
  $('#play-error').hidden = true;
  playing = holding = true;
  live.forEach(v => v.preload = 'auto');
  playButton();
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
  $$('#video .speaker').forEach((b,i) => b.hidden = i !== audio);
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
    $$('#video .slate')[j].innerHTML = `<div class="row"><strong class="${classes[j]}">${arm(j)}
      ${esc(j ? data.meta.arm_labels[a.arm].split(' · ')[1] : 'Control · no-skill')} <span class="speaker">${icon('sound')}</span></strong>
      <span title="${metrics}">Astra <b>${score(q.overall[field])}</b></span></div>
      <div class="media-meta">${fixed(a.mp4_mib)} MiB · ${fixed(a.objective.video.video_bitrate_kbps/1000)} Mbps ·
      ${num(a.code.authored_tokens)} authored tokens · ${num(a.code.src_files)} files
      ${a.tokens.timeout_5400s ? missing(true) : ''}</div>`;
    v.muted = true;
    setMedia(v,t.keyframes[0][frameKeys[j]],'poster');
    v.defaultPlaybackRate = v.playbackRate = Number($('#speed').value);
    setMedia(v,a.video_url);
    v.load();
  });
  $('#timeline').max = t.duration_s;
  $('#duration').textContent = timecode(t.duration_s);
  showTime(0);
  html('#ticks',t.keyframes.map(k => `<i style="left:${k.t_sec/t.duration_s*100}%"></i>`).join(''));
  html('#moments',t.keyframes.map((k,j) => `<button data-moment="${j}"><b>t${esc(k.idx)} · ${timecode(k.t_sec)}</b>${esc(k.beat_label)}</button>`).join(''));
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
function expandWipe(on) {
  $('#wipe').classList.toggle('expanded',on);
  $('#fullscreen span').textContent = on ? 'Exit Fullscreen' : 'Open Fullscreen';
  if (!on && document.fullscreenElement === $('#wipe')) document.exitFullscreen().catch(() => {});
}
function setMode(value) {
  if (value !== 'wipe') expandWipe(false);
  const resume = playing;
  pause();
  mode = value;
  const moving = mode === 'dual' || mode === 'trio';
  const visible = mode === 'trio' ? [0,1,2] : mode === 'dual' ? pairs[pairIndex] : [];
  live = visible.map(i => videos[i]);
  setAudio(audio);
  videos.forEach(v => v.parentElement.hidden = !live.includes(v));
  $('#video .screens').className = 'screens ' + (mode === 'trio' ? 'trio' : 'dual');
  mark('#modes button','mode',mode);
  $('#pairs').hidden = !['dual','wipe'].includes(mode);
  $('#format').hidden = !$('#pairs').hidden;
  $('#video').hidden = $('#shortcut').hidden = !moving;
  $('#wipe').hidden = mode !== 'wipe';
  $('#sheet').hidden = mode !== 'sheet';
  renderGyDeltas();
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
      setMedia(img,k[frameKeys[j]]);
      img.alt = alt;
    }
  });
}
function showSheet() {
  const t = current(), three = sheetType === '3';
  if (mode === 'sheet') renderGyDeltas();
  mark('.sheet-select button','sheet',sheetType);
  for (const img of [$('#sheet img'),$('.viewer img')]) {
    setMedia(img,three ? t.compare_sheet_3way_url : t.compare_sheet_2way_url);
    img.alt = t.title + ' · 9 segments · ' + (three ? 'C / V2 / V3' : 'C / V2');
  }
  $('.viewer').scrollTo(0,0);
}
function telemetry(t) {
  const runs = arms(t), q = t.quality;
  function section(title,items) {
    return `<article class="panel"><h4>${title}</h4><div class="readings">
      <div><span></span>${codes.map((_,i) => arm(i)).join('')}</div>
      ${items.map(([label,fn]) => `<div><span>${label}</span>${runs.map((a,i) => `<span class="${classes[i]}">${esc(fn(a))}</span>`).join('')}</div>`).join('')}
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
const filmHash = i => '#theater/'+encodeURIComponent(tasks[i].id);
function selectFilm(i) {
  const hash = filmHash(i);
  if (location.hash !== hash) history.pushState(null,'',hash);
  loadTask(i);
}
function openFilm(i,index = 0) {
  pairIndex = index;
  mark('#pairs button','comparison',index);
  mode = 'dual';
  selectFilm(i);
  $('#play').focus({preventScroll:true});
  $('.cinema').scrollIntoView();
}
function initTheater() {
  html('#tasks',tasks.map((t,i) => {
    const q = t.quality.overall;
    return `<button data-task="${i}" title="${esc(t.title)}">
      <span class="thumb"><img src="${esc(mediaUrl(t.keyframes[featuredFrames[i]].v3_url))}" alt="${esc(t.short_title)} V3">${arm(2)}<small>${num(t.duration_s)}s</small></span>
      <strong>${esc(t.short_title)}</strong><span class="engine" style="--engine:${engines[t.engine][1]}">${esc(t.category)}</span>
      <span class="task-deltas" title="Astra overall score difference">${[q.delta_v3_c,q.delta_v3_v2].map((d,j) => chip('V3−'+codes[j]+' '+signed(d),tone(d))).join('')}</span>
      <span class="task-cost"></span></button>`;
  }).join(''));
  $$('#tasks button').forEach((b,i) => b.onclick = () => selectFilm(i));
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
      if (playing && holding && live.includes(v)) tick();
    };
    v.onloadeddata = v.oncanplay = () => {
      if (playing && holding && live.includes(v)) tick();
    };
    v.onerror = () => { if (playing && live.includes(v)) playbackError(); };
  });
  $('#position').oninput = e => $('#split').style.setProperty('--pos',e.target.value + '%');
  $('#previous-frame').onclick = () => jump((moment + current().keyframes.length - 1) % current().keyframes.length);
  $('#next-frame').onclick = () => jump((moment + 1) % current().keyframes.length);
  $('#pair').onclick = () => { paired = !paired; renderFrame(); };
  const wipe = $('#wipe');
  $('#fullscreen').onclick = async () => {
    if (document.fullscreenElement) return document.exitFullscreen();
    if (wipe.classList.contains('expanded')) return expandWipe(false);
    try { await wipe.requestFullscreen(); }
    catch { if (mode === 'wipe' && workspace === 'studio') expandWipe(true); }
  };
  document.onfullscreenchange = () => expandWipe(document.fullscreenElement === wipe && mode === 'wipe' && workspace === 'studio');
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
    if (workspace !== 'studio' || modal.open || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'Escape' && !document.fullscreenElement) expandWipe(false);
    if (!live.length || e.target.closest('input:not([type=range]),select,textarea,[contenteditable]')) return;
    const key = e.key.toLowerCase();
    if (key === ' ' && e.target.closest('button,summary,a')) return;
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
  const paired = billing === 'paired', runs = billingTotals(paired), amounts = runs.map(costs);
  const presetName = pricing.presets.find(p => p.id === preset)?.label ?? 'Custom';
  const sample = inScope();
  const taskNames = sample.map(t => esc(t.short_title)+(t.engine === 'blender' ? ' (Blender)' : ''));
  const note = !sample.length ? 'No tasks have complete billing across all arms.' :
    paired ? `Complete billing for ${taskNames.join(', ')}.` :
    `${coverage()} tasks have complete billing across all arms.`;
  const llmMean = geoChange(sample.map(t => gyResults(t,0).llm));
  const metric = (key,label) => {
    const values = amounts.map(a => a[key]);
    const deltas = [0,1].map(i => {
      const d = change(values[i],values[2]);
      return chip('V3 vs '+codes[i]+' '+pct(d),tone(-d,1));
    });
    return `<div class="expense"><h4>${label}</h4><div class="value">${trio(values.map(v => valid(v) ? money(v) : missing()))}</div>
      <div class="group">${deltas.join('')}</div></div>`;
  };
  html('#insight',`<div class="row"><strong>${paired ? subsetLabel() : allLabel()} · ${esc(presetName)} · ${currency} · ${scopeName()}</strong>
      <small>Logged H20 hours &nbsp; ${runs.map((a,i) => `<b class="${classes[i]}">${codes[i]} ${valid(a.total_gpu_hours) ? fixed(a.total_gpu_hours)+'h' : 'N/A'}</b>`).join(' / ')}</small></div>
    <div class="expenses">${metric('llm','LLM API') + metric('compute','H20 GPU') + metric('total',costLabel()+' cost')}</div>
    <p>${note} ${valid(llmMean) ? 'V3 vs Control LLM cost (gmean) '+pct(llmMean)+'.' : ''}${amounts.some(a => [a.compute,a.llm].includes(0)) ? ' Percentage changes from a zero baseline are N/A.' : ''}</p>`);
  $('#cost-unit').textContent = currency + ' · C / V2 / V3';
  $('#scope-note').textContent = currency + ' · ' + scopeName() + ' · Hours show all logged usage';
}
function renderTable() {
  function rows(label,runs,cls = '') {
    const amounts = runs.map(costs);
    return runs.map((a,j) => {
      const gpu = a.gpu ?? a, code = a.code ?? a, tk = a.tokens ?? a, cost = amounts[j];
      const known = valid(cost.llm);
      const na = known ? '' : missing(tk.timeout_5400s);
      const delta = change(amounts[0].total,cost.total);
      const tokens = known ? [num(tk.uncached_input_tokens),num(tk.cached_input_tokens),fixed(tk.cache_hit_pct)+'%',num(tk.output_tokens)] : Array(4).fill(na);
      return `<tr class="${cls}"><th scope="row">${esc(label)} ${arm(j)}</th>
        ${tokens.map(v => `<td>${v}</td>`).join('')}<td>${num(code.authored_tokens)}</td>
        <td>${fixed(gpu.agent_gpu_hours,4)}</td><td>${fixed(gpu.rerender_gpu_hours,4)}</td><td>${fixed(gpu.total_gpu_hours,4)}</td>
        <td>${known ? money(cost.llm) : na}</td><td class="violet">${money(cost.compute)}</td>
        <td><b>${known ? money(cost.total) : na}</b></td>
        <td>${!j ? '—' : !known ? na : chip(pct(delta,2),tone(-delta))}</td></tr>`;
    }).join('');
  }
  function summary(key,label) {
    const cls = billing === key ? 'included' : '';
    return `<tr class="summary-title ${cls}"><th colspan="13">${label}${cls ? chip('Active scope','c') : ''}</th></tr>` +
      rows(key === 'paired' ? 'Paired n='+subset.length : allLabel(),billingTotals(key === 'paired'),cls);
  }
  const all = summary('all',`${allLabel()} Total (${billingLabel()})`);
  const paired = complete() && !aggregate.paired_n4 ? '' :
    summary('paired',subsetLabel() + (complete() ? ' ('+subset.map(t => esc(t.code_letter)).join(', ')+')' : ''));
  html('#breakdown',header(['Task / Arm','Uncached In','Cached In','Cache Hit','Output','Authored Code','Agent GPU-h','Re-render GPU-h','Total GPU-h','LLM Cost','GPU Cost','Total Cost','Δ vs C']) +
    tasks.map(t => `<tbody class="${inScope().includes(t) ? 'included' : 'outside'}">${rows(t.short_title,arms(t))}</tbody>`).join('') +
    '<tfoot>' + (billing === 'all' ? all+paired : paired+all) + '</tfoot>');
}
function renderJobs() {
  let jobCount = 0;
  const groups = tasks.filter(t => t.engine === 'blender').flatMap(t => arms(t).map((a,i) => {
    function jobRow(job,stage) {
      jobCount++;
      return `<tr><th>${esc(t.short_title)} ${arm(i)}</th><td>${stage}</td>
        <td>${esc(job.job_id)}${job.note ? '<p>'+esc(job.note)+'</p>' : ''}</td>
        <td>${esc(job.mode)}</td><td>${esc(job.status.replaceAll('_',' '))}</td><td>${num(job.gpus)}</td>
        <td>${fixed(job.wall_s)}</td><td>${fixed(job.render_s)}</td><td>${num(job.files)}</td><td>${fixed(job.gpu_hours,4)}</td></tr>`;
    }
    return `<tbody>${a.gpu.agent_jobs.map(j => jobRow(j,'Agent')).join('')}${a.gpu.rerender_jobs.map(j => jobRow(j,'Re-render')).join('')}</tbody>`;
  }));
  $('#jobs summary span').textContent = `Cluster-reconciled H20 GPU audit & methodology · ${jobCount} jobs`;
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
  const selection = inScope();
  if (!selection.length) return;
  const width = $('#bars').clientWidth;
  if (!width) return;
  const runs = selection.map(t => arms(t).map(costs));
  const high = Math.max(...runs.flat().map(v => (v.total ?? v.compute ?? v.llm ?? 0) * factor()),.01);
  const step = niceStep(high / 4);
  const count = runs.length;
  // Reserve enough room for all three totals, including the extra CNY digit.
  const margin = 52, minGap = high < 100 ? 120 : 138;
  const cols = width >= count*minGap+margin ? count :
    count === 6 && width >= 3*minGap+margin ? 3 : Math.min(count,2);
  const rows = Math.ceil(count / cols);
  const height = rows === 1 ? 380 : 242;
  const w = Math.max(width,cols*minGap+margin), gap = (w-margin)/cols;
  const pitch = Math.min(gap*.32,58), bw = Math.min(35,pitch*.74);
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
      const i = row*cols+j;
      if (i >= count) break;
      const mid = margin+(j+.5)*gap, t = selection[i];
      runs[i].forEach((v,k) => {
        const x = mid+(k-1)*pitch, known = valid(v.total);
        const label = t.short_title+' '+codes[k]+' '+(known ? money(v.total) : 'GPU '+money(v.compute)+' · LLM '+money(v.llm));
        let y = base;
        body += `<g class="bar" tabindex="0" data-index="${i}" data-arm="${k}" aria-label="${esc(label)}">
          <rect x="${x-pitch/2}" y="${base-h-30}" width="${pitch}" height="${h+53}" fill="transparent"/>`;
        for (const [key,,color] of parts) {
          if (!valid(v[key])) continue;
          const size = h * v[key]*factor()/(4*step);
          y -= size;
          body += `<rect x="${x-bw/2}" y="${y}" width="${bw}" height="${size}" fill="${color}"/>`;
        }
        if (known) {
          body += txt(x,y-7,shortMoney(v.total),'total');
        } else if (!valid(v.llm)) {
          const top = base-h-6, note = scope === 'api' ? 'GPU excluded' : 'GPU only';
          body += line(x-bw/2,y-2,x+bw/2,y-2,'cap') + line(x,top,x,y-4,'connector') +
            (gap < 122 ? txt(x,top-16,note,'incomplete') + txt(x,top-4,'LLM N/A','incomplete') :
              txt(mid,top-5,note+' · LLM N/A','incomplete'));
        } else {
          body += txt(x,y-7,'GPU N/A','incomplete');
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
      (!valid(v.llm) ? '<p class="warn">LLM '+missing(arms(selection[i])[j].tokens.timeout_5400s)+'</p>' : '') +
      [['Uncached In',v.uncached],['Cached In',v.cached],['Output',v.output],['LLM API',v.llm],
        ['Agent H20 GPU',v.agent],['Re-render H20 GPU',v.rerender],['Total',v.total]]
      .map(([name,value]) => `<div>${name}<b>${money(value,4)}</b></div>`).join(''));
  });
}


function scatterChart() {
  const width = $('#scatter').clientWidth;
  if (!width) return;
  const [from,to] = pairs[frontier], points = [], notes = [], exclusions = [];
  let zeroBase = false;
  for (const t of inScope()) {
    const runs = arms(t), prices = runs.map(costs);
    const dx = {
      cost:change(prices[from].total,prices[to].total),
      llm:change(prices[from].llm,prices[to].llm),
      code:change(runs[from].code.authored_tokens,runs[to].code.authored_tokens)
    };
    if (!valid(dx[axis])) {
      if (axis !== 'code' && (!valid(prices[to].llm) || !valid(prices[from].llm))) exclusions.push(t.short_title);
      else if (axis === 'code' ? runs[from].code.authored_tokens === 0 : prices[from][axis === 'llm' ? 'llm' : 'total'] === 0) zeroBase = true;
      continue;
    }
    points.push({i:tasks.indexOf(t),t,dx,dy:t.quality.overall[deltaKeys[frontier]]});
  }
  if (exclusions.length) notes.push(`Missing LLM usage excludes ${exclusions.join(', ')} from cost Δ%.`);
  if (zeroBase) notes.push('Points with a zero baseline have no percentage change.');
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
    const {x,y} = candidates.sort((a,b) => a.cost-b.cost)[0] ?? {x:l+2,y:p.y};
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
  if (workspace !== 'studio') return;
  hideTip();
  if (!inScope().length) html('#bars','');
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
    '<details><summary>Inspect all '+tasks.length+' justifications</summary>'+tasks.map((t,index) => {
      const item = dimension(index,j);
      return `<h4>${esc(t.short_title)} · ${weight(item)}</h4>${evidence(item)}`;
    }).join('')+'</details>';
  html('#inspect',`<div><strong>${esc(tasks[i]?.title ?? tasks.length+'-Task Mean')} · ${esc(d.name)}</strong>
    ${chip(weight(d))}<span class="triplet">${trio(fields.map(f => score(d[f])))}</span>
    ${deltaKeys.map((k,n) => `<span ${n===2 && rubric!==2 ? 'hidden' : ''}>${chip(['V3−C','V3−V2','V2−C'][n]+' '+sign(d[k])+score(Math.abs(d[k])),tone(d[k],4))}</span>`).join('')}</div>${notes}`);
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
      return `<td><button data-cell="${i}-${j}" title="${hint}" aria-label="${esc(t?.short_title ?? 'Mean')} ${esc(name)} · ${hint}"
        style="background:rgba(${color},${.05+Math.min(.3,Math.abs(n)*.2)})">
        ${values}<strong class="${rounded(n) < 0 && n >= -.6 ? 'warn' : tone(n)}">${signed(n)}</strong></button></td>`;
    }).join('');
    const inspect = `data-overall="${i}-${columns.length-1}" title="Inspect overall scores"`;
    return `<tr><th scope="row"><button ${inspect}>${t ? esc(t.short_title) : tasks.length+'-Task Mean'}</button></th>${cells}
      <td><button ${inspect}>${t ? verdict(t.quality,rubric) : codes[b]+' − '+codes[a]}</button></td></tr>`;
  }
  html('#heatmap',header(['Task',...columns.map(esc),'Verdict'])+'<tbody>'+tasks.map((_,i) => row(i)).join('')+'</tbody><tfoot>'+row(tasks.length)+'</tfoot>');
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
  html('#rollup',chip(`<strong>${num(f.total)} V2 regressions</strong> <span class="good">${num(f.FIXED_IN_V3)} fixed</span> · ${num(f.PARTIALLY_FIXED)} partial · ${num(f.STILL_OPEN)} still open · <span class="bad">${num(f.WORSENED)} worsened</span>`) +
    chip(`<strong>${num(w.total_v2_wins)} V2 wins</strong> ${num(w.retained_or_improved)} retained · ${num(w.lost_in_v3)} lost`) +
    chip(num(all.new_v3_regressions_total)+' new V3 regressions','bad') + chip(num(all.new_v3_wins_total)+' new V3 wins','good'));
  choices('#causes','causes','r1_r8_scorecard',renderCauses);
  renderCauses('r1_r8_scorecard');
  html('#roadmap',audit.v4_patch_roadmap.map(p => `<article class="panel patch">
    <div class="group"><b class="mono c">${esc(p.id)}</b>${chip(esc(p.priority),p.priority.startsWith('Critical') ? 'warn' : 'c')}</div>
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
    const tally = Object.keys(fates).map((f,j) => `<span class="${fateTone[f]}">${'FPOW'[j]} ${num(q.v2_fate_counts[f])}</span>`).join(' / ');
    return `<details class="panel audit" ${i === active ? 'open' : ''}><summary>
      ${icon('down')}<strong>${esc(t.title)}</strong>${chip(esc(t.category))}
      ${verdict(q,0,true)}${verdict(q,1,true)}
      <span class="triplet">${trio(fields.map(f => score(q.overall[f])))}</span>
      <span class="count mono" title="Fixed / Partial / Open / Worsened">${tally}</span>
      <button class="basic load">${icon('play')}Load in Theater</button></summary>
      <div class="audit-content">${q.audit_source_note ? `<p class="audit-note">${esc(q.audit_source_note)}</p>` : ''}<h4>Executive summary</h4><p>${rich(q.executive_summary)}</p>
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

async function loadJson(url) {
  const response = await fetch(url);
  if (!response.ok) throw Error(url + ' unavailable');
  return response.json();
}
async function start() {
  [data,team] = await Promise.all([loadJson('./data.json'),loadJson('./team_experiments.json')]);
  ({tasks,aggregate,pricing} = data);
  ids = data.meta.arms;
  const runs = ids.reduce((sum,id) => sum + aggregate[id].runs,0);
  const passed = ids.reduce((sum,id) => sum + aggregate[id].media_pass,0);
  $$('[data-icon]').forEach(el => el.innerHTML = icon(el.dataset.icon));
  $('#status').dataset.studio = passed + '/' + runs + ' MEDIA PASS';
  html('#scope-summary',`${pad(tasks.length)} tasks <span>/</span> ${num(runs)} films <span>/</span> 3 arms <span>/</span> xhigh audit`);
  html('#arms',ids.map((id,i) => `<span class="${classes[i]}">${arm(i)}${i ? '' : 'Control'} <code>${esc(data.meta.arm_labels[id].split(' · ')[1])}</code></span>`).join('<small>vs</small>'));
  $$('.judge').forEach(el => el.textContent = data.meta.model + ' · xhigh');
  initPricing();
  initTheater();
  html('#segments',legend(parts.map(([,name,color]) => [name,color])));
  html('#engines',legend(Object.values(engines)));
  comparison('#frontier',value => { frontier = value; scatterChart(); });
  comparison('#rubric',value => { rubric = value; renderMatrix(); });
  choices('#axis','axis',axis,value => { axis = value; scatterChart(); });
  selectPreset(pricing.default_preset);
  renderJobs();
  renderMatrix();
  renderEmpirical();
  renderAudits();
  initTeam();
  initWorkspaces();
  let lastWidth = 0;
  const observer = new ResizeObserver(() => {
    const width = $('#bars').clientWidth;
    if (!width || lastWidth === width) return;
    lastWidth = width;
    renderCharts();
  });
  observer.observe($('#bars'));
}


// Keep the source precision for reported percentages. Live comparisons use
// unrounded token counts and USD rates, converting only for display.
const percent = n => pct(n);
const tokens = n => !valid(n) ? 'N/A' : n >= 1e6 ? fixed(n/1e6)+'M' : n >= 1000 ? compact(n) : num(n);
const reductionTone = m => valid(m.delta) ? tone(-m.percent,1) : 'warn';
const link = (url,label,glyph) => typeof url === 'string' && /^https:\/\//i.test(url) ? `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${glyph ? icon(glyph) : ''}${esc(label)}${icon('external')}</a>` : '';
function measure(left,right,reported) {
  const delta = valid(left) && valid(right) ? right-left : null;
  return {left,right,delta,percent:reported ?? change(left,right)};
}
function difference(m,format,unit = '') {
  if (!valid(m.delta)) return 'N/A';
  const prefix = format === money ? sign(m.delta * factor(),2) : sign(m.delta,3);
  return prefix + format(Math.abs(m.delta)) + unit + ' (' + percent(m.percent) + ')';
}
const valuesLR = (m,format) => 'Left ' + format(m.left) + ' → Right ' + format(m.right);
const rangeText = (m,format) => format(m.left) + ' → ' + format(m.right);
function gyResults(task,index,inputOnly = false) {
  const [a,b] = pairs[index], runs = arms(task);
  const [left,right] = [runs[a],runs[b]], l = costs(left), r = costs(right);
  const key = inputOnly ? 'input_tokens' : 'total_session_tokens';
  const quality = task.quality.overall;
  return {
    code:measure(left.code.authored_tokens,right.code.authored_tokens),
    session:measure(left.tokens[key],right.tokens[key]),
    cost:measure(l.total,r.total), llm:measure(l.llm,r.llm), gpu:measure(l.compute,r.compute),
    quality:measure(quality[fields[a]],quality[fields[b]]),
    cpuLocal:[left,right].every(a => valid(a.gpu.total_gpu_hours) && a.gpu.total_gpu_hours === 0),
    timeout:(!valid(l.llm) && left.tokens.timeout_5400s) || (!valid(r.llm) && right.tokens.timeout_5400s),
    passLeft:left.media_pass, passRight:right.media_pass
  };
}
function tile(title,value,detail,cls = '') {
  return `<div class="delta-tile"><small>${title}</small><strong class="${cls}">${value}</strong><div>${detail}</div></div>`;
}
function gyCostTile({cost,llm,gpu,cpuLocal,timeout}) {
  const gpuLine = cpuLocal && gpu.left === 0 && gpu.right === 0 ? `H20 GPU ${money(0)} (CPU-local)` :
    scope === 'api' ? 'H20 GPU excluded from scope' : 'H20 GPU ' + rangeText(gpu,money) + ' · ' + difference(gpu,money);
  const label = currency + ' · ' + costLabel() + ' cost' + (scope === 'api' ? '' : ' · '+scopeName());
  if (!valid(llm.delta)) {
    return tile(label,'LLM N/A'+(timeout ? ' (5400s timeout)' : ''),
      `LLM API ${rangeText(llm,money)}<br>${gpuLine}`,'warn timeout-value');
  }
  const apiLine = scope === 'api' ? '' : `<br>LLM API ${rangeText(llm,money)} · ${difference(llm,money)}`;
  return tile(label,difference(cost,money),`${valuesLR(cost,money)}${apiLine}<br>${gpuLine}`,reductionTone(cost));
}
function deltaTiles(m,status,{inputOnly = false,tianhe} = {}) {
  const {code,cost,session,quality,shared,estimate} = m;
  const sharedNote = shared ? 'Shared 10-clip session' : '';
  const qualityDelta = quality ? `<span>Astra Quality ${rangeText(quality,score)} · <b class="${tone(quality.delta,4)}">${sign(quality.delta)+score(Math.abs(quality.delta))}</b></span>` : '';
  const sessionLabel = (inputOnly ? 'Session input tokens' : 'Session tokens') + (shared ? ' · group total' : '');
  const sessionValue = valid(session.right) ? percent(session.percent) : m.timeout ? 'N/A (5400s timeout)' : 'N/A';
  const costTitle = tianhe ? ' Est. API cost' : ' cost'+(shared ? ' · '+sharedNote : '');
  const costNote = tianhe ? '<br>API-priced est. ($8/$0.40/$40)' : estimate ? ' · '+estimate : '';
  let codeDetail = valuesLR(code,num);
  let sessionDetail = `<span title="${rangeText(session,num)}">${valuesLR(session,inputOnly ? num : tokens)}</span>`;
  if (tianhe) {
    const {src_files:files,render_s:render,wall_min:wall,calls} = tianhe;
    const wallL = valid(wall.wall_s_no_skill) ? wall.wall_s_no_skill / 60 : wall.no_skill;
    const wallR = valid(wall.wall_s_v3) ? wall.wall_s_v3 / 60 : wall.v3;
    codeDetail += `<br>Files ${num(files.no_skill)} → ${num(files.v3)}`;
    sessionDetail += ` ${status}<br>H100 render ${fixed(render.no_skill,1)}s → ${fixed(render.v3,1)}s (${fixed(render.no_skill/render.v3,1)}×)
      <br>Wall ${fixed(wallL,1)}m → ${fixed(wallR,1)}m · Calls ${num(calls.no_skill)} → ${num(calls.v3)}`;
  } else {
    sessionDetail += ` ${shared ? '· '+sharedNote : ''}<div class="delta-extra">${qualityDelta}${status}</div>`;
  }
  return `<div class="delta-grid">
    ${tile('Code size · cl100k authored tokens',difference(code,num,' tokens'),codeDetail,reductionTone(code))}
    ${m.llm ? gyCostTile(m) : tile(currency+costTitle,difference(cost,money),valuesLR(cost,money)+costNote,reductionTone(cost))}
    ${tile(sessionLabel+(tianhe ? ' &amp; speedup' : ''),sessionValue,sessionDetail,reductionTone(session))}
  </div>`;
}
function renderGyDeltas() {
  if (!rates || !current()) return;
  const comparisons = mode === 'trio' || (mode === 'sheet' && sheetType === '3') ? [0,1] :
    [mode === 'sheet' ? 2 : pairIndex];
  html('#gy-pair-deltas',comparisons.map(index => {
    const [a,b] = pairs[index];
    return `<div class="delta-label"><b class="${classes[b]}">${names[b]} vs ${names[a]}</b> Right vs Left</div>` +
      deltaTiles(gyResults(current(),index,true),'',{inputOnly:true});
  }).join(''));
}

// All tracks share one comparison shape. The short clips reference a
// single group bill. The gy snapshot supplies labels and links only.
function normalizeCase(c) {
  const taskIndex = c.member === 'gy' ? tasks.findIndex(t => t.id === c.id) : -1;
  const task = tasks[taskIndex];
  const model = c.model_label ?? c.model;
  const family = /astra/i.test(model) ? 'astra' : 'fable';
  const track = c.member === 'ys' ? c.subset : c.member;
  const tag = [c.member,c.subset].filter(Boolean).join(' / ');
  const brief = c.prompt_excerpt.match(/^Project Brief: "([^"]+)"/)?.[1];
  const title = (track === 'tianhe' ? c.display_title : task?.title) ?? c.title_zh ?? brief ?? (c.id === featuredPair.id ? '圆明园' :
    c.id.replace(/^[a-z]\d+-/i,'').replaceAll('-',' ').replace(/\b\w/g,l => l.toUpperCase()));
  const shared = c.cost_scope === 'shared_group_short_10';
  const apiCost = side => {
    const fresh = c.session_tokens['fresh_'+side], cached = c.session_tokens['cached_'+side];
    const output = c.output_tokens?.[side];
    return [fresh,cached,output].every(valid) ? (fresh * 8 + cached * 0.4 + output * 40) / 1e6 : c.cost_usd[side];
  };
  const metric = key => {
    if (track === 'tianhe' && key === 'cost_usd') return measure(apiCost('no_skill'),apiCost('v3'));
    const source = shared && key !== 'code_tokens' ? team.members.st.summary.short_10 : c;
    const {no_skill,v3,delta_pct} = source[key];
    return measure(no_skill,v3,track === 'testset10' ? delta_pct : null);
  };
  const estimated = c.cost_usd;
  const estimate = track === 'tianhe' ? 'API est.' :
    estimated?.estimated_no_skill ? (estimated.estimated_v3 ? 'est. both' : 'est. left') :
    estimated?.estimated_v3 ? 'est. right' : '';
  const metrics = task ? gyResults(task,0) : {
    code:metric('code_tokens'), cost:metric('cost_usd'), session:metric('session_tokens'),
    passLeft:c.pass_no_skill, passRight:c.pass_v3, shared, estimate
  };
  const poster = task ? task.keyframes[featuredFrames[taskIndex]].v3_url : c.posters?.v3 ?? c.poster ?? c.posters?.no_skill;
  const search = [c.uid,c.display_title,c.engine,c.prompt_excerpt,c.model,model,tag,title,task?.short_title,task?.tagline].join(' ').toLowerCase();
  return {c,taskIndex,task,model,family,track,tag,title,poster,search,metrics};
}
const resultWord = pass => pass == null ? 'N/A' : pass ? 'PASS' : 'FAIL';
function statusText({c,metrics:m}) {
  if (c.pass_type === 'rerender_spec') return 'Spec '+resultWord(m.passLeft)+' → '+resultWord(m.passRight);
  return c.verify_pass ? 'Verify '+resultWord(c.verify_pass.v3)+' · Intent '+resultWord(c.intent_pass.v3) :
    resultWord(m.passLeft)+' → '+resultWord(m.passRight);
}
function statusChip(item) {
  const text = statusText(item);
  return chip(text,text.includes('FAIL') ? 'warn' : 'good');
}
function geoChange(ratios) {
  if (!ratios.length || ratios.some(m => !(m.left > 0) || !valid(m.right))) return null;
  return (ratios.reduce((product,m) => product * (m.right/m.left),1) ** (1/ratios.length)-1)*100;
}
function renderTracks() {
  const {weian,st,ys,tianhe} = team.members;
  const {summary:spec} = tianhe;
  const {cost_usd:cost,render_s:render} = spec;
  const {long_10:long,short_10:short,combined_20:combined} = st.summary;
  const exact = m => change(m.no_skill,m.v3);
  const {testset10:test,regen27:regen} = ys.subsets;
  const index = id => team.team_overview.member_index.find(s => s.id === id);
  const gy = teamCases.filter(x => x.task);
  const billed = gy.filter(x => billedTasks.includes(x.task));
  const [totalLeft,,totalRight] = billingTotals(!complete()).map(a => costs(a).llm);
  const blended = geoChange(billed.map(x => x.metrics.cost));
  function stats(summary,costLabel='Cost',suffix='') {
    const {code_tokens_delta_pct:code,session_tokens_delta_pct:session,cost_usd_delta_pct:cost} = summary;
    return `<div class="track-stats">${[['Code',code],['Session',session],[costLabel,cost]].map(([name,n]) =>
      `<span><small>${name}${suffix}</small><b class="${tone(-n,1)}">${percent(n)}</b></span>`).join('')}</div>`;
  }
  function gmeanStats(m,label,suffix) {
    return stats({code_tokens_delta_pct:m.code_tokens.gmean_delta_pct,session_tokens_delta_pct:m.session_tokens.gmean_delta_pct,
      cost_usd_delta_pct:m.cost_usd.gmean_delta_pct},label,suffix);
  }
  function card(id,iconName,meta,content) {
    return `<article class="panel track-card track-${id}">
      <h3><button data-track-card="${id}" data-testid="track-card-${id}" aria-label="Explore ${id} cases">
        ${icon(iconName)}${id}<span>${meta}</span>${icon('right')}</button></h3>${content}</article>`;
  }
  const summaries = Object.values(weian.model_summaries);
  const passing = summaries.reduce((s,m)=>s+m.paired_passing_n,0);
  const group = (title,detail,statsRow) => `<div class="track-group"><h4>${title}</h4><small>${detail}</small>${statsRow}</div>`;
  html('#team-tracks',
    card('weian','dual',`${num(weian.total_cases)} cases · ${num(passing)} paired passing`,
      summaries.map(m => group(esc(m.model_label),`${num(m.pass_no_skill)}/${num(m.total_cases)} → ${num(m.pass_v3)}/${num(m.total_cases)} PASS`,
        gmeanStats(m))).join('')) +
    card('st','film',`${num(st.total_cases)} Metal cases · ${num(st.paired_cases)}/${num(st.total_cases)} paired`,
      group('Metal · Long + Short',esc(st.models[0]),stats({
        code_tokens_delta_pct:exact(combined.code_tokens),session_tokens_delta_pct:exact(combined.session_tokens),
        cost_usd_delta_pct:exact(combined.cost_usd)})) +
      `<div class="track-detail"><div>Long ${num(long.n)} <b>${percent(exact(long.cost_usd))} cost</b></div>
       <div>Short ${num(short.n)} · shared session <b>${percent(exact(short.cost_usd))} cost</b></div>
       ${esc(index('st').pass_rate)} PASS</div>`) +
    card('ys','scan',`${num(ys.total_cases)} cases · ${num(test.n)} paired`,
      group('testset10 · Held-out generalization',`Verify ${num(test.verify_pass.v3)}/${num(test.n)} · Intent ${num(test.intent_pass.v3)}/${num(test.n)}`,stats(index('ys_testset10'))) +
      `<div class="track-detail"><strong>regen27</strong> · ${num(regen.n)} in-distribution · with-skill Batch 1<br>
       Verify ${num(regen.verify_pass_v3)}/${num(regen.n)} · Intent ${num(regen.intent_pass_v3)}/${num(regen.n)}<br><span class="warn">No-skill pending · Overfitting caution</span></div>`) +
    card('gy','trio',`${gy.length} long-form cases · 1080p`,
      group('3-way · Control / V2 / V3',`${gy.filter(x=>arms(x.task)[2].rerender_ok).length}/${gy.length} PASS (clean rerender)`,stats({
        code_tokens_delta_pct:geoChange(gy.map(x => x.metrics.code)),
        session_tokens_delta_pct:geoChange(billed.map(x => x.metrics.session)),
        cost_usd_delta_pct:geoChange(billed.map(x => x.metrics.llm))
      },'LLM cost',' (gmean)')) +
      `<div class="track-detail">Code n=${tasks.length} · Complete billing ${coverage()}
       <div><span>LLM ${money(totalLeft)} → ${money(totalRight)} (${pct(change(totalLeft,totalRight))})</span>
       <b class="${tone(-blended,1)}">${costLabel()} (gmean) ${percent(blended)}</b></div></div>
       <button class="basic primary" id="open-studio" data-testid="open-studio">Open 3-Way Studio →</button>`) +
    card('tianhe','api',`${num(tianhe.total_cases)} Three.js cases · ${num(tianhe.paired_cases)}/${num(tianhe.total_cases)} paired`,
      group(esc(tianhe.models[0])+' · 24s 1080p60',
        `${num(spec.pass_no_skill)}/${num(spec.n)} → ${num(spec.pass_v3)}/${num(spec.n)} PASS (re-render spec)`,
        gmeanStats(spec,'Est. cost',' (gmean)')) +
      `<div class="track-detail">
        <div>Est. API (10-case total) <b>${money(cost.total_no_skill)} → ${money(cost.total_v3)} (${percent(change(cost.total_no_skill,cost.total_v3))})</b></div>
        <div>H100 render (mean) <b>${fixed(render.mean_no_skill,1)}s → ${fixed(render.mean_v3,1)}s (${fixed(render.total_no_skill/render.total_v3,1)}× faster)</b></div>
        <small>Non-blind spec check · API-priced est.</small></div>`));
}
function refreshTeamMetrics() {
  for (const item of teamCases) if (item.task) item.metrics = gyResults(item.task,0);
  renderTracks();
  renderFeatureMetrics();
  renderStageMetrics();
  renderResults();
}

// Each Hub player owns its clock, pending seeks, audio and animation frame.
// A source change keeps the requested time even while metadata is in flight.
function createPairPlayer(root,prefix,labels,duration,fps) {
  const sides = ['left','right'];
  const snap = fps ? .001 : .03;
  root.innerHTML = `<div class="screens dual">${sides.map((side,i) =>
    `<div><div class="slate"><div class="row">
       <strong class="${i ? 'v3' : 'c'}">${esc(labels[i])} <span class="speaker" hidden>${icon('sound')}</span></strong>
       <small class="stream-meta"></small></div></div>
     <video muted playsinline preload="metadata" id="${prefix}-vid-${side}" data-testid="${prefix}-vid-${side}" aria-label="${esc(labels[i])}"></video></div>`).join('')}</div>
    <div class="transport">
      <button class="pair-play" id="${prefix}-play" data-testid="${prefix}-play" aria-label="Play both videos">${icon('play')}</button>
      <div class="time"><span></span> / <span></span></div>
      <div class="scrub"><input type="range" id="${prefix}-timeline" data-testid="${prefix}-timeline" min="0" step="0.01" value="0" aria-label="Seek both videos"></div>
      <select id="${prefix}-speed" data-testid="${prefix}-speed" aria-label="Playback speed">${[0.5,1,1.5,2].map(n =>
        `<option value="${n}" ${n===1 ? 'selected' : ''}>${n}×</option>`).join('')}</select>
      <div class="seg pair-audio" role="group" aria-label="Audio source">${['Muted',...labels].map((label,i) =>
        `<button data-side="${i-1}" data-testid="${prefix}-audio-${['mute',...sides][i]}">${icon(i ? 'sound' : 'mute')}${esc(label)}</button>`).join('')}</div>
    </div><div class="pair-status" role="status"></div>`;
  const pair = $$('video',root), [master,follower] = pair;
  const play = $('.pair-play',root), slider = $('input',root), speed = $('select',root);
  const [now,end] = $$('.time span',root), message = $('.pair-status',root);
  let elapsed = 0, length = duration, running = false, held = false, frame, version = 0;
  let sourceGeneration = 0, audioIndex = -1, hintTimer, highBitrate = 0;
  function display(time) {
    elapsed = Math.max(0,Math.min(time,length ?? Infinity));
    now.textContent = timecode(elapsed);
    end.textContent = timecode(length);
    slider.disabled = !length;
    slider.max = length || 1;
    slider.value = elapsed;
    slider.style.setProperty('--elapsed',(length ? 100*elapsed/length : 0)+'%');
  }
  function align(video,time,tolerance = .03) {
    if (video.readyState && Math.abs(video.currentTime-time) > tolerance) video.currentTime = time;
  }
  function clearStatus() {
    clearTimeout(hintTimer);
    message.classList.remove('buffering');
    message.textContent = '';
  }
  function buffering() {
    if (!running || message.classList.contains('buffering')) return;
    message.classList.add('buffering');
    message.textContent = 'Buffering…';
    if (highBitrate) hintTimer = setTimeout(() => {
      message.textContent = `4K stream buffering (~${highBitrate} Mbps) — switch to 1080p Web (Fast) for instant playback`;
    },6000);
  }
  function hold() {
    held = true;
    version++;
    cancelAnimationFrame(frame);
    // Leave unstarted streams loading. Calling pause at HAVE_NOTHING can abort startup.
    pair.forEach(v => { if (!v.paused && (ready(v) || !running)) v.pause(); });
  }
  function stop() {
    releasePlayback(pair);
    if (running && !held && master.readyState) display(master.currentTime);
    running = false;
    hold();
    clearStatus();
    pair.forEach(v => align(v,elapsed,snap));
    play.innerHTML = icon('play');
    play.setAttribute('aria-label','Play both videos');
  }
  function failed() {
    stop();
    message.textContent = 'Playback unavailable. Check network access and browser support, then try again.';
  }
  function finish() {
    stop();
    display(length ?? elapsed);
    pair.forEach(v => align(v,elapsed,.001));
  }
  function seek(time) {
    if (length && time >= length) return finish();
    if (running) hold();
    display(time);
    pair.forEach(v => align(v,elapsed,.001));
    if (running) resume();
  }
  async function resume() {
    if (!running || !held) return;
    if (pair.some(v => v.error)) return failed();
    if ((length && elapsed >= length) || pair.some(v => v.ended)) return finish();
    if (!pair.every(ready)) {
      hold();
      return buffering();
    }
    pair.forEach(v => align(v,elapsed,snap));
    if (!pair.every(ready)) return buffering();
    clearStatus();
    held = false;
    const run = ++version;
    frame = requestAnimationFrame(tickPair);
    try { await Promise.all(pair.map(v => v.play())); }
    catch { if (version === run) failed(); }
  }
  function stalled() {
    if (!running) return;
    if (!held && master.readyState) display(master.currentTime);
    buffering();
    if (!pair.every(ready)) hold();
  }
  function tickPair() {
    if (!running || held) return;
    if (pair.some(v => v.error)) return failed();
    if (pair.some(v => v.ended)) return finish();
    if (!pair.every(ready)) return stalled();
    display(master.currentTime);
    if (Math.abs(follower.currentTime-elapsed) > .08) return seek(elapsed);
    frame = requestAnimationFrame(tickPair);
  }
  function toggle() {
    if (running) return stop();
    if (document.hidden) return;
    if (length && elapsed >= length-.02) seek(0);
    claimPlayback(pair,stop);
    clearStatus();
    running = held = true;
    pair.forEach(v => v.preload = 'auto');
    play.innerHTML = icon('pause');
    play.setAttribute('aria-label','Pause both videos');
    resume();
  }
  function audioSide(index) {
    audioIndex = index;
    pair.forEach(v => v.muted = true);
    if (index >= 0) pair[index].muted = false;
    $$('[data-side]',root).forEach(b => b.setAttribute('aria-pressed',+b.dataset.side === index));
    $$('.speaker',root).forEach((el,i) => el.hidden = i !== index);
  }
  $$('[data-side]',root).forEach(b => b.onclick = () => audioSide(+b.dataset.side));
  audioSide(-1);
  play.onclick = toggle;
  slider.oninput = () => seek(+slider.value);
  speed.onchange = () => pair.forEach(v => v.defaultPlaybackRate = v.playbackRate = +speed.value);
  function load(streams,bitrate = 0) {
    const wasRunning = running, source = ++sourceGeneration;
    if (wasRunning && !held && master.readyState) display(master.currentTime);
    hold();
    clearStatus();
    highBitrate = bitrate;
    length = duration;
    pair.forEach((v,i) => {
      const stream = streams[i];
      $$('.stream-meta',root)[i].textContent = stream.meta;
      v.onclick = toggle;
      v.onloadedmetadata = () => {
        if (source !== sourceGeneration) return;
        const known = [duration,...pair.map(p => p.duration)].filter(n => valid(n) && n > 0);
        const previous = length;
        length = known.length ? Math.min(...known) : null;
        if (!duration && isHF(stream.src) && valid(v.duration)) {
          $$('.stream-meta',root)[i].textContent = 'HF CDN · ' + timecode(v.duration);
          $('.time',root).title = 'Synchronized playback covers the common duration.';
        }
        display(elapsed);
        if (length && length < previous) pair.forEach(p => align(p,elapsed,.001));
        else align(v,elapsed,.001);
      };
      v.onended = () => { if (source === sourceGeneration && running) finish(); };
      v.onloadeddata = v.oncanplay = v.onseeked = v.onplaying = () => {
        if (source !== sourceGeneration || !running) return;
        if (held) resume();
        else if (pair.every(ready)) clearStatus();
      };
      v.onwaiting = v.onstalled = stalled;
      v.ontimeupdate = () => {
        if (running && !held && message.textContent && pair.every(p => p.readyState >= 3)) clearStatus();
      };
      v.onpause = () => {
        if (running && !held && v.paused && !v.ended) stop();
      };
      v.onerror = () => { if (source === sourceGeneration && v.error) failed(); };
      v.preload = wasRunning ? 'auto' : 'metadata';
      setMedia(v,stream.poster,'poster');
      setMedia(v,stream.src);
      v.defaultPlaybackRate = +speed.value;
      v.load();
      v.playbackRate = +speed.value;
    });
    audioSide(audioIndex);
    display(elapsed);
    if (wasRunning) resume();
  }
  return {load,stop};
}
function renderFeatureMetrics() {
  const f = featuredPair;
  function metrics(side,heading,note) {
    const right = side === 'right', code = f['code_tokens_'+side];
    const entries = [['Code tokens',tokens(code)],['Session',tokens(f['session_tokens_'+side])],
      ['Cost',money(f['cost_usd_'+side])+(right && f.cost_estimated_right ? ' est.' : '')]];
    if (right) entries.push(['Wall time',esc(f.wall_display_right)]);
    return `<div class="feature-metrics"><div class="row"><strong class="${right ? 'v3' : 'c'}">${heading}</strong>${right ?
      chip('Verify '+resultWord(f.verify_pass_right)+' · Intent '+resultWord(f.intent_pass_right),'good') : ''}</div>
      <div class="feature-values">${entries.map(([k,v])=>`<span title="${k==='Code tokens' ? num(code) : v}"><small>${k}</small>${v}</span>`).join('')}</div>
      ${note ? '<small>'+note+'</small>' : ''}</div>`;
  }
  html('#ym-metrics',metrics('left','Left · Original 4K · no-skill','Andyson/wmdata hosts video-only MP4 · Source &amp; billing logs N/A')+
    metrics('right','Right · V3 · with-skill · '+esc(f.model_right),''));
}
function initFeatured() {
  const f = featuredPair, sides = ['left','right'];
  $('#ym-title').textContent = f.title;
  html('#ym-meta',`<span>${esc(f.engine)}</span>${link(f.github_url,'GitHub source','code')}
    ${link(f.left_video_4k_url,'Left 4K HF MP4')}${link(f.right_video_4k_url,'Right 4K HF MP4')}
    <span class="chip" id="ym-bandwidth"></span>`);
  html('#ym-prompt','<b>Prompt</b> '+esc(f.prompt_excerpt));
  ymPlayer = createPairPlayer($('#ym-player'),'ym',['Left · Original','Right · V3'],f.web_preview_meta.left.duration_s);
  let quality;
  function setQuality(value) {
    if (value === quality) return;
    quality = value;
    const high = value === '4k', meta = high ? f.stream_probe : f.web_preview_meta;
    const bandwidth = Math.round(meta.left.video_bitrate_mbps+meta.right.video_bitrate_mbps);
    const badge = $('#ym-bandwidth');
    badge.classList.toggle('warn',high);
    badge.textContent = high ? '~'+bandwidth+' Mbps combined · HF 4K CDN' : fixed(meta.combined_bitrate_mbps)+' Mbps combined · Local';
    ymPlayer.load(sides.map(side => {
      const v = meta[side];
      return {src:high ? f[side+'_video_4k_url'] : f.web_videos[side],poster:f.posters[side],
        meta:`${v.width}×${v.height} · ${v.fps} fps · ${fixed(v.size_mib)} MiB · ${fixed(v.video_bitrate_mbps,high ? 1 : 2)} Mbps`};
    }),high ? bandwidth : 0);
  }
  choices('#ym-quality','ymQuality','1080p',setQuality);
  setQuality('1080p');
  renderFeatureMetrics();
}

let selectedCase, currentReel, filtered = [], ordered = [], expandedCards = false;
let trackFilter = 'all', modelFilter = 'all', pairedOnly = false;
let sortKey = 'code', codeSort = 'code', sortDirection = 1;
const tracks = {all:'All',weian:'weian',st:'st',testset10:'ys (testset10)',regen27:'ys (regen27)',gy:'gy',tianhe:'tianhe'};
const models = {all:'All Models',astra:'GPT-6.3 Astra',fable:'Claude Fable 5.2'};
const cardLimit = 12;
function renderStageMetrics() {
  const target = '#team-stage-deltas';
  if (currentReel) {
    html(target,'<div class="case-note">Weian Top Showcase · Compilation reel across multiple cases</div>');
    return;
  }
  if (!selectedCase) return html(target,'');
  const {c,metrics:m} = selectedCase;
  if (!c.is_paired) {
    const regen = team.members.ys.subsets.regen27;
    html(target,`<div class="case-note caution"><b>Overfitting caution</b> · The skill was developed from this ${num(regen.n)}-case in-distribution training set. Batch 1 has V3 only. No-skill baselines are pending.
      <button id="held-out">Evaluate generalization on testset10 →</button></div>
      <div class="solo-metrics">${tile('V3 code tokens',num(m.code.right),'cl100k')}
        ${tile('Session tokens',tokens(m.session.right),num(m.session.right))}
        ${tile(currency+' cost',money(m.cost.right),m.estimate ? 'With-skill · est.' : 'With-skill')}
        ${tile('Wall time',esc(c.wall_min.display_v3),statusChip(selectedCase))}</div>`);
    $('#held-out').onclick = () => chooseTrack('testset10');
    return;
  }
  let note = '';
  if (c.video_layout === 'solo_v3_only') note = '<div class="case-note caution"><b>no-skill FAIL → V3 PASS</b> · The baseline failed to render a valid video. Only V3 plays below. Metrics include both attempts.</div>';
  if (m.shared) note = '<div class="case-note">A (no-skill) | B (previous, visual reference only) | C (V3) · Metrics compare A vs C. Cost and session tokens cover all 10 clips together.</div>';
  const tianhe = c.member === 'tianhe' ? c : null;
  const disclosure = tianhe ? '<span>Non-blind H100 re-render spec check · API-priced cost estimate</span>' : '';
  const caution = tianhe?.render_note ? `<div class="case-note caution"><b>Render check note</b> · ${esc(c.render_note)}</div>` : '';
  html(target,note+`<div class="delta-label"><b>Right vs Left</b> V3 vs no-skill ${m.llm ? ' · Live Studio rates' : ''}${disclosure}</div>`+
    deltaTiles(m,statusChip(selectedCase),{tianhe})+caution);
}
const webSpec = v => `${num(v.height)}p${num(v.fps)} Web · ${num(v.duration_s)}s`;
function renderPairStage({c,task}) {
  const fps = c.video_layout === 'dual_local' ? c.video_meta.no_skill.fps : null;
  stagePlayer = createPairPlayer($('#team-player'),'team-stage',['Left · no-skill','Right · V3'],task?.duration_s ?? c.duration_s,fps);
  if (task) {
    const pair = arms(task);
    return stagePlayer.load([0,2].map(i => ({
      src:pair[i].video_url,poster:task.keyframes[0][frameKeys[i]],meta:`1080p · ${fixed(pair[i].mp4_mib)} MiB`
    })));
  }
  stagePlayer.load(['no_skill','v3'].map(side => {
    const src = c.video_urls[side], v = c.video_meta?.[side];
    const meta = c.video_layout === 'dual_local' ? `${webSpec(v)} · ${fixed(v.size_mib)} MiB` : isHF(src) ? 'HF CDN' : '';
    return {src,poster:c.posters?.[side],meta};
  }));
}
function renderSingleStage(c) {
  const v = c.video_meta, solo = !currentReel && (!c.is_paired || c.video_layout === 'solo_v3_only');
  const src = c.web_video ?? c.video_urls?.v3;
  const label = solo ? '<b class="v3">Solo V3 · with-skill</b>' : c.video_layout === 'side_by_side_3pane' ?
    '<b class="c">A · no-skill</b> | B · previous | <b class="v3">C · V3</b>' :
    '<b class="c">Left · no-skill</b> | <b class="v3">Right · V3</b>';
  const hasSize = v && [v.width,v.height].every(n => Number.isFinite(n) && n > 0);
  const meta = v ? `${hasSize ? v.width+'×'+v.height+' · ' : ''}${num(v.duration_s)}s · ${num(v.fps)} fps · ${fixed(v.size_mib)} MiB` : isHF(src) ? 'HF CDN' : '';
  html('#team-player',`<div class="row pane-bar"><span>${label}</span>${meta ? chip(meta) : ''}</div>
    <video id="team-stage-video" data-testid="team-stage-video" aria-label="${esc(c.title ?? c.id)}" controls playsinline preload="metadata"></video>
    <div class="pair-status" role="status"></div>`);
  const video = $('#team-stage-video');
  if (hasSize) video.style.aspectRatio = v.width+'/'+v.height;
  setMedia(video,c.poster,'poster');
  setMedia(video,src);
  const stop = () => { video.pause(); releasePlayback(video); };
  video.onplay = () => {
    if (video.paused || !video.isConnected || document.hidden || workspace !== 'team') return stop();
    claimPlayback(video,stop);
  };
  video.onpause = () => { if (video.paused) releasePlayback(video); };
  video.onerror = () => {
    releasePlayback(video);
    $('.pair-status',$('#team-player')).textContent = 'Stream unavailable. Check network access and try again.';
  };
  if (currentReel && !document.hidden) {
    claimPlayback(video,stop);
    video.play().catch(() => releasePlayback(video));
  }
}
function caseLinks(c) {
  const drive = c.drive_links, hf = c.video_urls;
  const driveLabel = c.video_layout === 'dual_local' ? 'Drive 1080p60' : 'Drive';
  return link(c.github_url,'GitHub source code','code') + link(c.drive_video_url,'Drive original','files') +
    (drive ? link(drive.compare,'Drive comparison','files')+link(drive.no_skill,driveLabel+' no-skill')+link(drive.v3,driveLabel+' V3') : '') +
    (isHF(hf?.no_skill) ? link(hf.no_skill,'HF no-skill MP4') : '') + (isHF(hf?.v3) ? link(hf.v3,'HF V3 MP4') : '') +
    (hf?.external_original_4k ? '<a href="#team-featured">Compare with the original 4K ↑</a>' : '');
}
function streamTags(c) {
  if (c.video_layout === 'dual_local') {
    const {no_skill,v3} = c.video_meta;
    return chip(webSpec(v3),'c')+chip(`${fixed(no_skill.size_mib)} + ${fixed(v3.size_mib)} MiB`);
  }
  return Object.values(c.video_urls ?? {}).some(isHF) ? chip('HF CDN','c') : '';
}
function stopStage() {
  stagePlayer?.stop();
  const video = $('#team-stage-video');
  if (video) { video.pause(); releasePlayback(video); }
}
function updateSelection() {
  const i = ordered.indexOf(selectedCase);
  $('#case-position').textContent = i < 0 ? (currentReel ? 'Reel' : '0 / 0') : (i+1)+' / '+ordered.length;
  $$('#case-nav button').forEach(b => b.disabled = !ordered.length || (i >= 0 && ordered.length === 1));
  $$('[data-case]').forEach(el => {
    const on = el.dataset.case === selectedCase?.c.uid;
    el.classList.toggle('selected-row',on);
    if (on) el.setAttribute('aria-current','true');
    else el.removeAttribute('aria-current');
  });
  mark('#team-reels button','reel',currentReel?.id ?? '');
}
function showCase(item,reel = null) {
  stopStage();
  stagePlayer = null;
  // Release the previous decoder, including pending range requests on HF.
  $$('#team-player video').forEach(v => { v.onerror = null; v.removeAttribute('src'); v.load(); });
  selectedCase = item;
  currentReel = reel;
  $('#team-stage').dataset.uid = item?.c.uid ?? reel?.id ?? '';
  html('#team-player','');
  html('#case-info','');
  html('#case-notes','');
  updateSelection();
  renderStageMetrics();
  if (!item && !reel) {
    $('#case-title').textContent = 'No matching cases. Try another filter or search term.';
    return;
  }
  if (reel) {
    $('#case-title').textContent = reel.title;
    html('#case-info',`${chip('weian · Showcase','c')}<div class="links">${caseLinks(reel)}</div>`);
    renderSingleStage(reel);
    return;
  }
  const {c,tag,task,model,title} = item;
  html('#case-title',`${esc(title)} <small class="mono">${esc(c.id)}</small>`);
  html('#case-info',`<div class="group">${chip(esc(tag),'c')}${chip(esc(model))}${chip(esc(c.engine))}
    ${c.is_repo_port ? chip('Repo port','warn') : ''}${streamTags(c)}</div>
    <div class="links">${caseLinks(c)}
      ${task ? '<button class="basic primary" id="inspect-gy" data-testid="open-gy-task">Open in gy 3-Way Deep Studio →</button>' : ''}</div>`);
  if (task) $('#inspect-gy').onclick = () => navigate(filmHash(item.taskIndex));
  if (task || c.video_urls?.no_skill) renderPairStage(item);
  else renderSingleStage(c);
  const note = (heading,body) => body ? `<div><h4>${heading}</h4><p>${rich(body)}</p></div>` : '';
  const method = c.member === 'tianhe' ? team.members.tianhe : null;
  // Keep the check and outcome, omitting the parenthetical implementation details.
  const passNote = method?.pass_note?.replace(/ \([^()]+\); all /,'. All ');
  html('#case-notes',`<p class="prompt"><b>Prompt</b> ${rich(c.prompt_excerpt)}</p>`+
    note('Author visual critique · st',c.visual_critique)+note('Determinism',c.determinism_note)+
    note('Verification',team.members.ys.subsets[c.subset]?.verify_note)+
    note('Re-render verification',passNote)+
    note('API pricing · USD',method?.pricing_note));
}
function inspectCase(uid) {
  const item = teamCases.find(x => x.c.uid === uid);
  if (item !== selectedCase) showCase(item);
  $('#team-stage').scrollIntoView({block:'start'});
}
function stepCase(direction) {
  const i = ordered.indexOf(selectedCase);
  const next = i < 0 ? (direction > 0 ? 0 : ordered.length-1) : (i+direction+ordered.length)%ordered.length;
  if (ordered[next]) inspectCase(ordered[next].c.uid);
}
function renderCards() {
  const more = $('#more-cards');
  more.hidden = ordered.length <= cardLimit;
  more.textContent = expandedCards ? 'Show fewer cards' : 'Show all cards ('+ordered.length+')';
  more.setAttribute('aria-expanded',expandedCards);
  const cards = expandedCards ? ordered : ordered.slice(0,cardLimit);
  html('#team-cards',cards.map(({c,poster,tag,title,metrics:m,family}) => {
    const thumb = mediaUrl(poster);
    const preview = thumb ? `<img loading="lazy" alt="" src="${esc(thumb)}">` :
      `<span class="hf-preview">${icon('film')}${esc(c.engine)}<small>${isHF(c.video_urls?.v3) ? 'HF CDN · ' : ''}${tokens(m.code.right)} tokens</small></span>`;
    return `<button class="panel case-card" data-case="${esc(c.uid)}" title="${esc(c.uid)}">
      ${preview}<strong>${esc(title)}</strong><span>${esc(tag)} · ${family === 'astra' ? 'Astra' : 'Fable'}</span>
      <span>${c.is_paired ? 'Code '+percent(m.code.percent) : 'V3 only'} · ${money(m.cost.right)}${m.shared ? ' group' : c.member === 'tianhe' ? ' API est.' : c.cost_usd?.estimated_v3 ? ' est.' : ''}</span></button>`;
  }).join(''));
}
function sortedCases() {
  function key(item) {
    const {c,model,metrics:m} = item;
    switch (sortKey) {
      case 'case': return c.id;
      case 'model': return model+' '+c.engine;
      case 'status': return statusText(item);
      case 'right': return m.code.right;
      default: return m[sortKey].percent;
    }
  }
  return [...filtered].sort((a,b) => {
    const x = key(a), y = key(b);
    if (x == null || y == null) return (x == null)-(y == null);
    return sortDirection*(typeof x === 'string' ? x.localeCompare(y,'en',{numeric:true}) : x-y);
  });
}
function renderCaseTable() {
  const columns = [['case','Case'],['model','Model / Engine'],['status','Status'],
    [codeSort,'Code Tokens'],['cost',currency+' Cost'],['session','Session Δ%']];
  const heads = columns.map(([key,label]) => {
    const current = key === sortKey;
    const range = key === codeSort || key === 'cost' ? '<span> · L → R</span>' : '';
    return `<th scope="col" aria-sort="${current ? sortDirection===1 ? 'ascending' : 'descending' : 'none'}">
      <button data-sort="${key}">${label}${range} ${current ? sortDirection===1 ? '↑' : '↓' : '↕'}</button></th>`;
  });
  html('#team-table thead','<tr>'+heads.join('')+'<th scope="col">Actions</th></tr>');
  function cell(m,format,detail) {
    return `<td>${valid(m.left) ? rangeText(m,format) : 'V3 '+format(m.right)}
      <br><b class="${reductionTone(m)}">${valid(m.left) ? difference(m,format) : 'V3 only'}</b>
      ${detail ? '<small>'+detail+'</small>' : ''}</td>`;
  }
  html('#team-table tbody',ordered.map(item => {
    const {c,title,tag,model,metrics:m} = item;
    let detail = m.shared ? 'Shared ×10' : m.estimate;
    if (m.llm) detail = valid(m.llm.delta) ? (scope === 'api' ? 'LLM API' : 'Blended · LLM '+percent(m.llm.percent)) :
      (m.timeout ? '5400s timeout' : 'LLM N/A')+' · GPU '+rangeText(m.gpu,money);
    return `<tr data-case="${esc(c.uid)}">
      <th scope="row">${esc(title)}<small>${esc(tag)} · ${esc(c.id)}</small></th>
      <td>${esc(model)}<small>${esc(c.engine)}</small></td><td>${statusChip(item)}</td>
      ${cell(m.code,num)}${cell(m.cost,money,detail)}
      <td class="${reductionTone(m.session)}">${percent(m.session.percent)}${m.shared ? '<small>Shared ×10</small>' : ''}
        ${!c.is_paired ? '<small>V3 '+tokens(m.session.right)+'</small>' : ''}</td>
      <td><button class="basic">Inspect</button>${link(c.github_url,'Code')}</td></tr>`;
  }).join(''));
  $('#table-count').textContent = ordered.length ? ordered.length+(ordered.length===1 ? ' case' : ' cases') : 'No matching cases';
}
function renderResults(resetSelection = false) {
  ordered = sortedCases();
  if (resetSelection || (!currentReel && !ordered.includes(selectedCase))) showCase(ordered[0]);
  renderCards();
  renderCaseTable();
  updateSelection();
}
function applyFilters(resetSelection = false) {
  const query = $('#team-search').value.trim().toLowerCase();
  const matches = item => (!pairedOnly || item.c.is_paired) && item.search.includes(query);
  const trackMatch = item => trackFilter === 'all' || item.track === trackFilter || item.c.member === trackFilter;
  const modelMatch = item => modelFilter === 'all' || item.family === modelFilter;
  filtered = teamCases.filter(item => matches(item) && trackMatch(item) && modelMatch(item));
  $$('#track-filter button').forEach(b => {
    const key = b.dataset.track;
    const on = key === trackFilter || (trackFilter === 'ys' && ['testset10','regen27'].includes(key));
    b.setAttribute('aria-pressed',on);
    $('span',b).textContent = teamCases.filter(x => matches(x) && modelMatch(x) && (key==='all' || x.track===key)).length;
  });
  mark('#model-filter button','model',modelFilter);
  $('#paired-only').setAttribute('aria-pressed',pairedOnly);
  $('#team-results').textContent = 'Showing '+filtered.length+' of '+teamCases.length+' cases';
  $('#reset-team').hidden = trackFilter === 'all' && modelFilter === 'all' && !query && !pairedOnly;
  expandedCards = false;
  renderResults(resetSelection || !!currentReel);
}
function resetFilters(track='all') {
  $('#team-search').value = '';
  modelFilter = 'all';
  trackFilter = track;
  pairedOnly = false;
  applyFilters(true);
}
function chooseTrack(track) {
  resetFilters(track);
  navigate('#team-explorer');
}
function initExplorer() {
  html('#track-filter',Object.entries(tracks).map(([key,label]) =>
    `<button data-track="${key}" data-testid="team-track-${key}">${label} <span></span></button>`).join(''));
  html('#model-filter',Object.entries(models).map(([key,label]) =>
    `<button data-model="${key}" data-testid="team-model-${key}">${label}</button>`).join(''));
  $$('#track-filter button').forEach(b => b.onclick = () => { trackFilter = b.dataset.track; applyFilters(); });
  $$('#model-filter button').forEach(b => b.onclick = () => { modelFilter = b.dataset.model; applyFilters(); });
  $('#paired-only').onclick = () => { pairedOnly = !pairedOnly; applyFilters(); };
  $('#team-search').oninput = () => applyFilters();
  $('#reset-team').onclick = () => resetFilters();
  $('#next-case').onclick = () => stepCase(1);
  $('#prev-case').onclick = () => stepCase(-1);
  $('#more-cards').onclick = () => { expandedCards = !expandedCards; renderCards(); updateSelection(); };
  const reels = team.members.weian.showcase_reels;
  html('#team-reels',reels.map(r => {
    const name = r.model.includes('astra') ? 'Astra' : 'Fable';
    return `<button class="basic" data-reel="${esc(r.id)}" data-testid="team-reel-${name.toLowerCase()}">${icon('play')}Play ${name} Top Showcase Reel (${Math.round(r.video_meta.duration_s)}s)</button>`;
  }).join(''));
  $$('#team-reels button').forEach((b,i) => b.onclick = () => {
    showCase(null,reels[i]);
    $('#team-stage').scrollIntoView();
  });
  $('#team-cards').onclick = $('#team-table tbody').onclick = e => {
    const el = e.target.closest('[data-case]');
    if (el && !e.target.closest('a')) inspectCase(el.dataset.case);
  };
  choices('#code-sort','sortCode',codeSort,value => {
    codeSort = sortKey = value;
    sortDirection = 1;
    renderResults();
  });
  $('#team-table thead').onclick = e => {
    const button = e.target.closest('button');
    if (!button) return;
    const key = button.dataset.sort;
    sortDirection = key === sortKey ? -sortDirection : 1;
    sortKey = key;
    renderResults();
    $(`[data-sort="${key}"]`).focus({preventScroll:true});
  };
  applyFilters();
}

function initTeam() {
  const {members,source,team_overview:summary} = team;
  featuredPair = team.featured_showcases[0];
  teamCases = [members.weian,members.st,members.ys.subsets.testset10,members.ys.subsets.regen27,members.gy,members.tianhe]
    .flatMap(g => g.cases).filter(c => c.member !== 'gy' || tasks.some(t => t.id === c.id)).map(normalizeCase);
  const count = teamCases.length, pairedCount = teamCases.filter(x => x.c.is_paired).length;
  $('#team-count').textContent = count+' Cases';
  $('#team-summary').textContent = `${summary.uploaded_members} UPLOADED TRACKS · ${count} EXPERIMENT CASES · ${pairedCount} PAIRED · ${summary.featured_paired_showcases} FEATURED 4K PAIR · ${summary.pending_members} PENDING`;
  html('#team-sources',link(source.repo_url,source.branch,'code')+link(source.skill_url,'V3 Skill · '+source.skill_commit)+link(source.team_drive_url,'Team Drive','files'));
  html('#pending',Object.values(members).filter(m => m.status === 'pending').map(m =>
    link(m.drive_folder_url,m.id+' · Pending Upload')).join(''));
  const cover = teamCases.find(x => x.task);
  setMedia($('#team-cover'),cover.poster);
  html('#cover-case',icon('play')+esc(cover.task.short_title)+' · gy');
  $('#cover-case').onclick = () => { resetFilters('gy'); inspectCase(cover.c.uid); };
  $('#team-tracks').onclick = e => {
    const track = e.target.closest('[data-track-card]');
    if (track) chooseTrack(track.dataset.trackCard);
    if (e.target.closest('#open-studio')) navigate('#overview');
  };
  renderTracks();
  initFeatured();
  initExplorer();
}

function updateNav() {
  hideTip();
  const nav = $$('#nav-'+workspace+' a'), offset = $('.top').offsetHeight + 70;
  const activeLink = nav.filter(a => $(a.hash).getBoundingClientRect().top < offset).at(-1) ?? nav[0];
  nav.forEach(a => a.classList.toggle('current',a === activeLink));
}
function activateWorkspace(next) {
  if (workspace === next) return;
  if (workspace === 'team') {
    ymPlayer.stop();
    stopStage();
  } else if (workspace === 'studio') {
    pause();
    $('#modal').close();
    expandWipe(false);
  }
  workspace = next;
  $$('[data-workspace]').forEach(tab => {
    const id = tab.dataset.workspace, on = id === next;
    tab.setAttribute('aria-selected',on);
    tab.tabIndex = on ? 0 : -1;
    $('#workspace-'+id).hidden = $('#nav-'+id).hidden = !on;
  });
  const studio = next === 'studio', status = $('#status');
  if (studio) renderCharts();
  html('#status','<strong>'+esc(studio ? status.dataset.studio : team.team_overview.uploaded_members+' TRACKS LIVE')+'</strong>');
  status.title = studio ? data.meta.resolution+' · '+data.meta.model : teamCases.length+' experiment cases';
  $('#footer-name').textContent = studio ? data.meta.title+' · '+data.meta.judge_model : 'Code2Video · V3 Team Portal';
  $('#back-top').hash = studio ? 'overview' : 'team-overview';
  updateNav();
}
const sections = new Set(['team-overview','team-featured','team-explorer','team-table-section',
  'overview','pricing','theater','cost','quality']);
function route(hash) {
  const taskIndex = tasks.findIndex((_,i) => filmHash(i) === hash);
  const id = taskIndex >= 0 ? 'theater' : sections.has(hash.slice(1)) ? hash.slice(1) : 'team-overview';
  activateWorkspace(id.startsWith('team-') ? 'team' : 'studio');
  if (taskIndex >= 0) openFilm(taskIndex);
  else document.getElementById(id).scrollIntoView({behavior:'instant'});
  updateNav();
}
function navigate(hash) {
  if (location.hash !== hash) history.pushState(null,'',hash);
  route(hash);
}
function initWorkspaces() {
  const tabs = $$('[data-workspace]');
  tabs.forEach(tab => {
    tab.onclick = () => navigate(tab.dataset.workspace === 'studio' ? '#overview' : '#team-overview');
    tab.onkeydown = e => {
      if (['ArrowLeft','ArrowRight','Home','End'].includes(e.key)) {
        e.preventDefault();
        const next = e.key === 'Home' ? tabs[0] : e.key === 'End' ? tabs[1] : tabs.find(b => b !== tab);
        next.focus();
        next.click();
      }
    };
  });
  window.addEventListener('scroll',updateNav,{passive:true});
  window.addEventListener('hashchange',() => route(location.hash));
  route(location.hash);
}
start().catch(err => {
  $('#error').textContent = 'Could not load benchmark data. Check network access and reload this page.';
  $('#error').hidden = false;
  console.error(err);
});
