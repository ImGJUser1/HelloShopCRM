const { app, BrowserWindow } = require("electron");
const path = require("path");
const { spawn } = require("child_process");

let mainWindow;
let backendProcess;

app.disableHardwareAcceleration();
app.setPath("userData", path.join(app.getPath("appData"), "HelloShopCRM"));

if (!app.requestSingleInstanceLock()) {
  app.quit();
  return;
}

function getBackendPath(file) {
  if (app.isPackaged) {
    return path.join(process.resourcesPath, "backend", file);
  }
  return path.join(__dirname, "backend", file);
}

function getNodeExecutable() {
  if (app.isPackaged) {
    const isWin = process.platform === "win32";
    const nodePath = isWin ? "node.exe" : "node";
    return nodePath;
  }
  return process.env.NODE || "node";
}

function checkBackendHealth(port, retries = 3) {
  const url = `http://localhost:${port}/api/health`;
  require("axios")
    .get(url)
    .then((response) => {
      console.log("✅ Backend is running:", response.data);
    })
    .catch((err) => {
      if (retries > 0) {
        console.error("❌ Backend health check failed, retrying...", err.message);
        setTimeout(() => checkBackendHealth(port, retries - 1), 2000);
      } else {
        console.error("❌ Backend health check failed after retries:", err.message);
      }
    });
}

function startBackend(attempt = 1, maxAttempts = 3) {
  const port = process.env.PORT || 5000;
  const backendPath = getBackendPath("server.js");
  const nodePath = getNodeExecutable();

  console.log(`Starting backend on port ${port} (attempt ${attempt}) using ${nodePath}...`);

  backendProcess = spawn(nodePath, [backendPath], {
    stdio: ["pipe", "pipe", "pipe", "ipc"],
    env: { ...process.env, PORT: port },
    cwd: app.isPackaged ? path.join(process.resourcesPath, "backend") : path.join(__dirname, "backend"),
    windowsHide: true,
  });

  backendProcess.stdout.on("data", (data) => {
    console.log(`Backend stdout: ${data.toString()}`);
  });

  backendProcess.stderr.on("data", (data) => {
    console.error(`Backend stderr: ${data.toString()}`);
  });

  backendProcess.on("error", (err) => {
    console.error(`❌ Backend error (attempt ${attempt}):`, err);
    if (attempt < maxAttempts) {
      console.log(`Retrying backend start (attempt ${attempt + 1})...`);
      setTimeout(() => startBackend(attempt + 1, maxAttempts), 1000);
    } else {
      console.error("❌ Max attempts reached. Backend failed to start.");
    }
  });

  backendProcess.on("exit", (code, signal) => {
    console.log(`⚠️ Backend exited with code ${code}, signal ${signal}`);
    if (code !== 0 && attempt < maxAttempts) {
      console.log(`Retrying backend start (attempt ${attempt + 1})...`);
      setTimeout(() => startBackend(attempt + 1, maxAttempts), 1000);
    }
  });

  // Start health check with retries after giving backend some time to start
  setTimeout(() => {
    checkBackendHealth(port);
  }, 5000); // Increased timeout to 5 seconds
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
     // preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  mainWindow.webContents.session.clearCache()
    .then(() => {
      console.log("Cache cleared successfully");
    })
    .catch((err) => {
      console.error("Failed to clear cache:", err);
    });

  if (mainWindow.webContents.session.setCacheMode) {
    mainWindow.webContents.session.setCacheMode("no-store");
  }

  const frontendURL = !app.isPackaged
    ? "http://localhost:3000"
    : `file://${path.join(__dirname, "build", "index.html")}`;

  mainWindow.loadURL(frontendURL).catch((err) => {
    console.error("Failed to load URL:", err);
  });

  if (!app.isPackaged) {
    mainWindow.webContents.openDevTools();
  }
}

app.on("ready", async () => {
  startBackend();
  createWindow();
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});

app.on("quit", () => {
  if (backendProcess) {
    backendProcess.kill();
    console.log("Backend process terminated");
  }
});

app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});
