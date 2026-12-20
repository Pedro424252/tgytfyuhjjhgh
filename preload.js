const { contextBridge, ipcRenderer } = require('electron');
const on = (ch, cb) => ipcRenderer.on(ch, (_, d) => cb(d));
contextBridge.exposeInMainWorld('gaks', {
  getSettings: () => ipcRenderer.invoke('settings:get'),
  versions: () => ipcRenderer.invoke('versions'),
  loginMS: () => ipcRenderer.invoke('login:ms'),
  logout: () => ipcRenderer.invoke('logout'),
  launch: o => ipcRenderer.invoke('launch', o),
  onProgress: cb => on('progress', cb),
  onLog: cb => on('log', cb),
  onStarted: cb => on('started', cb),
  onClosed: cb => on('closed', cb)
});
