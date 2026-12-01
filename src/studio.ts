// Study activity, daily target, keyboard shortcuts and small reading aids.
// Activity is read from timestamps the app already stores, so backups carry it.

type Stamp = number;
interface StudioState {
  labs: Record<string, {at?: Stamp}>;
  exams: Record<string, {attempts?: {at: Stamp}[]}>;
  review: {at: Stamp}[];
  sessions: {date: string; seconds: number}[];
  interviews: Record<string, unknown>;
  forge?: Record<string, unknown>;
  activity?: Record<string, number>;
  arena?: unknown;
}

const DAY = 86_400_000;
const goalKey = 'dataforge-goal';
const dayKey = (time: number) => new Date(time).toLocaleDateString('en-CA');
const isStamp = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value) && value > 1_500_000_000_000 && value < 4_102_444_800_000;

function collectStamps(value: unknown, add: (time: number) => void, depth = 0) {
  if (depth > 6 || !value || typeof value !== 'object') return;
  if (Array.isArray(value)) { for (const item of value) collectStamps(item, add, depth + 1); return; }
  for (const [key, item] of Object.entries(value as Record<string, unknown>)) {
    if ((key === 'at' || key.endsWith('At')) && isStamp(item)) add(item);
    else if (key !== 'due') collectStamps(item, add, depth + 1);
  }
}

export function activityByDay(state: StudioState) {
  const days = new Map<string, number>();
  const bump = (key: string, amount = 1) => days.set(key, (days.get(key) ?? 0) + amount);
  const add = (time: number) => bump(dayKey(time));
  for (const lab of Object.values(state.labs ?? {})) if (isStamp(lab?.at)) add(lab.at!);
  for (const exam of Object.values(state.exams ?? {})) for (const attempt of exam?.attempts ?? []) if (isStamp(attempt.at)) add(attempt.at);
  for (const item of state.review ?? []) if (isStamp(item.at)) add(item.at);
  for (const session of state.sessions ?? []) if (session.seconds >= 60) bump(session.date);
  collectStamps(state.interviews, add);
  const walk = (value: unknown, depth = 0) => {
    if (depth > 5 || !value || typeof value !== 'object') return;
    for (const item of Object.values(value as Record<string, unknown>)) { if (isStamp(item)) add(item); else walk(item, depth + 1); }
  };
  walk(state.arena);
  for (const [key, count] of Object.entries(state.activity ?? {})) bump(key, count);
  return days;
}

export function logActivity(state: StudioState, amount = 1) {
  const key = dayKey(Date.now());
  state.activity ??= {};
  state.activity[key] = Math.min(10_000, (state.activity[key] ?? 0) + amount);
  const keys = Object.keys(state.activity).sort();
  for (const old of keys.slice(0, Math.max(0, keys.length - 800))) delete state.activity[old];
}

export function streak(days: Map<string, number>, now = Date.now()) {
  let cursor = now;
  if (!days.get(dayKey(cursor))) cursor -= DAY;
  let count = 0;
  while (days.get(dayKey(cursor))) { count++; cursor -= DAY; }
  return count;
}

export function getGoal() {
  try { const value = Number(localStorage.getItem(goalKey)); return Number.isInteger(value) && value >= 1 && value <= 12 ? value : 3; } catch { return 3; }
}
function setGoal(value: number) { try { localStorage.setItem(goalKey, String(value)); } catch { /* The view still updates. */ } }

const monthName = (date: Date) => date.toLocaleDateString('en-GB', {month: 'short'});
const longDate = (date: Date) => date.toLocaleDateString('en-GB', {weekday: 'short', day: 'numeric', month: 'short'});
const plural = (count: number, word: string) => count + ' ' + word + (count === 1 ? '' : 's');

export function forgeLog(state: StudioState, esc: (value: unknown) => string, weeks = 26) {
  const days = activityByDay(state);
  const today = new Date(); today.setHours(12, 0, 0, 0);
  const weekday = (today.getDay() + 6) % 7; // Monday first
  const start = new Date(today.getTime() - (weeks * 7 - 1 - (6 - weekday)) * DAY);
  const cells: string[] = [];
  const dayNames = ['Mon', '', 'Wed', '', 'Fri', '', ''];
  dayNames.forEach((name, day) => cells.push(`<span class="log-day" style="grid-area:${day + 2}/1">${name}</span>`));
  let total = 0, activeDays = 0, best = 0;
  for (let week = 0; week < weeks; week++) {
    const first = new Date(start.getTime() + week * 7 * DAY);
    const previous = new Date(first.getTime() - 7 * DAY);
    if (week === 0 || first.getMonth() !== previous.getMonth()) cells.push(`<span class="log-month" style="grid-area:1/${week + 2}/2/span 4">${monthName(first)}</span>`);
    for (let day = 0; day < 7; day++) {
      const date = new Date(first.getTime() + day * DAY);
      const area = `grid-area:${day + 2}/${week + 2}`;
      if (date > today) { cells.push(`<i class="log-cell future" style="${area}" aria-hidden="true"></i>`); continue; }
      const count = days.get(dayKey(date.getTime())) ?? 0;
      total += count; if (count) activeDays++; best = Math.max(best, count);
      const level = count === 0 ? 0 : count < 2 ? 1 : count < 4 ? 2 : count < 7 ? 3 : 4;
      const label = `${plural(count, 'study action')} on ${longDate(date)}`;
      cells.push(`<button type="button" class="log-cell" style="${area}" data-level="${level}" data-log="${esc(label)}" aria-label="${esc(label)}"${dayKey(date.getTime()) === dayKey(today.getTime()) ? ' data-today' : ''}></button>`);
    }
  }
  const run = streak(days);
  const weekTotal = [...Array(7)].reduce((sum, _, i) => sum + (days.get(dayKey(Date.now() - i * DAY)) ?? 0), 0);
  return `<section class="panel forge-log" aria-labelledby="forge-log-title">
    <header class="forge-log-head"><div><h2 id="forge-log-title">Forge log</h2><p>Lessons finished, labs passed, exams taken and reviews completed over the last six months</p></div>
      <dl class="forge-log-stats"><div><dt>Current streak</dt><dd>${plural(run, 'day')}</dd></div><div><dt>Last 7 days</dt><dd>${weekTotal}</dd></div><div><dt>Active days</dt><dd>${activeDays}</dd></div></dl></header>
    <div class="forge-log-grid" style="--weeks:${weeks}" role="group" aria-label="Study activity by day">${cells.join('')}</div>
    <div class="forge-log-foot"><p id="forge-log-caption" aria-live="polite">${total ? `${plural(total, 'study action')} in six months. Busiest day: ${best}` : 'Finish a lesson, pass a lab or complete a review to mark your first day'}</p>
      <span class="forge-log-legend" aria-hidden="true">Less <i data-level="0"></i><i data-level="1"></i><i data-level="2"></i><i data-level="3"></i><i data-level="4"></i> More</span></div>
  </section>`;
}

export function dailyTarget(state: StudioState) {
  const days = activityByDay(state);
  const goal = getGoal();
  const done = days.get(dayKey(Date.now())) ?? 0;
  const ratio = Math.min(1, done / goal);
  return `<section class="panel daily-target" aria-labelledby="daily-target-title">
    <div class="daily-target-ring" style="--done:${ratio * 100}%" role="img" aria-label="${done} of ${goal} study actions today"><div><strong>${done}</strong><span>of ${goal}</span></div></div>
    <div class="daily-target-text"><h2 id="daily-target-title">Today</h2><p>${done >= goal ? 'Daily target met. A short retrieval review keeps it fresh' : `${plural(goal - done, 'action')} left for today’s target`}</p>
      <div class="goal-stepper" role="group" aria-label="Daily target"><button type="button" data-goal="-1" aria-label="Lower daily target"${goal <= 1 ? ' disabled' : ''}>−</button><span>Target ${goal}</span><button type="button" data-goal="1" aria-label="Raise daily target"${goal >= 12 ? ' disabled' : ''}>+</button></div></div>
  </section>`;
}

export function bindForgeLog(render: () => void) {
  const caption = document.querySelector<HTMLElement>('#forge-log-caption');
  const initial = caption?.textContent ?? '';
  for (const cell of document.querySelectorAll<HTMLElement>('.forge-log-grid [data-log]')) {
    const show = () => { if (caption) caption.textContent = cell.dataset.log ?? ''; };
    cell.addEventListener('mouseenter', show); cell.addEventListener('focus', show);
    cell.addEventListener('mouseleave', () => { if (caption) caption.textContent = initial; });
  }
  for (const button of document.querySelectorAll<HTMLButtonElement>('[data-goal]')) {
    button.onclick = () => { setGoal(Math.max(1, Math.min(12, getGoal() + Number(button.dataset.goal)))); render(); document.querySelector<HTMLElement>(`[data-goal="${button.dataset.goal}"]`)?.focus(); };
  }
}

// Two-segment marker for the two exams every topic needs.
export function pips(knowledge: boolean, technical: boolean) {
  const label = knowledge && technical ? 'Both exams passed' : knowledge ? 'Knowledge exam passed, technical exam open'
    : technical ? 'Technical exam passed, knowledge exam open' : 'Both exams open';
  return `<span class="pips" role="img" aria-label="${label}" title="${label}"><i${knowledge ? ' class="on"' : ''}></i><i${technical ? ' class="on"' : ''}></i></span>`;
}

const shortcuts: [string[], string][] = [
  [['Ctrl', 'K'], 'Search topics and pages'],
  [['?'], 'Show keyboard shortcuts'],
  [['G', 'O'], 'Overview'],
  [['G', 'S'], 'Skill map'],
  [['G', 'C'], 'Coding curriculum'],
  [['G', 'P'], 'Practice library'],
  [['G', 'L'], 'Reference library'],
  [['G', 'R'], 'Retrieval review'],
  [['G', 'M'], 'My progress'],
  [['T'], 'Start or pause the focus timer'],
  [['Ctrl', 'Enter'], 'Check your code in a lab'],
  [['Esc'], 'Leave the code editor'],
];
const jumps: Record<string, string> = {o: '#home', s: '#skills', c: '#roadmap', p: '#practice', l: '#library', r: '#review', m: '#progress', b: '#saved'};

export function installShortcuts(icon: (name: string, size?: number) => string) {
  const isMac = /Mac|iPad|iPhone/.test(navigator.userAgent);
  const dialog = document.createElement('dialog');
  dialog.className = 'shortcut-dialog';
  dialog.setAttribute('aria-labelledby', 'shortcut-title');
  dialog.innerHTML = `<div class="shortcut-shell"><header><h2 id="shortcut-title">Keyboard shortcuts</h2><button type="button" class="command-close" aria-label="Close">${icon('close', 18)}</button></header>
    <dl>${shortcuts.map(([keys, label]) => `<div><dt>${label}</dt><dd>${keys.map(key => `<kbd>${key === 'Ctrl' && isMac ? '⌘' : key}</kbd>`).join(keys[0] === 'G' ? ' then ' : ' ')}</dd></div>`).join('')}</dl></div>`;
  document.body.append(dialog);
  dialog.querySelector<HTMLButtonElement>('.command-close')!.onclick = () => dialog.close();
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  document.addEventListener('click', event => { if (event.target instanceof Element && event.target.closest('[data-shortcuts]')) dialog.showModal(); });
  let pending = 0;
  const typing = (target: EventTarget | null) => target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName) || !!target.closest('.cm-editor'));
  window.addEventListener('keydown', event => {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || typing(event.target) || document.querySelector('dialog[open]:not(.shortcut-dialog)')) return;
    const key = event.key.toLowerCase();
    if (event.key === '?') { event.preventDefault(); if (dialog.open) dialog.close(); else dialog.showModal(); return; }
    if (dialog.open) return;
    if (pending && Date.now() - pending < 1200 && jumps[key]) { event.preventDefault(); pending = 0; location.hash = jumps[key]; return; }
    pending = key === 'g' ? Date.now() : 0;
    if (key === 't') { document.querySelector<HTMLButtonElement>('#timer-toggle')?.click(); }
  });
}

// Copy buttons on code samples and a reading bar for long lessons.
export function enhanceReading(icon: (name: string, size?: number) => string, toast: (text: string) => void) {
  for (const block of document.querySelectorAll<HTMLPreElement>('#main pre:not(.output):not([data-copy])')) {
    if (block.closest('.cm-editor,.editor-shell') || (block.textContent ?? '').trim().length < 12) continue;
    block.dataset.copy = '';
    const button = document.createElement('button');
    button.type = 'button'; button.className = 'copy-code'; button.innerHTML = icon('copy', 15) + '<span>Copy</span>';
    button.setAttribute('aria-label', 'Copy code');
    button.onclick = async () => {
      const text = [...block.childNodes].filter(node => node !== button).map(node => node.textContent).join('').trim();
      try { await navigator.clipboard.writeText(text); button.innerHTML = icon('check', 15) + '<span>Copied</span>'; setTimeout(() => { button.innerHTML = icon('copy', 15) + '<span>Copy</span>'; }, 1600); }
      catch { toast('Copy is blocked in this browser. Select the code and copy it manually.'); }
    };
    block.append(button);
  }
  const bar = document.querySelector<HTMLElement>('#reading-progress');
  const article = document.querySelector<HTMLElement>('.lesson-main,.forge-lesson,.reference-sheet');
  if (!bar) return;
  if (!article) { bar.hidden = true; return; }
  bar.hidden = false;
  const update = () => {
    const box = article.getBoundingClientRect();
    const span = Math.max(1, box.height - window.innerHeight * .6);
    bar.style.setProperty('--read', String(Math.min(1, Math.max(0, -box.top / span))));
  };
  update();
  window.onscroll = update;
}
