const { contextBridge, ipcRenderer } = require('electron');

// Expõe APIs seguras para o processo de renderização (renderer.js)
contextBridge.exposeInMainWorld('electronAPI', {
  // O nome aqui deve coincidir com o que chamas no renderer.js
  startMinecraftServer: () => ipcRenderer.send('start-minecraft-server')
});

window.addEventListener('DOMContentLoaded', () => {
  console.log('PARTLIFE pronto');
});