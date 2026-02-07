# node-modules-bootstrap

Node（node_modules）・Python（requirements.txt）・Ollama を、必要に応じて選択してインストールするスクリプトです。Node/Python は「あれば使う・なければ入れる」で自動対応します。  
Installs Node (node_modules), Python (requirements.txt), and Ollama by choice. Node/Python use existing tools when available and bootstrap when not.

---

## 日本語

### 概要

- **Node**: `npm install` で `node_modules` を用意します。npm が無い場合は一時的に Node.js を取得して実行します。
- **Python**: `requirements.txt` があれば `pip install -r requirements.txt` を実行します。Python が無い場合は Windows では一時 Python を取得、macOS/Linux では brew / apt / yum を試します。
- **Ollama**: プロジェクト内の `scripts/install-ollama.sh`（macOS/Linux）または `scripts/install-ollama.ps1`（Windows）を実行し、公式手順で Ollama をインストールします。続けて `ollama pull gemma3:12b` で Gemma3:12b モデルを取得します。
- 実行後、インストール結果をレポートで表示します。
- 表示言語は環境変数（`LANG` など）または `NODE_INSTALLER_LANG=ja` / `en` で切り替わります。

### 必要なもの

- **Node.js**: スクリプト自体を動かすために必要です。npm が無くても、スクリプトが一時的に Node を取得します。
- **Python**: 不要（Python 依存を入れる場合のみ、スクリプトが自動取得を試みます）。

### 使い方

#### Windows

1. このリポジトリをクローン（または ZIP 展開）し、そのフォルダで作業します。
2. `install.bat` をダブルクリックするか、コマンドプロンプトで `install.bat` を実行します。
3. **Node のみ / Python のみ / Ollama のみ** にしたい場合は、`install.bat` を編集します。
   - 両方（Node+Python）: そのまま（1行目の `node ...` が実行されます）。
   - Node のみ: 1行目の `node ...` を `REM` で止め、`REM node "%~dp0node-installer.mjs" --node` の **REM を外す**。
   - Python のみ: 1行目を `REM` で止め、`REM node "%~dp0node-installer.mjs" --python` の **REM を外す**。
   - Ollama のみ: 1行目を `REM` で止め、`REM node "%~dp0node-installer.mjs" --ollama` の **REM を外す**。

#### macOS / Linux

1. このリポジトリをクローンし、そのディレクトリに移動します。
2. （初回のみ）`chmod +x install.sh`
3. `./install.sh` を実行します。
4. **Node のみ / Python のみ / Ollama のみ** にしたい場合は、`install.sh` を編集します。
   - 両方（Node+Python）: そのまま（`exec node ... node-installer.mjs` が実行されます）。
   - Node のみ: その行をコメントアウトし、`# exec node ... --node` の **`#` を外す**。
   - Python のみ: その行をコメントアウトし、`# exec node ... --python` の **`#` を外す**。
   - Ollama のみ: その行をコメントアウトし、`# exec node ... --ollama` の **`#` を外す**。

#### オプション（直接 node を叩く場合）

```bash
node node-installer.mjs           # 両方（Node + Python）
node node-installer.mjs --node    # Node (node_modules) のみ
node node-installer.mjs --python  # Python (requirements.txt) のみ
node node-installer.mjs --ollama  # Ollama のみ
```

### 動き

1. **Node (node_modules)**  
   - まず PATH の `npm` で `npm install` を実行。  
   - 見つからなければ、実行中の `node` と同じ場所の `npm` を使用。  
   - それでも無ければ、nodejs.org から一時的に Node（npm 同梱）を取得し、`npm install` を実行してから一時ファイルを削除します。
2. **Python (requirements.txt)**  
   - `requirements.txt` が無い場合は何もしません。  
   - ある場合、`python` / `python3` / `py -3` などで `pip install -r requirements.txt` を試します。  
   - 成功しなければ、Windows では一時的に Python（埋め込み版）を取得して pip を入れ、`--target .python-packages` でインストール。macOS では `brew install python3`、Linux では `apt-get` / `yum` を試します。
3. **Ollama**  
   - `--ollama` 指定時、プロジェクト内の `scripts/install-ollama.sh`（Unix）または `scripts/install-ollama.ps1`（Windows）を実行します。Unix は公式 `curl -fsSL https://ollama.com/install.sh | sh` を実行、Windows は OllamaSetup.exe を取得して実行します。インストール後、約 5 秒待ってから `ollama pull gemma3:12b` で Gemma3:12b モデルを取得します。`ollama` がまだ使えない場合はメッセージを出し、手動で `ollama pull gemma3:12b` を実行してください。
4. **レポート**  
   - 最後に「Node (node_modules): OK / 要確認」「Python: OK / 不要 / 要確認」、および `--ollama` 実行時は「Ollama: インストール実行済み」を表示します。指定した項目のみ表示されます。

### 表示言語

- 環境変数 `LANG` / `LC_ALL` / `LANGUAGE` が `ja` で始まる → 日本語。
- それ以外 → 英語。
- 強制: `NODE_INSTALLER_LANG=ja` または `NODE_INSTALLER_LANG=en` を設定。

### 主なファイル

| ファイル | 説明 |
|----------|------|
| `install.bat` | Windows 用ラッパー。実行すると node-installer.mjs が動く。 |
| `install.sh` | macOS/Linux 用ラッパー。 |
| `node-installer.mjs` | 本体。Node / Python / Ollama のインストールとレポート。 |
| `scripts/install-ollama.sh` | Ollama 用（macOS/Linux）。公式 install.sh を実行。 |
| `scripts/install-ollama.ps1` | Ollama 用（Windows）。OllamaSetup.exe を取得して実行。 |
| `package.json` | npm 用。`npm install` で node_modules が作られる。 |
| `requirements.txt` | Python 用。中身に応じて pip でインストールされる。 |

---

## English

### Overview

- **Node**: Runs `npm install` to create `node_modules`. If npm is not available, the script downloads a temporary Node.js and runs npm.
- **Python**: If `requirements.txt` exists, runs `pip install -r requirements.txt`. If Python is missing, on Windows the script fetches a temporary Python; on macOS/Linux it tries brew / apt / yum.
- **Ollama**: Runs the project’s `scripts/install-ollama.sh` (macOS/Linux) or `scripts/install-ollama.ps1` (Windows) to install Ollama, then runs `ollama pull gemma3:12b` to fetch the Gemma3:12b model.
- After running, it prints an installation report.
- Message language follows environment variables (`LANG`, etc.) or `NODE_INSTALLER_LANG=ja` / `en`.

### Requirements

- **Node.js**: Required to run the script. If npm is missing, the script will fetch Node temporarily.
- **Python**: Not required (the script will try to obtain or use Python when installing Python dependencies).

### Usage

#### Windows

1. Clone (or unzip) this repo and work from that folder.
2. Double-click `install.bat` or run `install.bat` from a command prompt.
3. To install **only Node**, **only Python**, or **only Ollama**, edit `install.bat`:
   - Both (Node+Python): leave as-is (the first `node ...` line runs).
   - Node only: comment out the first line with `REM`, and **remove `REM`** from `REM node "%~dp0node-installer.mjs" --node`.
   - Python only: comment out the first line and **remove `REM`** from `REM node "%~dp0node-installer.mjs" --python`.
   - Ollama only: comment out the first line and **remove `REM`** from `REM node "%~dp0node-installer.mjs" --ollama`.

#### macOS / Linux

1. Clone this repo and `cd` into its directory.
2. (Once) `chmod +x install.sh`
3. Run `./install.sh`.
4. To install **only Node**, **only Python**, or **only Ollama**, edit `install.sh`:
   - Both (Node+Python): leave as-is (`exec node ... node-installer.mjs` runs).
   - Node only: comment out that line and **remove `#`** from `# exec node ... --node`.
   - Python only: comment out that line and **remove `#`** from `# exec node ... --python`.
   - Ollama only: comment out that line and **remove `#`** from `# exec node ... --ollama`.

#### Options (when calling node directly)

```bash
node node-installer.mjs           # Both (Node + Python)
node node-installer.mjs --node    # Node (node_modules) only
node node-installer.mjs --python  # Python (requirements.txt) only
node node-installer.mjs --ollama  # Ollama only
```

### Behavior

1. **Node (node_modules)**  
   - Tries `npm install` using `npm` from PATH.  
   - If not found, uses `npm` next to the running `node` executable.  
   - If still missing, downloads a temporary Node (with npm) from nodejs.org, runs `npm install`, then removes the temporary files.
2. **Python (requirements.txt)**  
   - If `requirements.txt` is absent, does nothing.  
   - If present, tries `pip install -r requirements.txt` with `python` / `python3` / `py -3` etc.  
   - On failure, on Windows it fetches a temporary embeddable Python, installs pip, and runs pip with `--target .python-packages`. On macOS it tries `brew install python3`; on Linux, `apt-get` or `yum`.
3. **Ollama**  
   - When `--ollama` is passed, runs the project’s install script (see above), then after a short wait runs `ollama pull gemma3:12b` to fetch the Gemma3:12b model. If `ollama` is not available yet, a message suggests running `ollama pull gemma3:12b` manually later.
4. **Report**  
   - At the end it prints "Node (node_modules): OK / Check required", "Python: OK / N/A / Check required", and when `--ollama` was run, "Ollama: Install step completed". Only the requested items are shown.

### Language

- If `LANG` / `LC_ALL` / `LANGUAGE` starts with `ja`, messages are in Japanese.
- Otherwise, messages are in English.
- Override: set `NODE_INSTALLER_LANG=ja` or `NODE_INSTALLER_LANG=en`.

### Main files

| File | Description |
|------|-------------|
| `install.bat` | Windows launcher. Runs node-installer.mjs. |
| `install.sh` | macOS/Linux launcher. |
| `node-installer.mjs` | Main script. Installs Node / Python / Ollama and prints the report. |
| `scripts/install-ollama.sh` | Ollama installer (macOS/Linux). Runs official install.sh. |
| `scripts/install-ollama.ps1` | Ollama installer (Windows). Downloads and runs OllamaSetup.exe. |
| `package.json` | For npm. `npm install` populates node_modules. |
| `requirements.txt` | For Python. Packages listed here are installed by pip. |
