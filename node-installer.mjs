#!/usr/bin/env node

import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { writeFile, mkdir } from "node:fs/promises";

const rootDir = process.cwd();
const isWindows = process.platform === "win32";

function getLang() {
  const env = process.env.NODE_INSTALLER_LANG || process.env.LANG || process.env.LC_ALL || process.env.LANGUAGE || "";
  const lang = (typeof env === "string" ? env : "").toLowerCase();
  return lang.startsWith("ja") ? "ja" : "en";
}

const lang = getLang();
const M = {
  npm_exit: { ja: "npm install が終了コード ", en: "npm install exited with code " },
  report_title: { ja: "========== インストール確認レポート ==========", en: "========== Installation Report ==========" },
  report_node_ok: { ja: "  Node (node_modules): OK", en: "  Node (node_modules): OK" },
  report_node_ng: { ja: "  Node (node_modules): 要確認", en: "  Node (node_modules): Check required" },
  report_py_skip: { ja: "不要 (requirements.txt なし)", en: "N/A (no requirements.txt)" },
  report_py_ok_target: { ja: "OK (.python-packages にインストール済み)", en: "OK (installed to .python-packages)" },
  report_py_ok_system: { ja: "OK (システム Python にインストール済み)", en: "OK (installed to system Python)" },
  report_py_ng: { ja: "要確認 (pip install -r ", en: "Check required (run: pip install -r " },
  report_py_ng_suffix: { ja: " を手動実行)", en: " manually)" },
  report_footer: { ja: "==============================================", en: "==============================================" },
  installing_python_deps: { ja: "Python 依存をインストール中: ", en: "Installing Python dependencies from " },
  python_deps_installed: { ja: "Python 依存のインストールが完了しました。", en: "Python dependencies installed." },
  python_not_found_brew: { ja: "Python が見つかりません。 brew install python3 を試します...", en: "Python not found. Trying: brew install python3 ..." },
  python_not_found_apt: { ja: "Python が見つかりません。システムのパッケージ管理を試します...", en: "Python not found. Trying system package manager ..." },
  python_install_manual: { ja: "Python を自動インストールできませんでした。Python をインストールし、 pip install -r ", en: "Could not install Python automatically. Install Python and run: pip install -r " },
  python_downloading: { ja: "Python が見つかりません。Python ", en: "Python not found. Downloading Python " },
  python_embed_suffix: { ja: " (埋め込み版) をダウンロード中...", en: " (embeddable) ..." },
  download_failed: { ja: "ダウンロードに失敗しました: ", en: "Download failed: " },
  install_python_from: { ja: "。https://www.python.org/ から Python をインストールしてください。", en: ". Install Python from https://www.python.org/" },
  pth_not_found: { ja: "埋め込み版パッケージ内に ._pth ファイルが見つかりません。", en: "Could not find ._pth file in embeddable package." },
  installing_pip: { ja: "pip をインストール中...", en: "Installing pip ..." },
  get_pip_failed: { ja: "get-pip.py のダウンロードに失敗しました。", en: "Failed to download get-pip.py" },
  get_pip_run_failed: { ja: "get-pip.py の実行に失敗しました。", en: "get-pip.py failed." },
  python_deps_to_target: { ja: "Python 依存を .python-packages にインストールしました (スクリプト実行時に PYTHONPATH=.python-packages を設定してください)。", en: "Python dependencies installed to .python-packages (set PYTHONPATH=.python-packages when running scripts)." },
  expand_archive_failed: { ja: "Expand-Archive が終了コード ", en: "Expand-Archive failed with code " },
  tar_extract_failed: { ja: "tar 展開が終了コード ", en: "tar extract failed with code " },
  unsupported_archive: { ja: "未対応のアーカイブ形式: ", en: "Unsupported archive: " },
  unsupported_platform: { ja: "未対応のプラットフォーム: ", en: "Unsupported platform: " },
  fetching_node_list: { ja: "Node.js のバージョン一覧を取得中...", en: "Fetching Node.js version list..." },
  no_node_build: { ja: "Node.js のビルドが見つかりません: ", en: "No Node.js build found for " },
  downloading_node: { ja: "Node.js ", en: "Downloading Node.js " },
  download_failed_status: { ja: "ダウンロードに失敗しました: ", en: "Download failed: " },
  extracting: { ja: "展開中...", en: "Extracting..." },
  npm_not_in_extract: { ja: "展開した Node に npm が見つかりません: ", en: "npm not found in extracted Node: " },
  running_npm_temp: { ja: "一時 Node.js で npm install を実行中...", en: "Running npm install with temporary Node.js..." },
  npm_install_failed: { ja: "npm install に失敗しました: ", en: "npm install failed: " },
  installing_node_modules: { ja: "node_modules をインストール中: ", en: "Installing node_modules in: " },
  using_npm_next_to_node: { ja: "node と同じ場所の npm を使用: ", en: "Using npm next to node: " },
  npm_not_found_downloading: { ja: "npm が見つかりません。一時的に Node.js をダウンロードします...", en: "npm not found. Downloading temporary Node.js (includes npm)..." },
  done: { ja: "完了しました。", en: "Done." },
  error_prefix: { ja: "エラー: ", en: "ERROR: " },
  installing_ollama: { ja: "Ollama をインストール中...", en: "Installing Ollama ..." },
  ollama_done: { ja: "Ollama のインストール処理を完了しました。", en: "Ollama install step finished." },
  ollama_script_missing: { ja: "Ollama インストーラーが見つかりません: ", en: "Ollama installer not found: " },
  report_ollama_run: { ja: "  Ollama: インストール実行済み", en: "  Ollama: Install step completed" },
  report_py_label: { ja: "  Python: ", en: "  Python: " },
  ollama_script_exit: { ja: "Ollama インストールスクリプトが終了コード ", en: "Ollama install script exited with code " },
  ollama_pull_gemma: { ja: "Gemma3:12b をダウンロード中 (ollama pull gemma3:12b)...", en: "Pulling Gemma3:12b (ollama pull gemma3:12b)..." },
  ollama_pull_done: { ja: "Gemma3:12b の取得が完了しました。", en: "Gemma3:12b pull completed." },
  ollama_pull_skip: { ja: "Gemma3:12b の取得をスキップしました。後から手動で ollama pull gemma3:12b を実行してください。", en: "Skipped pulling Gemma3:12b. Run 'ollama pull gemma3:12b' manually later." },
  ollama_already_available: { ja: "Ollama は既に利用可能です。Gemma3:12b の取得のみ行います。", en: "Ollama is already available. Pulling Gemma3:12b only." },
};

function t(key) {
  const m = M[key];
  return (m && m[lang]) || (m && m.en) || key;
}

function log(message) {
  console.log("[node-installer] " + message);
}

function fail(message) {
  console.error("[node-installer] " + t("error_prefix") + message);
  process.exit(1);
}

function runNpmInstall(cwd, npmPath) {
  const cmd = npmPath || "npm";
  const result = spawnSync(cmd, ["install"], {
    cwd,
    stdio: "inherit",
    shell: !npmPath,
    windowsHide: isWindows,
  });

  if (result.error) {
    return result.error;
  }
  if (typeof result.status === "number" && result.status !== 0) {
    fail(t("npm_exit") + result.status);
  }
  return null;
}

function findNpmNextToNode() {
  const nodeDir = dirname(process.execPath);
  const npmName = isWindows ? "npm.cmd" : "npm";
  const npmPath = join(nodeDir, npmName);
  if (existsSync(npmPath)) {
    return npmPath;
  }
  return null;
}

const REQUIREMENTS_TXT = "requirements.txt";
const GET_PIP_URL = "https://bootstrap.pypa.io/get-pip.py";
const PYTHON_EMBED_VERSION = "3.12.8";
const PYTHON_PACKAGES_DIR = ".python-packages";

function verifyAndReport(cwd, opts = {}) {
  const { node: reportNode = true, python: reportPython = true, ollama: reportOllama = false } = opts;
  const nodeModulesDir = join(cwd, "node_modules");
  const reqPath = join(cwd, REQUIREMENTS_TXT);
  const pythonTargetDir = join(cwd, PYTHON_PACKAGES_DIR);

  const nodeOk = existsSync(nodeModulesDir);
  let pythonStatus;
  if (!reportPython) {
    pythonStatus = null;
  } else if (!existsSync(reqPath)) {
    pythonStatus = { ok: true, message: t("report_py_skip") };
  } else if (existsSync(pythonTargetDir) && readdirSync(pythonTargetDir).length > 0) {
    pythonStatus = { ok: true, message: t("report_py_ok_target") };
  } else {
    const check = spawnSync("python3", ["-c", "import requests"], {
      cwd,
      shell: true,
      windowsHide: isWindows,
      encoding: "utf8",
    });
    if (process.platform === "win32" && check.status !== 0) {
      const py = spawnSync("python", ["-c", "import requests"], {
        cwd,
        shell: true,
        windowsHide: true,
        encoding: "utf8",
      });
      if (py.status === 0) {
        pythonStatus = { ok: true, message: t("report_py_ok_system") };
      } else {
        pythonStatus = { ok: false, message: t("report_py_ng") + REQUIREMENTS_TXT + t("report_py_ng_suffix") };
      }
    } else {
      pythonStatus =
        check.status === 0
          ? { ok: true, message: t("report_py_ok_system") }
          : { ok: false, message: t("report_py_ng") + REQUIREMENTS_TXT + t("report_py_ng_suffix") };
    }
  }

  log("");
  log(t("report_title"));
  if (reportNode) {
    log(nodeOk ? t("report_node_ok") : t("report_node_ng"));
  }
  if (reportPython && pythonStatus !== null) {
    log(t("report_py_label") + (pythonStatus.ok ? pythonStatus.message : pythonStatus.message));
  }
  if (reportOllama) {
    log(t("report_ollama_run"));
  }
  log(t("report_footer"));
  log("");
}

/** @returns {boolean} true if pip install succeeded */
function runPipInstall(cwd) {
  const reqPath = join(cwd, REQUIREMENTS_TXT);
  if (!existsSync(reqPath)) {
    return true;
  }
  log(t("installing_python_deps") + REQUIREMENTS_TXT + " ...");
  const attempts = isWindows
    ? [["python", "-m", "pip", "install", "-r", REQUIREMENTS_TXT], ["py", "-3", "-m", "pip", "install", "-r", REQUIREMENTS_TXT]]
    : [
        ["python3", "-m", "pip", "install", "-r", REQUIREMENTS_TXT],
        ["python", "-m", "pip", "install", "-r", REQUIREMENTS_TXT],
      ];
  for (const [cmd, ...args] of attempts) {
    const result = spawnSync(cmd, args, {
      cwd,
      stdio: "inherit",
      shell: true,
      windowsHide: isWindows,
    });
    if (result.error) {
      continue;
    }
    if (typeof result.status === "number" && result.status === 0) {
      log(t("python_deps_installed"));
      return true;
    }
  }
  return false;
}

async function downloadPythonAndRunPip(cwd) {
  const reqPath = join(cwd, REQUIREMENTS_TXT);
  if (!existsSync(reqPath)) {
    return;
  }
  if (isWindows) {
    await downloadPythonWindowsAndRunPip(cwd);
    return;
  }
  if (process.platform === "darwin") {
    log(t("python_not_found_brew"));
    const brew = spawnSync("brew", ["install", "python3"], {
      stdio: "inherit",
      shell: true,
    });
    if (brew.status === 0) {
      runPipInstall(cwd);
      return;
    }
  }
  if (process.platform === "linux") {
    log(t("python_not_found_apt"));
    const apt = spawnSync("apt-get", ["install", "-y", "python3", "python3-pip"], {
      stdio: "inherit",
      shell: true,
    });
    if (apt.status === 0) {
      runPipInstall(cwd);
      return;
    }
    const yum = spawnSync("yum", ["install", "-y", "python3", "python3-pip"], {
      stdio: "inherit",
      shell: true,
    });
    if (yum.status === 0) {
      runPipInstall(cwd);
      return;
    }
  }
  log(t("python_install_manual") + REQUIREMENTS_TXT);
}

async function downloadPythonWindowsAndRunPip(cwd) {
  const ar = process.arch;
  const archTag = ar === "arm64" ? "arm64" : "amd64";
  const version = PYTHON_EMBED_VERSION;
  const fileName = `python-${version}-embed-${archTag}.zip`;
  const url = `https://www.python.org/ftp/python/${version}/${fileName}`;

  const tempRoot = mkdtempSync(join(tmpdir(), "python-installer-"));
  const archivePath = join(tempRoot, fileName);

  try {
    log(t("python_downloading") + version + t("python_embed_suffix"));
    const res = await fetch(url);
    if (!res.ok) {
      log(t("download_failed") + res.status + t("install_python_from"));
      return;
    }
    const buf = Buffer.from(await res.arrayBuffer());
    await writeFile(archivePath, buf);

    const extractDir = join(tempRoot, "python");
    await mkdir(extractDir, { recursive: true });
    extractArchive(archivePath, extractDir, "zip");

    const pthFiles = readdirSync(extractDir).filter((f) => f.endsWith("._pth"));
    if (pthFiles.length === 0) {
      log(t("pth_not_found"));
      return;
    }
    const pthPath = join(extractDir, pthFiles[0]);
    const { readFile } = await import("node:fs/promises");
    let pthContent = await readFile(pthPath, "utf8");
    pthContent = pthContent.replace(/#import site/, "import site");
    await writeFile(pthPath, pthContent);

    log(t("installing_pip"));
    const getPipPath = join(tempRoot, "get-pip.py");
    const getPipRes = await fetch(GET_PIP_URL);
    if (!getPipRes.ok) {
      log(t("get_pip_failed"));
      return;
    }
    await writeFile(getPipPath, Buffer.from(await getPipRes.arrayBuffer()));

    const pythonExe = join(extractDir, "python.exe");
    let run = spawnSync(pythonExe, [getPipPath], {
      stdio: "inherit",
      windowsHide: true,
      cwd: tempRoot,
    });
    if (run.status !== 0) {
      log(t("get_pip_run_failed"));
      return;
    }

    const targetDir = join(cwd, ".python-packages");
    await mkdir(targetDir, { recursive: true });
    run = spawnSync(pythonExe, [
      "-m", "pip", "install", "-r", join(cwd, REQUIREMENTS_TXT),
      "--target", targetDir,
    ], {
      stdio: "inherit",
      windowsHide: true,
      cwd,
    });
    if (run.status === 0) {
      log(t("python_deps_to_target"));
    }
  } finally {
    rmSync(tempRoot, { recursive: true, force: true });
  }
}

function extractArchive(archivePath, extractDir, ext) {
  if (isWindows && ext === "zip") {
    const esc = (s) => s.replace(/'/g, "''");
    const script = `Expand-Archive -LiteralPath '${esc(archivePath)}' -DestinationPath '${esc(extractDir)}' -Force`;
    const ps = spawnSync("powershell", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", script], {
      stdio: "inherit",
      windowsHide: true,
    });
    if (ps.status !== 0) {
      fail(t("expand_archive_failed") + ps.status);
    }
    return;
  }
  if (ext === "tar.gz") {
    const tarResult = spawnSync("tar", ["-xzf", archivePath, "-C", extractDir], {
      stdio: "inherit",
    });
    if (tarResult.status !== 0) {
      fail(t("tar_extract_failed") + tarResult.status);
    }
    return;
  }
  if (ext === "tar.xz") {
    const tarResult = spawnSync("tar", ["-xJf", archivePath, "-C", extractDir], {
      stdio: "inherit",
    });
    if (tarResult.status !== 0) {
      fail(t("tar_extract_failed") + tarResult.status);
    }
    return;
  }
  fail(t("unsupported_archive") + ext);
}

async function downloadNodeAndRunNpm() {
  const pl = process.platform;
  const ar = process.arch;
  let osTag, archTag, ext, fileTag;

  if (pl === "win32") {
    osTag = "win";
    archTag = ar === "arm64" ? "arm64" : "x64";
    ext = "zip";
    fileTag = `win-${archTag}-zip`;
  } else if (pl === "darwin") {
    osTag = "darwin";
    archTag = ar === "arm64" ? "arm64" : "x64";
    ext = "tar.gz";
    fileTag = `osx-${archTag}-tar`;
  } else if (pl === "linux") {
    osTag = "linux";
    archTag = ar === "arm64" ? "arm64" : "x64";
    ext = "tar.xz";
    fileTag = `linux-${archTag}`;
  } else {
    fail(t("unsupported_platform") + pl);
  }

  const indexUrl = "https://nodejs.org/dist/index.json";
  log(t("fetching_node_list"));
  const indexBody = await fetch(indexUrl).then((r) => r.json());
  const release = indexBody.find((r) => r.files && r.files.includes(fileTag));
  if (!release) {
    fail(t("no_node_build") + fileTag);
  }
  const version = release.version;
  const baseName = `node-${version}-${osTag}-${archTag}`;
  const fileName = ext === "tar.xz" ? `${baseName}.tar.xz` : `${baseName}.${ext}`;
  const url = `https://nodejs.org/dist/${version}/${fileName}`;

  const tempRoot = mkdtempSync(join(tmpdir(), "node-installer-"));
  const archivePath = join(tempRoot, fileName);

  try {
    log(t("downloading_node") + version + " ...");
    const res = await fetch(url);
    if (!res.ok) {
      fail(t("download_failed_status") + res.status + " " + url);
    }
    const buf = Buffer.from(await res.arrayBuffer());
    await writeFile(archivePath, buf);

    const extractDir = join(tempRoot, "extract");
    await mkdir(extractDir, { recursive: true });

    log(t("extracting"));
    extractArchive(archivePath, extractDir, ext);

    const nodeDir = join(extractDir, baseName);
    const npmCmd = isWindows ? join(nodeDir, "npm.cmd") : join(nodeDir, "bin", "npm");
    if (!existsSync(npmCmd)) {
      fail(t("npm_not_in_extract") + npmCmd);
    }

    log(t("running_npm_temp"));
    const err = runNpmInstall(rootDir, npmCmd);
    if (err) {
      fail(t("npm_install_failed") + err.message);
    }
  } finally {
    rmSync(tempRoot, { recursive: true, force: true });
  }
}

function parseArgs() {
  const argv = process.argv.slice(2);
  let installNode = false;
  let installPython = false;
  let installOllama = false;
  for (const arg of argv) {
    if (arg === "--node") installNode = true;
    else if (arg === "--python") installPython = true;
    else if (arg === "--ollama") installOllama = true;
  }
  if (!installNode && !installPython && !installOllama) {
    installNode = true;
    installPython = true;
  }
  return { installNode, installPython, installOllama };
}

async function runNodeInstall() {
  log(t("installing_node_modules") + rootDir);
  const err = runNpmInstall(rootDir, null);
  if (!err) return;
  if (err.code === "ENOENT" || err.message.includes("spawn npm")) {
    const npmPath = findNpmNextToNode();
    if (npmPath) {
      log(t("using_npm_next_to_node") + npmPath);
      const err2 = runNpmInstall(rootDir, npmPath);
      if (!err2) return;
    }
    log(t("npm_not_found_downloading"));
    await downloadNodeAndRunNpm();
    return;
  }
  fail(t("npm_install_failed") + err.message);
}

async function runPythonInstall() {
  if (runPipInstall(rootDir)) return;
  await downloadPythonAndRunPip(rootDir);
}

function findOllama() {
  const r = spawnSync("ollama", ["--version"], {
    encoding: "utf8",
    shell: true,
    windowsHide: isWindows,
  });
  return !r.error && typeof r.status === "number" && r.status === 0;
}

function runOllamaInstall() {
  const scriptsDir = join(rootDir, "scripts");
  if (isWindows) {
    const ps1 = join(scriptsDir, "install-ollama.ps1");
    if (!existsSync(ps1)) {
      fail(t("ollama_script_missing") + ps1);
    }
    log(t("installing_ollama"));
    const r = spawnSync("powershell", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", ps1], {
      stdio: "inherit",
      windowsHide: true,
      cwd: rootDir,
    });
    if (r.status !== 0) {
      fail(t("ollama_script_exit") + r.status);
    }
  } else {
    const sh = join(scriptsDir, "install-ollama.sh");
    if (!existsSync(sh)) {
      fail(t("ollama_script_missing") + sh);
    }
    log(t("installing_ollama"));
    const r = spawnSync("sh", [sh], {
      stdio: "inherit",
      cwd: rootDir,
    });
    if (r.status !== 0) {
      fail(t("ollama_script_exit") + r.status);
    }
  }
  log(t("ollama_done"));
}

const OLLAMA_GEMMA_MODEL = "gemma3:12b";

async function runOllamaPullGemma() {
  log(t("ollama_pull_gemma"));
  await new Promise((r) => setTimeout(r, 5000));
  const r = spawnSync("ollama", ["pull", OLLAMA_GEMMA_MODEL], {
    stdio: "inherit",
    shell: true,
    windowsHide: isWindows,
  });
  if (r.status === 0) {
    log(t("ollama_pull_done"));
  } else {
    log(t("ollama_pull_skip"));
  }
}

async function main() {
  const { installNode, installPython, installOllama } = parseArgs();

  if (installNode) {
    await runNodeInstall();
  }
  if (installPython) {
    await runPythonInstall();
  }
  if (installOllama) {
    if (findOllama()) {
      log(t("ollama_already_available"));
      await runOllamaPullGemma();
    } else {
      runOllamaInstall();
      await runOllamaPullGemma();
    }
  }
  verifyAndReport(rootDir, { node: installNode, python: installPython, ollama: installOllama });
  log(t("done"));
}

main().catch((e) => {
  console.error("[node-installer] " + t("error_prefix") + e.message);
  process.exit(1);
});
