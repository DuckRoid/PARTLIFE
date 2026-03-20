const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const { exec } = require('child_process');
const path = require('path');
const { autoUpdater } = require('electron-updater'); // Importante para os updates

let myWindow;

// --- SOLUÇÃO PARA JANELAS DUPLICADAS ---
const gotTheLock = app.requestSingleInstanceLock();

if (!gotTheLock) {
    app.quit(); 
} else {
    app.on('second-instance', () => {
        if (myWindow) {
            if (myWindow.isMinimized()) myWindow.restore();
            myWindow.focus();
        }
    });
}

function createWindow() {
    myWindow = new BrowserWindow({
        width: 1200,
        height: 800,
        minWidth: 900,
        minHeight: 600,
        icon: path.join(__dirname, 'icon.png'),

        titleBarStyle: 'hidden',
        titleBarOverlay: {
            color: '#f4f5f7',
            symbolColor: '#2f2f34',
            height: 40
        },

        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            contextIsolation: true,
            nodeIntegration: false
        }
    });

    myWindow.removeMenu();
    myWindow.loadFile('index.html');

    // --- VERIFICAR UPDATES AO INICIAR ---
    myWindow.once('ready-to-show', () => {
        // Só verifica updates se a app estiver instalada (não em npm start)
        if (app.isPackaged) {
            autoUpdater.checkForUpdatesAndNotify();
        }
    });
}

// --- COMANDO DO SERVIDOR MINECRAFT ---
ipcMain.on('start-minecraft-server', (event) => {
    let serverPath;
    
    if (app.isPackaged) {
        serverPath = path.join(process.resourcesPath, 'ServidorHostCaseiro');
    } else {
        serverPath = path.join(__dirname, 'ServidorHostCaseiro');
    }

    exec('start ligar.bat', { cwd: serverPath }, (error) => {
        if (error) {
            console.error(`Erro ao abrir o servidor: ${error}`);
        }
    });
});

// --- LÓGICA DE EVENTOS DO AUTO-UPDATER ---
autoUpdater.on('update-available', () => {
    console.log('Update encontrado no GitHub!');
});

autoUpdater.on('update-downloaded', (info) => {
    dialog.showMessageBox({
        type: 'info',
        title: 'Atualização Pronta',
        message: `A versão ${info.version} do PARTLIFE foi descarregada. Desejas instalar e reiniciar agora?`,
        buttons: ['Sim, instalar', 'Mais tarde']
    }).then((result) => {
        if (result.response === 0) {
            autoUpdater.quitAndInstall();
        }
    });
});

autoUpdater.on('error', (err) => {
    console.error('Erro no atualizador: ' + err);
});

// --- CICLO DE VIDA DA APP ---
app.whenReady().then(() => {
    createWindow();

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
});