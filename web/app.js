import { MLCEngine } from '@mlc-ai/web-llm';

/* ================= Models ================= */
const MODELS = [
  { key: 'neo-star-1',     name: 'Neo Star 1',     desc: 'General purpose · Light',        modelId: 'Llama-3.2-1B-Instruct-q4f32_1-MLC',         systemPrompt: 'You are Neo Star 1, a helpful assistant.' },
  { key: 'neo-bluesky-1',  name: 'Neo Bluesky 1',  desc: 'General purpose · Medium',       modelId: 'Llama-3.2-3B-Instruct-q4f16_1-MLC' },
  { key: 'neo-crecesent-1',name: 'Neo Crecesent 1',desc: 'High thinking · Deep reasoning', modelId: 'DeepSeek-R1-Distill-Qwen-7B-q4f16_1-MLC',   systemPrompt: 'You are Neo Crecesent 1. Think step by step before answering. Reason carefully.' },
  { key: 'neo-dev-1',      name: 'Neo Dev 1',      desc: 'Code specialist · Optimized',    modelId: 'Qwen2.5-Coder-7B-Instruct-q4f16_1-MLC',       systemPrompt: 'You are Neo Dev 1, a code specialist. Write clean, efficient code with brief explanations.' },
  { key: 'neo-prime-1',    name: 'Neo Prime 1',    desc: 'Flagship · Best overall',        modelId: 'Llama-3.1-8B-Instruct-q4f16_1-MLC' },
  { key: 'neo-mini-1',     name: 'Neo Mini 1',     desc: 'Ultra fast · Edge ready',        modelId: 'TinyLlama-1.1B-Chat-v1.0-q4f32_1-MLC' },
];
const modelByKey = (k) => MODELS.find(m => m.key === k) || MODELS[0];

const ICONS = {
  zap: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>',
  code: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>',
  sparkles: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 3l1.9 5.7L20 10l-6.1 1.3L12 17l-1.9-5.7L4 10l6.1-1.3L12 3z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15z"/></svg>',
  pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>',
  copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
  refresh: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>',
  trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>',
  edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>',
};

const SUGGESTIONS = [
  { icon: 'zap',      title: 'Explain',   prompt: "Explain recursion like I'm five" },
  { icon: 'code',     title: 'Code',      prompt: 'Write a debounce function in JavaScript with a short explanation' },
  { icon: 'sparkles', title: 'Brainstorm',prompt: 'Brainstorm 5 name ideas for a tiny neighborhood bakery' },
  { icon: 'pin',      title: 'Plan',      prompt: 'Make a simple 3-day itinerary for Kyoto in autumn' },
];

/* ================= Elements ================= */
const $ = (id) => document.getElementById(id);
const els = {
  sidebar: $('sidebar'), backdrop: $('sidebar-backdrop'), chatList: $('chat-list'), chatSearch: $('chat-search'),
  userRow: $('user-row'), userAvatar: $('user-avatar'), userName: $('user-name'), userEmail: $('user-email'),
  modelBtn: $('model-btn'), modelDropdown: $('model-dropdown'), currentModel: $('current-model'),
  hero: $('hero'), suggestions: $('suggestions'), messages: $('messages'), chatScroll: $('chat-scroll'),
  input: $('message-input'), sendBtn: $('send-btn'), stopBtn: $('stop-btn'), composerModel: $('composer-model'),
  statusInd: $('status-indicator'), statusText: $('status-text'),
  authOverlay: $('auth-overlay'), authForm: $('auth-form'), authName: $('auth-name'),
  authEmail: $('auth-email'), authPassword: $('auth-password'), authError: $('auth-error'),
  authSubmit: $('auth-submit'), tabLogin: $('tab-login'), tabSignup: $('tab-signup'),
  nameField: $('name-field'), authTitle: $('auth-title'), authSub: $('auth-sub'),
  settingsModal: $('settings-modal'),
};

/* ================= Storage keys ================= */
const USERS_KEY = 'neo_users_v1';
const SESSION_KEY = 'neo_session_v1';
const THEME_KEY = 'neo_theme_v1';
const chatsKey = (email) => `neo_chats_${email}`;
const activeKey = (email) => `neo_active_${email}`;
const lastModelKey = (email) => `neo_lastmodel_${email}`;

/* ================= State ================= */
let currentUser = null;          // { name, email }
let chats = [];                  // [{ id, title, modelKey, messages:[{role,content,model?}], updatedAt }]
let activeChatId = null;
let authMode = 'login';          // 'login' | 'signup'

let engine = null;
let loadedModelId = null;
let isGenerating = false;
let stopRequested = false;

/* ================= Helpers ================= */
const escapeHtml = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
function setStatus(kind, text) { els.statusInd.className = 'status-indicator ' + kind; els.statusText.textContent = text; }
function scrollToBottom() { els.chatScroll.scrollTop = els.chatScroll.scrollHeight; }
function getSetting(id, fallback) { const el = $(id); return el ? el.value : fallback; }
function autoResize(el) { el.style.height = 'auto'; el.style.height = Math.min(el.scrollHeight, 200) + 'px'; }
function titleFrom(text) { const t = String(text).trim().replace(/\s+/g, ' '); return t.length > 42 ? t.slice(0, 42) + '…' : t; }
function initialsOf(user) {
  const base = (user.name || user.email || '?').trim();
  const parts = base.split(/[\s@.]+/).filter(Boolean);
  return ((parts[0]?.[0] || '') + (parts[1]?.[0] || '')).toUpperCase() || '?';
}

async function sha256Hex(str) {
  if (window.crypto?.subtle) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
    return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
  }
  // fallback (non-secure contexts): djb2 — demo only
  let h = 5381;
  for (let i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) >>> 0;
  return 'fb' + h.toString(16);
}
const randomHex = (n) => [...crypto.getRandomValues(new Uint8Array(n))].map(b => b.toString(16).padStart(2, '0')).join('');

/* ================= Auth ================= */
const getUsers = () => { try { return JSON.parse(localStorage.getItem(USERS_KEY)) || {}; } catch { return {}; } };
const saveUsers = (u) => localStorage.setItem(USERS_KEY, JSON.stringify(u));

function setAuthMode(mode) {
  authMode = mode;
  const signup = mode === 'signup';
  els.tabLogin.classList.toggle('active', !signup);
  els.tabSignup.classList.toggle('active', signup);
  els.nameField.hidden = !signup;
  els.authPassword.setAttribute('autocomplete', signup ? 'new-password' : 'current-password');
  els.authTitle.textContent = signup ? 'Create your account' : 'Welcome to Neo';
  els.authSub.textContent = signup ? 'Free forever · runs in your browser' : 'Sign in to continue to Neo AI';
  els.authSubmit.textContent = signup ? 'Create account' : 'Sign in';
  showAuthError('');
}

function showAuthError(msg) {
  els.authError.hidden = !msg;
  els.authError.textContent = msg;
}

async function handleAuthSubmit(e) {
  e.preventDefault();
  showAuthError('');
  const email = els.authEmail.value.trim().toLowerCase();
  const password = els.authPassword.value;
  const name = (els.authName.value || '').trim();

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return showAuthError('Please enter a valid email address.');
  if (password.length < 6) return showAuthError('Password must be at least 6 characters.');

  const users = getUsers();

  if (authMode === 'signup') {
    if (!name) return showAuthError('Please enter your name.');
    if (users[email]) return showAuthError('An account with this email already exists — try signing in.');
    const salt = randomHex(8);
    users[email] = { name, salt, hash: await sha256Hex(salt + password), createdAt: Date.now() };
    saveUsers(users);
    startSession(email);
  } else {
    const u = users[email];
    if (!u) return showAuthError("No account found for this email. Try “Create account”.");
    if (u.hash !== await sha256Hex(u.salt + password)) return showAuthError('Incorrect password. Try again.');
    startSession(email);
  }
}

function startSession(email) {
  const u = getUsers()[email];
  currentUser = { name: u.name, email };
  localStorage.setItem(SESSION_KEY, JSON.stringify({ email, token: randomHex(12), ts: Date.now() }));
  els.authOverlay.hidden = true;
  unlockApp();
}

function restoreSession() {
  try {
    const s = JSON.parse(localStorage.getItem(SESSION_KEY));
    if (s?.email && getUsers()[s.email]) {
      currentUser = { name: getUsers()[s.email].name, email: s.email };
      return true;
    }
  } catch { /* ignore */ }
  return false;
}

function logout() {
  stopGeneration();
  localStorage.removeItem(SESSION_KEY);
  currentUser = null;
  chats = []; activeChatId = null;
  els.authOverlay.hidden = false;
  els.userRow.hidden = true;
  els.authPassword.value = '';
  setStatus('', 'Signed out');
  renderChatList();
  renderMessages();
  setTimeout(() => els.authEmail.focus(), 50);
}

/* ================= Chats store ================= */
function persistChats() {
  if (!currentUser) return;
  localStorage.setItem(chatsKey(currentUser.email), JSON.stringify(chats));
  if (activeChatId) localStorage.setItem(activeKey(currentUser.email), activeChatId);
}

function loadChats() {
  try { chats = JSON.parse(localStorage.getItem(chatsKey(currentUser.email))) || []; } catch { chats = []; }
  chats.sort((a, b) => b.updatedAt - a.updatedAt);
  const savedActive = localStorage.getItem(activeKey(currentUser.email));
  activeChatId = chats.find(c => c.id === savedActive)?.id || chats[0]?.id || null;
  if (!activeChatId) createChat(getActiveChatlessModel(), { silent: true });
}

function getActiveChatlessModel() {
  return localStorage.getItem(lastModelKey(currentUser.email)) || 'neo-star-1';
}

function getActiveChat() { return chats.find(c => c.id === activeChatId) || null; }

function createChat(modelKey, { silent = false } = {}) {
  const chat = { id: uid(), title: 'New conversation', modelKey: modelKey || getActiveChatlessModel(), messages: [], updatedAt: Date.now() };
  chats.unshift(chat);
  activeChatId = chat.id;
  persistChats();
  if (!silent) { renderChatList(); renderMessages(); syncModelUI(); }
  return chat;
}

function switchChat(id) {
  if (isGenerating) return;
  const chat = chats.find(c => c.id === id);
  if (!chat) return;
  activeChatId = id;
  persistChats();
  renderChatList();
  renderMessages();
  syncModelUI();
  closeSidebarMobile();
  els.input.focus();
}

function deleteChat(id) {
  const chat = chats.find(c => c.id === id);
  if (!chat) return;
  if (!confirm(`Delete "${chat.title}"? This can't be undone.`)) return;
  chats = chats.filter(c => c.id !== id);
  if (activeChatId === id) {
    activeChatId = chats[0]?.id || null;
    if (!activeChatId) createChat(undefined, { silent: true });
  }
  persistChats();
  renderChatList();
  renderMessages();
  syncModelUI();
}

/* ================= Rendering ================= */
function renderChatList() {
  const q = (els.chatSearch.value || '').trim().toLowerCase();
  const filtered = chats.filter(c => !q || c.title.toLowerCase().includes(q));
  if (!currentUser) { els.chatList.innerHTML = ''; return; }
  if (filtered.length === 0) {
    els.chatList.innerHTML = `<div class="chat-list-empty">${q ? 'No chats match your search.' : 'No conversations yet.<br>Start a new chat to begin.'}</div>`;
    return;
  }
  els.chatList.innerHTML = filtered.map(c => `
    <div class="chat-item ${c.id === activeChatId ? 'active' : ''}" data-id="${c.id}">
      <button class="chat-item-main" data-act="open" aria-label="Open chat">
        <span class="chat-item-title">${escapeHtml(c.title)}</span>
      </button>
      <div class="chat-item-actions">
        <button class="icon-btn" data-act="rename" aria-label="Rename chat" title="Rename">${ICONS.edit}</button>
        <button class="icon-btn" data-act="delete" aria-label="Delete chat" title="Delete">${ICONS.trash}</button>
      </div>
    </div>`).join('');
}

function renderMessages() {
  const chat = getActiveChat();
  const msgs = chat?.messages || [];
  const empty = msgs.length === 0;
  els.hero.hidden = !empty;
  els.messages.hidden = empty;
  els.messages.setAttribute('aria-hidden', String(empty));
  els.messages.innerHTML = '';
  msgs.forEach((m, i) => {
    const isLastAssistant = i === msgs.length - 1 && m.role === 'assistant';
    appendMessageEl(m.role, m.content, m.model, isLastAssistant);
  });
  // enhance code blocks in already-rendered markdown
  els.messages.querySelectorAll('.md').forEach(enhanceCodeBlocks);
  scrollToBottom();
}

function appendMessageEl(role, content, modelName = '', isLastAssistant = false) {
  const wrap = document.createElement('div');
  wrap.className = `msg ${role}`;
  if (role === 'user') {
    wrap.innerHTML = `<div class="bubble-user">${escapeHtml(content)}</div>`;
  } else {
    wrap.innerHTML = `
      ${modelName ? `<span class="model-tag">${escapeHtml(modelName)}</span>` : ''}
      <div class="msg-body md">${renderMarkdown(content)}</div>
      <div class="msg-actions">
        <button class="msg-action-btn" data-act="copy">${ICONS.copy}<span>Copy</span></button>
        ${isLastAssistant ? `<button class="msg-action-btn" data-act="regen">${ICONS.refresh}<span>Regenerate</span></button>` : ''}
      </div>`;
    wrap.dataset.raw = content;
  }
  els.messages.appendChild(wrap);
  return wrap;
}

function renderMarkdown(src) {
  if (!src) return '';
  if (window.marked) {
    const html = window.marked.parse(src, { breaks: true, gfm: true });
    return window.DOMPurify ? DOMPurify.sanitize(html) : html;
  }
  return escapeHtml(src).replace(/\n/g, '<br>');
}

function enhanceCodeBlocks(container) {
  if (!container || container.dataset.enhanced === '1') return;
  container.querySelectorAll('pre').forEach(pre => {
    const code = pre.querySelector('code');
    if (!code) return;
    if (window.hljs) { try { window.hljs.highlightElement(code); } catch { /* noop */ } }
    const lang = (code.className.match(/language-([\w-]+)/) || [])[1] || 'code';
    const block = document.createElement('div');
    block.className = 'codeblock';
    const head = document.createElement('div');
    head.className = 'code-head';
    head.innerHTML = `<span class="code-lang">${escapeHtml(lang)}</span>
      <button class="copy-code-btn" type="button">${ICONS.copy}<span>Copy</span></button>`;
    pre.parentNode.insertBefore(block, pre);
    block.appendChild(head);
    block.appendChild(pre);
  });
  container.dataset.enhanced = '1';
}

/* ================= Model UI ================= */
function buildModelDropdown() {
  const items = MODELS.map(m => `
    <li><button class="model-item" data-model="${m.key}" role="option">
      <span class="model-label">${m.name}</span>
      <span class="model-desc">${m.desc}</span>
    </button></li>`).join('');
  const sage = `
    <li><a class="model-item sage" href="https://sage-ai.surge.sh" target="_blank" rel="noopener" role="option">
      <span class="model-label">${ICONS.sparkles.replace('<svg', '<svg width="15" height="15"')} SageAI <span class="wip-badge">Coming soon</span></span>
      <span class="model-desc">Next-gen reasoning · in training — peek at the progress</span>
    </a></li>`;
  els.modelDropdown.innerHTML = items + sage;
  els.modelDropdown.querySelectorAll('[data-model]').forEach(btn => {
    btn.addEventListener('click', () => selectModel(btn.dataset.model, { load: true }));
  });
}

function syncModelUI() {
  const chat = getActiveChat();
  const m = modelByKey(chat?.modelKey);
  els.currentModel.textContent = m.name;
  els.composerModel.textContent = m.name;
  els.modelDropdown.querySelectorAll('[data-model]').forEach(b => {
    b.classList.toggle('selected', b.dataset.model === m.key);
  });
  if (currentUser) localStorage.setItem(lastModelKey(currentUser.email), m.key);
  setStatus(loadedModelId === m.modelId ? 'ready' : '', loadedModelId === m.modelId ? `${m.name} ready` : `${m.name} selected`);
}

async function selectModel(key, { load = false } = {}) {
  const chat = getActiveChat();
  if (!chat) return;
  chat.modelKey = key;
  persistChats();
  els.modelDropdown.hidden = true;
  els.modelBtn.setAttribute('aria-expanded', 'false');
  syncModelUI();
  if (load) await ensureEngine(modelByKey(key));
}

/* ================= Engine ================= */
async function ensureEngine(modelDef) {
  if (!engine) engine = new MLCEngine();
  if (loadedModelId === modelDef.modelId) { setStatus('ready', `${modelDef.name} ready`); return; }
  setStatus('loading', `Loading ${modelDef.name}… (first load downloads weights)`);
  await engine.reload(modelDef.modelId, {
    temperature: parseFloat(getSetting('temperature', '0.7')),
    max_tokens: parseInt(getSetting('max-tokens', '4096'), 10),
  });
  loadedModelId = modelDef.modelId;
  setStatus('ready', `${modelDef.name} ready`);
}

/* ================= Generation ================= */
function setGeneratingUI(on) {
  isGenerating = on;
  els.sendBtn.hidden = on;
  els.stopBtn.hidden = !on;
  els.sendBtn.disabled = on;
}

function stopGeneration() {
  if (!isGenerating) return;
  stopRequested = true;
  try { engine?.interruptGenerate?.(); } catch { /* older versions: loop break suffices */ }
}

async function generateReplyInto(chat, wrapEl) {
  const modelDef = modelByKey(chat.modelKey);
  await ensureEngine(modelDef);

  const bodyEl = wrapEl.querySelector('.msg-body');
  bodyEl.classList.add('stream-cursor');
  setGeneratingUI(true);
  setStatus('loading', 'Generating…');
  stopRequested = false;

  const system = modelDef.systemPrompt || 'You are Neo, a helpful AI assistant. Answer clearly and helpfully. Use markdown when it helps (lists, code blocks).';
  const msgs = [{ role: 'system', content: system }, ...chat.messages.map(m => ({ role: m.role, content: m.content }))];

  let full = '';
  let rafPending = false;
  const scheduleRender = () => {
    if (rafPending) return;
    rafPending = true;
    requestAnimationFrame(() => {
      rafPending = false;
      bodyEl.innerHTML = renderMarkdown(full);
      scrollToBottom();
    });
  };

  try {
    const stream = await engine.chat.completions.create({
      messages: msgs,
      temperature: parseFloat(getSetting('temperature', '0.7')),
      max_tokens: parseInt(getSetting('max-tokens', '4096'), 10),
      stream: true,
    });
    for await (const chunk of stream) {
      if (stopRequested) break;
      full += chunk.choices?.[0]?.delta?.content || '';
      scheduleRender();
    }
  } catch (e) {
    console.error(e);
    if (!full) full = `Sorry — something went wrong: ${e.message}. Make sure your browser supports WebGPU and you have a network connection for the first model download.`;
  }

  bodyEl.classList.remove('stream-cursor');
  bodyEl.innerHTML = renderMarkdown(full);
  delete bodyEl.dataset.enhanced;
  enhanceCodeBlocks(bodyEl.parentElement);
  wrapEl.dataset.raw = full;

  chat.messages.push({ role: 'assistant', content: full, model: modelDef.name });
  chat.updatedAt = Date.now();
  persistChats();
  renderChatList();
  renderMessages();

  setGeneratingUI(false);
  setStatus('ready', `${modelDef.name} ready`);
  els.input.focus();
}

async function sendMessage(textOverride) {
  const chat = getActiveChat();
  if (!chat || isGenerating) return;
  const text = (textOverride ?? els.input.value).trim();
  if (!text) return;

  els.input.value = '';
  autoResize(els.input);
  updateSendState();

  if (chat.messages.length === 0) chat.title = titleFrom(text);
  chat.messages.push({ role: 'user', content: text });
  chat.updatedAt = Date.now();
  persistChats();

  els.hero.hidden = true;
  els.messages.hidden = false;
  els.messages.setAttribute('aria-hidden', 'false');
  appendMessageEl('user', text);
  renderChatList();
  scrollToBottom();

  const modelDef = modelByKey(chat.modelKey);
  const wrap = document.createElement('div');
  wrap.className = 'msg assistant';
  wrap.innerHTML = `<span class="model-tag">${escapeHtml(modelDef.name)}</span><div class="msg-body md"></div><div class="msg-actions"></div>`;
  els.messages.appendChild(wrap);

  await generateReplyInto(chat, wrap);
}

async function regenerate() {
  const chat = getActiveChat();
  if (!chat || isGenerating) return;
  if (chat.messages.at(-1)?.role !== 'assistant') return;
  chat.messages.pop();
  persistChats();
  renderMessages();

  const modelDef = modelByKey(chat.modelKey);
  const wrap = document.createElement('div');
  wrap.className = 'msg assistant';
  wrap.innerHTML = `<span class="model-tag">${escapeHtml(modelDef.name)}</span><div class="msg-body md"></div><div class="msg-actions"></div>`;
  els.messages.appendChild(wrap);
  await generateReplyInto(chat, wrap);
}

function updateSendState() {
  els.sendBtn.classList.toggle('ready', els.input.value.trim().length > 0);
}

/* ================= Sidebar mobile ================= */
function closeSidebarMobile() {
  els.sidebar.classList.remove('open');
  els.backdrop.hidden = true;
}
function toggleSidebarMobile() {
  const open = els.sidebar.classList.toggle('open');
  els.backdrop.hidden = !open;
}

/* ================= Suggestions ================= */
function buildSuggestions() {
  els.suggestions.innerHTML = SUGGESTIONS.map(s => `
    <button class="suggestion-card" data-prompt="${escapeHtml(s.prompt)}">
      ${ICONS[s.icon]}
      <span class="sug-title">${s.title}</span>
      <span class="sug-text">${escapeHtml(s.prompt)}</span>
    </button>`).join('');
}

/* ================= Unlock ================= */
function unlockApp() {
  // user row
  els.userRow.hidden = false;
  els.userName.textContent = currentUser.name;
  els.userEmail.textContent = currentUser.email;
  els.userAvatar.textContent = initialsOf(currentUser);

  loadChats();
  renderChatList();
  renderMessages();
  syncModelUI();
  els.input.focus();
}

/* ================= Events ================= */
function bindEvents() {
  /* --- Auth --- */
  els.tabLogin.addEventListener('click', () => setAuthMode('login'));
  els.tabSignup.addEventListener('click', () => setAuthMode('signup'));
  els.authForm.addEventListener('submit', handleAuthSubmit);
  $('logout-btn').addEventListener('click', logout);

  /* --- Sidebar --- */
  $('new-chat-btn').addEventListener('click', () => {
    if (isGenerating) stopGeneration();
    const last = chats[0];
    if (last && getActiveChat()?.messages.length === 0 && getActiveChat().id === last.id) { els.input.focus(); return; }
    createChat();
    closeSidebarMobile();
    els.input.focus();
  });
  els.chatSearch.addEventListener('input', renderChatList);
  $('sidebar-toggle').addEventListener('click', toggleSidebarMobile);
  els.backdrop.addEventListener('click', closeSidebarMobile);

  els.chatList.addEventListener('click', (e) => {
    const item = e.target.closest('.chat-item');
    if (!item) return;
    const id = item.dataset.id;
    const act = e.target.closest('[data-act]')?.dataset.act;
    if (act === 'delete') { deleteChat(id); return; }
    if (act === 'rename') { startRename(item, id); return; }
    switchChat(id);
  });

  /* --- Model dropdown --- */
  els.modelBtn.addEventListener('click', () => {
    const open = els.modelDropdown.hidden;
    els.modelDropdown.hidden = !open;
    els.modelBtn.setAttribute('aria-expanded', String(open));
  });
  document.addEventListener('click', (e) => {
    if (!els.modelBtn.contains(e.target) && !els.modelDropdown.contains(e.target)) {
      els.modelDropdown.hidden = true;
      els.modelBtn.setAttribute('aria-expanded', 'false');
    }
  });

  /* --- Composer --- */
  els.sendBtn.addEventListener('click', () => sendMessage());
  els.stopBtn.addEventListener('click', stopGeneration);
  els.input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  });
  els.input.addEventListener('input', () => { autoResize(els.input); updateSendState(); });

  /* --- Suggestions --- */
  els.suggestions.addEventListener('click', (e) => {
    const card = e.target.closest('.suggestion-card');
    if (!card) return;
    sendMessage(card.dataset.prompt);
  });

  /* --- Message actions (delegated) --- */
  els.messages.addEventListener('click', async (e) => {
    const codeBtn = e.target.closest('.copy-code-btn');
    if (codeBtn) {
      const code = codeBtn.closest('.codeblock')?.querySelector('code')?.textContent || '';
      await copyText(code, codeBtn);
      return;
    }
    const btn = e.target.closest('[data-act]');
    if (!btn) return;
    const wrap = btn.closest('.msg');
    if (btn.dataset.act === 'copy') {
      const raw = wrap?.dataset.raw || wrap?.querySelector('.md')?.textContent || '';
      await copyText(raw, btn);
    } else if (btn.dataset.act === 'regen') {
      regenerate();
    }
  });

  /* --- Settings --- */
  $('settings-btn').addEventListener('click', () => els.settingsModal.showModal());
  const temp = $('temperature'), tempVal = $('temperature-value');
  temp?.addEventListener('input', () => { if (tempVal) tempVal.textContent = temp.value; });
  const maxT = $('max-tokens'), maxTVal = $('max-tokens-value');
  maxT?.addEventListener('input', () => { if (maxTVal) maxTVal.textContent = maxT.value; });

  const ollamaCfg = $('ollama-config'), customCfg = $('custom-api-config');
  document.querySelectorAll('input[name="backend"]').forEach(r => {
    r.addEventListener('change', () => {
      if (ollamaCfg) ollamaCfg.hidden = !(r.checked && r.value === 'ollama');
      if (customCfg) customCfg.hidden = !(r.checked && r.value === 'custom-api');
    });
  });

  $('clear-data-btn')?.addEventListener('click', () => {
    if (!confirm('Delete ALL your chats? This cannot be undone.')) return;
    chats = [];
    createChat(undefined, { silent: true });
    persistChats();
    renderChatList();
    renderMessages();
    syncModelUI();
    els.settingsModal.close();
  });

  /* --- Theme --- */
  $('theme-btn').addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
    applyTheme(next);
  });
}

async function copyText(text, btn) {
  try { await navigator.clipboard.writeText(text); } catch { /* clipboard API unavailable */ }
  if (!btn) return;
  const label = btn.querySelector('span');
  const old = label?.textContent;
  if (label) label.textContent = 'Copied';
  btn.insertAdjacentHTML('afterbegin', ICONS.check);
  const svg = btn.querySelector('svg');
  setTimeout(() => { svg?.remove(); if (label) label.textContent = old; }, 1400);
}

function startRename(item, id) {
  const chat = chats.find(c => c.id === id);
  const titleEl = item.querySelector('.chat-item-title');
  if (!chat || !titleEl) return;
  const input = document.createElement('input');
  input.className = 'chat-rename-input';
  input.value = chat.title;
  titleEl.replaceWith(input);
  input.focus(); input.select();
  const commit = () => {
    const v = input.value.trim();
    if (v) chat.title = v;
    persistChats();
    renderChatList();
  };
  input.addEventListener('blur', commit);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') input.blur();
    if (e.key === 'Escape') { input.value = chat.title; input.blur(); }
    e.stopPropagation();
  });
  input.addEventListener('click', (e) => e.stopPropagation());
}

function applyTheme(t) {
  document.documentElement.dataset.theme = t;
  localStorage.setItem(THEME_KEY, t);
  const meta = $('theme-color-meta');
  if (meta) meta.content = t === 'light' ? '#f7f7f9' : '#0a0a0f';
}

/* ================= Init ================= */
function init() {
  applyTheme(localStorage.getItem(THEME_KEY) || 'dark');
  buildModelDropdown();
  buildSuggestions();
  bindEvents();
  setAuthMode('login');
  if (restoreSession()) {
    els.authOverlay.hidden = true;
    unlockApp();
  } else {
    setTimeout(() => els.authEmail.focus(), 60);
  }
  updateSendState();
}

init();
