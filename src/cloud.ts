// Cloud sync: progress is stored per signed-in user in Supabase (row-level security
// limits every row to its owner) and merged with the copy in this browser.
import {createClient, type Session} from '@supabase/supabase-js';
// @ts-ignore -- plain JS module shared with verify.mjs
import {mergeProgress} from '../dist/sync-merge.js';

const URL_ = 'https://iuzetksgrlbbvqafmtfg.supabase.co';
const KEY = 'sb_publishable_Sis_QH5lEf_h-oa0al2b4Q_ldBE8A62';
const metaKey = 'dataforge-sync-meta';
type Status = 'off' | 'syncing' | 'synced' | 'error' | 'offline';
type Options = {
  getState: () => unknown;
  applyState: (next: unknown) => void;
  validate: (value: unknown) => unknown;
  esc: (value: unknown) => string;
  icon: (name: string, size?: number) => string;
  toast: (text: string) => void;
  render: () => void;
};

export function createCloud({getState, applyState, validate, esc, icon, toast, render}: Options) {
  const supabase = createClient(URL_, KEY, {auth: {flowType: 'pkce', persistSession: true, autoRefreshToken: true, detectSessionInUrl: true}});
  let session: Session | null = null;
  let status: Status = 'off';
  let message = '';
  let lastSync = 0;
  let timer = 0;
  let chain: Promise<void> = Promise.resolve();
  let meta: {localAt: number} = {localAt: 0};
  try { meta = {localAt: 0, ...JSON.parse(localStorage.getItem(metaKey) || '{}')}; } catch { /* first run */ }
  const saveMeta = () => { try { localStorage.setItem(metaKey, JSON.stringify(meta)); } catch { /* storage full */ } };

  function setStatus(next: Status, text = '') {
    status = next; message = text;
    const el = document.querySelector<HTMLElement>('#sync-indicator');
    if (el) el.outerHTML = indicator();
    const line = document.querySelector<HTMLElement>('#sync-line');
    if (line) line.textContent = statusLine();
  }
  const ago = (t: number) => { const s = Math.round((Date.now() - t) / 1000); return s < 10 ? 'just now' : s < 60 ? `${s} s ago` : s < 3600 ? `${Math.round(s / 60)} min ago` : new Date(t).toLocaleString('en-GB', {hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short'}); };
  function statusLine() {
    if (!session) return 'Not signed in. Progress is saved in this browser only.';
    if (status === 'syncing') return 'Syncing…';
    if (status === 'error') return 'Sync failed: ' + message;
    if (status === 'offline') return 'Offline. Changes will sync when you are back online.';
    return lastSync ? `Synced ${ago(lastSync)}` : 'Signed in';
  }
  function indicator() {
    const label = !session ? 'Saved in this browser' : status === 'syncing' ? 'Syncing…' : status === 'error' ? 'Sync error' : status === 'offline' ? 'Offline' : 'Synced';
    return `<a id="sync-indicator" class="local-indicator sync-indicator" data-state="${session ? status : 'off'}" href="#settings" title="${esc(statusLine())}"><span></span> ${label}</a>`;
  }

  async function syncOnce() {
    if (!session) return;
    if (!navigator.onLine) { setStatus('offline'); return; }
    setStatus('syncing');
    const {data: row, error} = await supabase.from('progress').select('data, updated_at').eq('user_id', session.user.id).maybeSingle();
    if (error) throw error;
    const local = getState();
    const localJson = JSON.stringify(local);
    let next: unknown = local;
    if (row) {
      const remoteAt = Date.parse(row.updated_at);
      const merged = meta.localAt >= remoteAt ? mergeProgress(local, row.data) : mergeProgress(row.data, local);
      try { next = validate(JSON.parse(JSON.stringify(merged))); }
      catch { next = meta.localAt >= remoteAt ? local : validate(row.data); }
      if (JSON.stringify(next) !== localJson) applyState(next);
    }
    if (!row || JSON.stringify(next) !== JSON.stringify(row.data)) {
      const {error: upError} = await supabase.from('progress').upsert({user_id: session.user.id, data: next, updated_at: new Date().toISOString()});
      if (upError) throw upError;
    }
    lastSync = Date.now();
    setStatus('synced');
  }
  function sync() {
    chain = chain.then(syncOnce).catch((error: {message?: string}) => { setStatus('error', error?.message ?? String(error)); });
    return chain;
  }
  function queue() {
    meta.localAt = Date.now(); saveMeta();
    if (!session) return;
    clearTimeout(timer);
    timer = window.setTimeout(sync, 2500);
  }

  supabase.auth.onAuthStateChange((event, next) => {
    const was = session?.user.id;
    session = next;
    if (next && next.user.id !== was) { setTimeout(() => { sync().then(() => { if (location.hash === '#settings') render(); }); }, 0); }
    if (!next && was) { setStatus('off'); render(); }
    if (event === 'SIGNED_IN' && new URLSearchParams(location.search).has('code')) history.replaceState(null, '', location.pathname + location.hash);
  });
  supabase.auth.getSession().then(({data}) => { session = data.session; if (session) sync(); else setStatus('off'); });
  window.addEventListener('online', () => sync());
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') sync(); });
  window.setInterval(() => { if (document.visibilityState === 'visible') sync(); }, 90_000);

  function friendly(text: string) {
    if (/invalid login/i.test(text)) return 'Email or password is wrong. If you created the account with a sign-in link, use the link again or set a password by creating the account.';
    if (/email not confirmed/i.test(text)) return 'Confirm your email first: open the link we sent, then sign in here.';
    if (/already registered/i.test(text)) return 'This email already has an account. Sign in instead.';
    if (/rate limit/i.test(text)) return 'Too many emails were sent. Wait a few minutes and try again.';
    return text;
  }

  function panel() {
    const redirect = location.origin + location.pathname;
    if (session) return `<section class="panel sync-panel" id="sync"><div class="sync-head"><span class="sync-badge on">${icon('check', 16)}</span><div><h2>Sync across devices</h2><p>Signed in as <strong>${esc(session.user.email)}</strong></p></div></div>
      <p id="sync-line" class="sync-line">${esc(statusLine())}</p>
      <p class="muted">Progress from this browser and your other devices is merged: passes, best scores and finished lessons are kept from every device; code drafts and notes come from the device that changed most recently.</p>
      <div class="actions"><button class="btn primary" id="sync-now">${icon('review', 16)} Sync now</button><button class="btn secondary" id="sync-out">Sign out</button></div></section>`;
    return `<section class="panel sync-panel" id="sync"><div class="sync-head"><span class="sync-badge">${icon('network', 16)}</span><div><h2>Sync across devices</h2><p>Sign in on your laptop and phone with the same email to keep one progress record.</p></div></div>
      <form id="sync-form" class="sync-form" data-redirect="${esc(redirect)}">
        <label><span>Email</span><input type="email" id="sync-email" autocomplete="email" required></label>
        <label><span>Password</span><input type="password" id="sync-pass" autocomplete="current-password" minlength="8" placeholder="At least 8 characters"></label>
        <div class="actions"><button class="btn primary" type="submit" data-mode="in">Sign in</button><button class="btn secondary" type="submit" data-mode="up">Create account</button><button class="btn plain" type="submit" data-mode="link">Email me a sign-in link</button></div>
        <p id="sync-msg" class="sync-msg" role="status"></p>
      </form>
      <p class="muted">Your progress in this browser is uploaded and merged after you sign in. Only you can read your record.</p></section>`;
  }

  function bind() {
    const form = document.querySelector<HTMLFormElement>('#sync-form');
    form?.addEventListener('submit', async event => {
      event.preventDefault();
      const mode = ((event as SubmitEvent).submitter as HTMLButtonElement | null)?.dataset.mode ?? 'in';
      const email = (form.querySelector('#sync-email') as HTMLInputElement).value.trim();
      const password = (form.querySelector('#sync-pass') as HTMLInputElement).value;
      const msg = form.querySelector<HTMLElement>('#sync-msg')!;
      const redirect = form.dataset.redirect;
      if (mode !== 'link' && password.length < 8) { msg.textContent = 'Use a password of at least 8 characters, or choose the sign-in link.'; return; }
      msg.textContent = 'Working…';
      const result = mode === 'in' ? await supabase.auth.signInWithPassword({email, password})
        : mode === 'up' ? await supabase.auth.signUp({email, password, options: {emailRedirectTo: redirect}})
        : await supabase.auth.signInWithOtp({email, options: {emailRedirectTo: redirect}});
      if (result.error) { msg.textContent = friendly(result.error.message); return; }
      if (mode === 'link') msg.textContent = `Check ${email} and open the sign-in link on this device.`;
      else if (mode === 'up' && !result.data.session) msg.textContent = `Account created. Open the confirmation link sent to ${email}, then sign in here with your password.`;
      else { toast('Signed in. Syncing your progress.'); render(); }
    });
    document.querySelector('#sync-now')?.addEventListener('click', () => { sync().then(() => toast(status === 'synced' ? 'Progress synced.' : 'Sync did not finish. See the status line.')); });
    document.querySelector('#sync-out')?.addEventListener('click', async () => { await supabase.auth.signOut(); toast('Signed out. Progress stays in this browser.'); });
  }

  return {indicator, panel, bind, queue, sync};
}
