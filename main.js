const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');
const { Client, Authenticator } = require('minecraft-launcher-core');
const { Auth } = require('msmc');

let win;
let msToken = null; // Microsoft oturumu (sadece bellekte)
const gameRoot = () => path.join(app.getPath('appData'), '.gaksmc');
const settingsFile = () => path.join(app.getPath('userData'), 'settings.json');

const defaults = { username: 'Player', version: '', ram: 4, javaPath: '' };
function loadSettings() {
  try { return { ...defaults, ...JSON.parse(fs.readFileSync(settingsFile(), 'utf8')) }; }
  catch { return { ...defaults }; }
}
function saveSettings(s) {
  fs.mkdirSync(path.dirname(settingsFile()), { recursive: true });
  fs.writeFileSync(settingsFile(), JSON.stringify(s, null, 2));
}
const send = (ch, data) => win && !win.isDestroyed() && win.webContents.send(ch, data);

function createWindow() {
  win = new BrowserWindow({
    width: 960, height: 620, minWidth: 860, minHeight: 560,
    backgroundColor: '#0f1115', autoHideMenuBar: true, title: 'GaksMC',
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true }
  });
  win.loadFile('index.html');
}

ipcMain.handle('settings:get', () => loadSettings());
ipcMain.handle('settings:set', (_, s) => { saveSettings({ ...loadSettings(), ...s }); return true; });

ipcMain.handle('versions', async () => {
  const r = await fetch('https://launchermeta.mojang.com/mc/game/version_manifest_v2.json');
  const j = await r.json();
  return { latest: j.latest.release, list: j.versions.filter(v => v.type === 'release').map(v => v.id) };
});

ipcMain.handle('login:ms', async () => {
  const mgr = new Auth('select_account');
  const xbox = await mgr.launch('electron');
  const mc = await xbox.getMinecraft();
  msToken = mc;
  return { name: mc.profile.name };
});
ipcMain.handle('logout', () => { msToken = null; return true; });

ipcMain.handle('launch', async (_, opt) => {
  const s = { ...loadSettings(), ...opt };
  saveSettings(s);
  const launcher = new Client();
  const authorization = msToken ? msToken.mclc() : Authenticator.getAuth(s.username || 'Player');
  const opts = {
    authorization,
    root: gameRoot(),
    version: { number: s.version, type: 'release' },
    memory: { max: `${s.ram}G`, min: '1G' }
  };
  if (s.javaPath) opts.javaPath = s.javaPath;

  launcher.on('progress', e => send('progress', { type: e.type, task: e.task, total: e.total }));
  launcher.on('debug', m => send('log', String(m)));
  launcher.on('data', m => send('log', String(m)));
  launcher.on('close', code => send('closed', code));
  try {
    const proc = await launcher.launch(opts);
    if (!proc) throw new Error('Oyun başlatılamadı (Java kurulu mu?)');
    send('started', true);
    return { ok: true };
  } catch (e) {
    return { ok: false, error: String(e.message || e) };
  }
});

app.whenReady().then(createWindow);
app.on('window-all-closed', () => app.quit());
