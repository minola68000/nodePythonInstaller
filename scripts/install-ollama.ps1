# Downloads and runs Ollama installer for Windows.
# https://ollama.com/download
$ErrorActionPreference = "Stop"
$url = "https://ollama.com/download/OllamaSetup.exe"
$tempDir = [System.IO.Path]::GetTempPath()
$exe = Join-Path $tempDir "OllamaSetup.exe"
Write-Host "[install-ollama] Downloading Ollama for Windows..."
Invoke-WebRequest -Uri $url -OutFile $exe -UseBasicParsing
Write-Host "[install-ollama] Running installer..."
Start-Process -FilePath $exe -Wait
Write-Host "[install-ollama] Done."
