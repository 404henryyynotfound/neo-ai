#!/usr/bin/env node
/**
 * Neo Code CLI — multi-model AI in your terminal.
 * Backends: WebLLM (in-process MLCEngine), Ollama (local HTTP), custom OpenAI-compatible API.
 */
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import readline from 'node:readline/promises';
import yargs from 'yargs';
import { hideBin } from 'yargs/helpers';
import chalk from 'chalk';

/* ---------------- Models ---------------- */
const MODELS = [
  { key: 'neo-star-1',      name: 'Neo Star 1',     desc: 'General purpose · Light',        modelId: 'Llama-3.2-1B-Instruct-q4f32_1-MLC',         systemPrompt: 'You are Neo Star 1, a helpful assistant.' },
  { key: 'neo-bluesky-1',   name: 'Neo Bluesky 1',  desc: 'General purpose · Medium',       modelId: 'Llama-3.2-3B-Instruct-q4f16_1-MLC' },
  { key: 'neo-crecesent-1', name: 'Neo Crecesent 1',desc: 'High thinking · Deep reasoning', modelId: 'DeepSeek-R1-Distill-Qwen-7B-q4f16_1-MLC',   systemPrompt: 'You are Neo Crecesent 1. Think step by step before answering.' },
  { key: 'neo-dev-1',       name: 'Neo Dev 1',      desc: 'Code specialist · Optimized',    modelId: 'Qwen2.5-Coder-7B-Instruct-q4f16_1-MLC',       systemPrompt: 'You are Neo Dev 1, a code specialist. Write clean, efficient code with brief explanations.' },
  { key: 'neo-prime-1',     name: 'Neo Prime 1',    desc: 'Flagship · Best overall',        modelId: 'Llama-3.1-8B-Instruct-q4f16_1-MLC' },
  { key: 'neo-mini-1',      name: 'Neo Mini 1',     desc: 'Ultra fast · Edge ready',        modelId: 'TinyLlama-1.1B-Chat-v1.0-q4f32_1-MLC' },
];
const OLLAMA_MAP = {
  'neo-star-1': 'llama3.2:1b', 'neo-bluesky-1': 'llama3.2:3b', 'neo-crecesent-1': 'deepseek-r1:7b',
  'neo-dev-1': 'qwen2.5-coder:7b', 'neo-prime-1': 'llama3.1:8b', 'neo-mini-1': 'tinyllama',
};

/* ---------------- Config ---------------- */
const CONFIG_DIR = path.join(os.homedir(), '.config', 'neo-code');
const CONFIG_FILE = path.join(CONFIG_DIR, 'config.json');
const HISTORY_FILE = path.join(CONFIG_DIR, 'history.json');

const DEFAULTS = {
  backend: 'webllm',          // webllm | ollama | custom-api
  model: 'neo-star-1',
  temperature: 0.7,
  maxTokens: 4096,
  ollamaHost: 'http://localhost:11434',
  apiBase: 'https://api.openai.com/v1',
  apiKey: '',
  apiModel: 'gpt-4o-mini',
};

async function loadJSON(file, fallback) {
  try { return JSON.parse(await fsp.readFile(file, 'utf8')); } catch { return fallback; }
}
async function saveJSON(file, data) {
  await fsp.mkdir(path.dirname(file), { recursive: true });
  await fsp.writeFile(file, JSON.stringify(data, null, 2));
}
const loadConfig  = async () => ({ ...DEFAULTS, ...(await loadJSON(CONFIG_FILE, {})) });
const saveConfig  = (c) => saveJSON(CONFIG_FILE, c);
const loadHistory = () => loadJSON(HISTORY_FILE, []);
const saveHistory = (m) => saveJSON(HISTORY_FILE, m);

/* ---------------- Backend: WebLLM ---------------- */
let engine = null;
async function webllmGenerate(messages, cfg, modelDef) {
  const mod = await import('@mlc-ai/web-llm');
  if (!engine) engine = new mod.MLCEngine();
  await engine.reload(modelDef.modelId, { temperature: cfg.temperature, max_tokens: cfg.maxTokens });
  const res = await engine.chat.completions.create({
    messages, temperature: cfg.temperature, max_tokens: cfg.maxTokens,
  });
  return res.choices?.[0]?.message?.content ?? '';
}

/* ---------------- Backend: Ollama ---------------- */
async function ollamaGenerate(messages, cfg, modelDef) {
  const host = cfg.ollamaHost.replace(/\/$/, '');
  const ollamaModel = OLLAMA_MAP[modelDef.key] || cfg.model;
  const r = await fetch(`${host}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: ollamaModel, messages, stream: false,
      options: { temperature: cfg.temperature, num_predict: cfg.maxTokens },
    }),
  });
  if (!r.ok) throw new Error(`Ollama HTTP ${r.status}: ${await r.text()}`);
  const j = await r.json();
  return j.message?.content ?? '';
}

/* ---------------- Backend: Custom OpenAI-compatible API ---------------- */
async function customGenerate(messages, cfg) {
  const base = cfg.apiBase.replace(/\/$/, '');
  const r = await fetch(`${base}/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(cfg.apiKey ? { Authorization: `Bearer ${cfg.apiKey}` } : {}) },
    body: JSON.stringify({
      model: cfg.apiModel, messages, temperature: cfg.temperature, max_tokens: cfg.maxTokens,
    }),
  });
  if (!r.ok) throw new Error(`API HTTP ${r.status}: ${await r.text()}`);
  const j = await r.json();
  return j.choices?.[0]?.message?.content ?? '';
}

async function generateReply(messages, cfg) {
  const modelDef = MODELS.find(m => m.key === cfg.model) || MODELS[0];
  const sys = modelDef.systemPrompt || 'You are Neo, a helpful AI assistant.';
  const msgs = [{ role: 'system', content: sys }, ...messages];
  if (cfg.backend === 'ollama')     return ollamaGenerate(msgs, cfg, modelDef);
  if (cfg.backend === 'custom-api') return customGenerate(msgs, cfg);
  return webllmGenerate(msgs, cfg, modelDef);
}

/* ---------------- UI ---------------- */
const bold = chalk.bold, cyan = chalk.cyan, gray = chalk.gray, red = chalk.red, green = chalk.green, magenta = chalk.magenta, blue = chalk.blue;

function banner() {
  console.log(magenta.bold('Neo Code CLI'));
  console.log(gray('Multi-model AI in your terminal — WebLLM · Ollama · Custom API\n'));
}
function printModels() {
  console.log(bold('Available models:'));
  for (const m of MODELS) console.log(`  ${cyan(m.key.padEnd(18))} ${m.name.padEnd(16)} ${gray(m.desc)}  ${gray('→ ' + m.modelId)}`);
  console.log();
}
function printHelp() {
  console.log(bold('Interactive commands:'));
  for (const [c, d] of [
    ['/model <key>', 'Switch model (no arg = list)'],
    ['/backend <webllm|ollama|custom-api>', 'Switch backend'],
    ['/temp <0-2>', 'Set temperature'],
    ['/tokens <n>', 'Set max tokens'],
    ['/clear', 'Clear conversation'],
    ['/history', 'Show history'],
    ['/save <file>', 'Save conversation to file'],
    ['/help', 'Show help'],
    ['/quit', 'Exit'],
  ]) console.log(`  ${cyan(c.padEnd(34))} ${d}`);
  console.log();
}

/* ---------------- Chat loop ---------------- */
async function runChat(cfg, initialPrompt) {
  banner();
  console.log(`${bold('Backend')} ${cyan(cfg.backend)}   ${bold('Model')} ${cyan(cfg.model)}   ${bold('Temp')} ${cyan(cfg.temperature)}   ${bold('Tokens')} ${cyan(cfg.maxTokens)}`);
  console.log(gray('Type /help for commands, /quit to exit\n'));

  let messages = (await loadHistory()).filter(m => m.role !== 'system');
  for (const m of messages) console.log(`${m.role === 'user' ? blue('You:') : magenta('Neo:')} ${m.text}\n`);

  const rl = readline.createInterface({ input: process.stdin, output: process.stdout, prompt: blue('You: ') });

  async function ask(text) {
    messages.push({ role: 'user', text });
    await saveHistory(messages);
    process.stdout.write(magenta('Neo: '));
    try {
      const reply = await generateReply(messages, cfg);
      console.log(reply + '\n');
      messages.push({ role: 'assistant', text: reply });
      await saveHistory(messages);
    } catch (e) {
      console.log(red(`Error: ${e.message}\n`));
      messages.pop();
    }
  }

  if (initialPrompt) { await ask(initialPrompt); rl.close(); return; }

  rl.prompt();
  for await (const line of rl) {
    const input = line.trim();
    if (!input) { rl.prompt(); continue; }

    if (input.startsWith('/')) {
      const [cmd, ...rest] = input.slice(1).split(/\s+/);
      const arg = rest.join(' ');
      switch (cmd) {
        case 'quit': case 'exit': console.log(gray('Goodbye.')); rl.close(); process.exit(0);
        case 'help': printHelp(); break;
        case 'model': {
          if (!arg) { printModels(); break; }
          const m = MODELS.find(x => x.key === arg);
          if (!m) { console.log(red(`Unknown model: ${arg}`)); printModels(); }
          else { cfg.model = m.key; await saveConfig(cfg); engine = null; console.log(green(`Switched to ${m.name}`)); }
          break;
        }
        case 'backend': {
          if (!['webllm', 'ollama', 'custom-api'].includes(arg)) console.log(red('Usage: /backend webllm|ollama|custom-api'));
          else { cfg.backend = arg; await saveConfig(cfg); engine = null; console.log(green(`Switched to ${arg}`)); }
          break;
        }
        case 'temp': {
          const v = parseFloat(arg);
          if (isNaN(v) || v < 0 || v > 2) console.log(red('Temperature must be 0–2'));
          else { cfg.temperature = v; await saveConfig(cfg); console.log(green(`Temperature ${v}`)); }
          break;
        }
        case 'tokens': {
          const v = parseInt(arg, 10);
          if (isNaN(v) || v < 64) console.log(red('Max tokens must be ≥ 64'));
          else { cfg.maxTokens = v; await saveConfig(cfg); console.log(green(`Max tokens ${v}`)); }
          break;
        }
        case 'clear': messages = []; await saveHistory(messages); console.log(gray('Cleared.')); break;
        case 'history':
          messages.forEach((m, i) => console.log(`  ${i + 1}. [${m.role}] ${m.text.slice(0, 100)}`));
          break;
        case 'save': {
          if (!arg) { console.log(red('Usage: /save <file>')); break; }
          await fsp.writeFile(arg, messages.map(m => `${m.role}: ${m.text}`).join('\n\n'));
          console.log(green(`Saved to ${arg}`));
          break;
        }
        default: console.log(red(`Unknown command /${cmd}`)); printHelp();
      }
      rl.prompt();
      continue;
    }

    await ask(input);
    rl.prompt();
  }
}

/* ---------------- Entry ---------------- */
async function main() {
  const argv = await yargs(hideBin(process.argv))
    .command('chat', 'Interactive chat', {
      model:   { alias: 'm', type: 'string', desc: 'Model key' },
      backend: { alias: 'b', type: 'string', desc: 'Backend: webllm|ollama|custom-api' },
      prompt:  { alias: 'p', type: 'string', desc: 'One-shot prompt (non-interactive)' },
    })
    .command('models', 'List available models')
    .command('ask <text>', 'Ask a single question', y => y.positional('text', { type: 'string', desc: 'Question text' }))
    .command('config', 'Show config', { set: { alias: 's', type: 'string', desc: 'key=value to update' } })
    .command('init', 'Initialize config file')
    .demandCommand(1)
    .help()
    .strict()
    .argv;

  const cmd = argv._[0];
  const cfg = await loadConfig();

  if (cmd === 'models') { banner(); printModels(); return; }
  if (cmd === 'init') { await saveConfig(cfg); console.log(green(`Config written to ${CONFIG_FILE}`)); return; }
  if (cmd === 'config') {
    if (argv.set) {
      const [k, ...v] = argv.set.split('=');
      cfg[k.trim()] = v.join('=').trim();
      await saveConfig(cfg);
      console.log(green(`Set ${k} = ${cfg[k.trim()]}`));
    }
    console.log(JSON.stringify(cfg, null, 2));
    return;
  }

  if (argv.model) cfg.model = argv.model;
  if (argv.backend) cfg.backend = argv.backend;
  await saveConfig(cfg);

  if (cmd === 'ask') await runChat(cfg, argv.text);
  else await runChat(cfg, argv.prompt || null);
}

main().catch(e => { console.error(red('Fatal:'), e.message); process.exit(1); });
