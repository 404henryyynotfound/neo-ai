import { MLCEngine } from '@mlc-ai/web-llm';

/* ---- Model registry: Neo name -> WebLLM model_id ---- */
const MODELS = [
  { key: 'neo-star-1',     name: 'Neo Star 1',     desc: 'General purpose · Light',        modelId: 'Llama-3.2-1B-Instruct-q4f32_1-MLC',              systemPrompt: 'You are Neo Star 1, a helpful assistant.' },
  { key: 'neo-bluesky-1',  name: 'Neo Bluesky 1',  desc: 'General purpose · Medium',       modelId: 'Llama-3.2-3B-Instruct-q4f16_1-MLC' },
  { key: 'neo-crecesent-1',name: 'Neo Crecesent 1',desc: 'High thinking · Deep reasoning', modelId: 'DeepSeek-R1-Distill-Qwen-7B-q4f16_1-MLC',       systemPrompt: 'You are Neo Crecesent 1. Think step by step before answering. Reason carefully.' },
  { key: 'neo-dev-1',      name: 'Neo Dev 1',      desc: 'Code specialist · Optimized',    modelId: 'Qwen2.5-Coder-7B-Instruct-q4f16_1-MLC',           systemPrompt: 'You are Neo Dev 1, a code specialist. Write clean, efficient code with brief explanations.' },
  { key: 'neo-prime-1',    name: 'Neo Prime 1',    desc: 'Flagship · Best overall',        modelId: 'Llama-3.1-8B-Instruct-q4f16_1-MLC' },
  { key: 'neo-mini-1',     name: 'Neo Mini 1',     desc: 'Ultra fast · Edge ready',        modelId: 'TinyLlama-1.1B-Chat-v1.0-q4f32_1-MLC' },
];

let engine = null;
let currentModel = MODELS[0];
let chatHistory = []; // {role, content}
let isGenerating = false;

/* ---- Elements ---- */
const messagesEl     = document.getElementById('messages');
const welcomeScreen  = document.getElementById('welcome-screen');
const inputArea      = document.getElementById('input-area');
const messageInput   = document.getElementById('message-input');
const sendBtn        = document.getElementById('send-btn');
const statusInd      = document.getElementById('status-indicator');
const statusText     = document.getElementById('status-text');
const modelBtn       = document.getElementById('model-btn');
const modelDropdown  = document.getElementById('model-dropdown');
const currentModelEl = document.getElementById('current-model');

document.addEventListener('DOMContentLoaded', () => {
  renderModelCards();
  setupEventListeners();
  renderMessages();
  setStatus('ready', 'Ready — pick a model');
});

/* ---- Rendering ---- */
function renderModelCards() {
  const container = document.getElementById('model-cards');
  if (!container) return;
  container.innerHTML = MODELS.map((m, i) => `
    <button class="model-card ${i === 0 ? 'selected' : ''}" data-model="${m.key}" role="option" aria-selected="${i === 0}">
      <span class="card-name">${m.name}</span>
      <span class="card-desc">${m.desc}</span>
    </button>`).join('');
  container.querySelectorAll('.model-card').forEach(card => {
    card.addEventListener('click', () => selectModel(card.dataset.model));
  });
}

function renderMessages() {
  messagesEl.innerHTML = '';
  for (const msg of chatHistory) addMessageBubble(msg.role, msg.content, msg.model, false);
  messagesEl.scrollTop = messagesEl.scrollHeight;
}

function addMessageBubble(role, content, modelName = '', scroll = true) {
  const wrap = document.createElement('div');
  wrap.className = `message ${role}`;
  const avatar = role === 'user' ? 'U' : 'N';
  wrap.innerHTML = `
    <div class="avatar">${avatar}</div>
    <div class="bubble">${modelName && role === 'assistant' ? `<span class="model-tag">${modelName}</span>` : ''}${escapeHtml(content)}</div>`;
  messagesEl.appendChild(wrap);
  if (scroll) messagesEl.scrollTop = messagesEl.scrollHeight;
  return wrap;
}

function escapeHtml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/* ---- Model loading ---- */
async function loadEngine(model) {
  setStatus('loading', `Loading ${model.name}…`);
  if (!engine) engine = new MLCEngine();
  await engine.reload(model.modelId, {
    temperature: parseFloat(getSetting('temperature', '0.7')),
    max_tokens: parseInt(getSetting('max-tokens', '4096'), 10),
  });
  setStatus('ready', `${model.name} ready`);
}

async function selectModel(key) {
  const model = MODELS.find(m => m.key === key);
  if (!model) return;
  currentModel = model;
  currentModelEl.textContent = model.name;

  document.querySelectorAll('.model-dropdown li').forEach(li => {
    const on = li.dataset.model === key;
    li.classList.toggle('selected', on);
    li.setAttribute('aria-selected', on);
  });
  document.querySelectorAll('#model-cards .model-card').forEach(c => {
    const on = c.dataset.model === key;
    c.classList.toggle('selected', on);
    c.setAttribute('aria-selected', on);
  });

  modelDropdown.hidden = true;
  modelBtn.setAttribute('aria-expanded', 'false');

  // show chat
  if (welcomeScreen) welcomeScreen.hidden = true;
  messagesEl.setAttribute('aria-hidden', 'false');
  if (inputArea) inputArea.hidden = false;
  messageInput.focus();

  try {
    await loadEngine(model);
    if (chatHistory.length === 0) {
      const greeting = `${model.name} loaded. Ask me anything.`;
      chatHistory.push({ role: 'assistant', content: greeting, model: model.name });
      addMessageBubble('assistant', greeting, model.name);
    }
  } catch (e) {
    console.error(e);
    setStatus('error', 'Load failed');
    const err = `Couldn't load ${model.name}: ${e.message}. Check WebGPU support and network.`;
    chatHistory.push({ role: 'assistant', content: err, model: model.name });
    addMessageBubble('assistant', err, model.name);
  }
}

/* ---- Chat generation (streaming) ---- */
async function sendMessage() {
  const text = messageInput.value.trim();
  if (!text || isGenerating) return;
  if (!engine) { setStatus('error', 'Pick a model first'); return; }

  messageInput.value = '';
  autoResize(messageInput);

  chatHistory.push({ role: 'user', content: text });
  addMessageBubble('user', text);

  const system = currentModel.systemPrompt || 'You are Neo, a helpful AI assistant.';
  const msgs = [
    { role: 'system', content: system },
    ...chatHistory.map(m => ({ role: m.role, content: m.content })),
  ];

  const bubble = addMessageBubble('assistant', '', currentModel.name);
  const contentEl = bubble.querySelector('.bubble');
  contentEl.insertAdjacentHTML('beforeend',
    (contentEl.querySelector('.model-tag') ? '' : `<span class="model-tag">${currentModel.name}</span>`));

  isGenerating = true;
  sendBtn.disabled = true;
  setStatus('loading', 'Generating…');

  let full = '';
  try {
    const stream = await engine.chat.completions.create({
      messages: msgs,
      temperature: parseFloat(getSetting('temperature', '0.7')),
      max_tokens: parseInt(getSetting('max-tokens', '4096'), 10),
      stream: true,
    });
    for await (const chunk of stream) {
      const delta = chunk.choices?.[0]?.delta?.content || '';
      full += delta;
      const tag = contentEl.querySelector('.model-tag');
      contentEl.innerHTML = (tag ? `<span class="model-tag">${currentModel.name}</span>` : '') + escapeHtml(full);
      messagesEl.scrollTop = messagesEl.scrollHeight;
    }
  } catch (e) {
    console.error(e);
    full = full || `Error: ${e.message}`;
    contentEl.innerHTML = `<span class="model-tag">${currentModel.name}</span>` + escapeHtml(full);
  } finally {
    chatHistory.push({ role: 'assistant', content: full, model: currentModel.name });
    isGenerating = false;
    sendBtn.disabled = false;
    setStatus('ready', 'Ready');
    messageInput.focus();
  }
}

/* ---- Settings helpers ---- */
function getSetting(id, fallback) {
  const el = document.getElementById(id);
  return el ? el.value : fallback;
}

/* ---- Status ---- */
function setStatus(kind, text) {
  statusInd.className = 'status-indicator ' + kind;
  statusText.textContent = text;
}

/* ---- Events ---- */
function setupEventListeners() {
  modelBtn.addEventListener('click', () => {
    const open = modelDropdown.hidden;
    modelDropdown.hidden = !open;
    modelBtn.setAttribute('aria-expanded', open);
  });

  document.querySelectorAll('.model-dropdown li').forEach(li => {
    li.addEventListener('click', () => selectModel(li.dataset.model));
  });

  document.addEventListener('click', e => {
    if (!modelBtn.contains(e.target) && !modelDropdown.contains(e.target)) {
      modelDropdown.hidden = true;
      modelBtn.setAttribute('aria-expanded', 'false');
    }
  });

  document.getElementById('new-chat-btn')?.addEventListener('click', () => {
    chatHistory = [];
    renderMessages();
    if (welcomeScreen) welcomeScreen.hidden = false;
    messagesEl.setAttribute('aria-hidden', 'true');
    if (inputArea) inputArea.hidden = true;
    setStatus('ready', 'Ready — pick a model');
  });

  const settingsModal = document.getElementById('settings-modal');
  const settingsBtn = document.getElementById('settings-btn');
  if (settingsModal && settingsBtn) settingsBtn.addEventListener('click', () => settingsModal.showModal());

  // backend radios toggle sub-configs
  const ollamaCfg = document.getElementById('ollama-config');
  const customCfg = document.getElementById('custom-api-config');
  document.querySelectorAll('input[name="backend"]').forEach(r => {
    r.addEventListener('change', () => {
      if (ollamaCfg) ollamaCfg.hidden = r.value !== 'ollama' || !r.checked;
      if (customCfg) customCfg.hidden = r.value !== 'custom-api' || !r.checked;
    });
  });

  // range outputs
  const temp = document.getElementById('temperature');
  const tempVal = document.getElementById('temperature-value');
  temp?.addEventListener('input', () => { if (tempVal) tempVal.textContent = temp.value; });

  const maxT = document.getElementById('max-tokens');
  const maxTVal = document.getElementById('max-tokens-value');
  maxT?.addEventListener('input', () => { if (maxTVal) maxTVal.textContent = maxT.value; });

  document.getElementById('clear-data-btn')?.addEventListener('click', () => {
    localStorage.clear();
    chatHistory = [];
    renderMessages();
    if (welcomeScreen) welcomeScreen.hidden = false;
    if (inputArea) inputArea.hidden = true;
    settingsModal?.close();
  });

  // theme toggle
  document.getElementById('theme-btn')?.addEventListener('click', () => {
    const dark = document.documentElement.dataset.theme !== 'light';
    document.documentElement.dataset.theme = dark ? 'light' : 'dark';
  });

  // input
  sendBtn.addEventListener('click', sendMessage);
  messageInput.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  });
  messageInput.addEventListener('input', () => autoResize(messageInput));
}

function autoResize(el) {
  el.style.height = 'auto';
  el.style.height = Math.min(el.scrollHeight, 200) + 'px';
}
