import fs from 'node:fs';
import path from 'node:path';

const dir = path.resolve('data');
const file = path.join(dir, 'store.json');
const empty = { tickets: {}, processedWebhookIds: [], invites: {} };

function load() {
  fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(file)) fs.writeFileSync(file, JSON.stringify(empty, null, 2));
  try { return { ...empty, ...JSON.parse(fs.readFileSync(file, 'utf8')) }; }
  catch { return structuredClone(empty); }
}
let data = load();

export function getStore() { return data; }
export function saveStore() {
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
}
export function rememberWebhook(id) {
  if (!id || data.processedWebhookIds.includes(id)) return false;
  data.processedWebhookIds.push(id);
  data.processedWebhookIds = data.processedWebhookIds.slice(-2000);
  saveStore();
  return true;
}
