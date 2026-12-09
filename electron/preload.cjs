const { contextBridge } = require('electron');

contextBridge.exposeInMainWorld('eraporDesktop', {
  platform: process.platform,
  isElectron: true,
});
