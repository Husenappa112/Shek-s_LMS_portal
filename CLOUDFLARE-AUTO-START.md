# SHEK'sLMS — Automatic Cloudflare Quick Tunnel Service Guide

This document describes the automated background execution, monitoring, and Windows Task Scheduler lifecycle management for Cloudflare Quick Tunnel in **SHEK'sLMS**.

---

## 1. System Architecture

```
[ Public Users Anywhere Worldwide ]
              │
              ▼ (Encrypted HTTPS on *.trycloudflare.com)
  [ Cloudflare Global Edge Network ]
              │
              ▼ (Secure Tunnel Protocol via cloudflared.exe)
  [ Windows Host: cloudflared Background Process ]
              │
              ▼ (Decrypted HTTP on http://localhost:8080)
  [ Docker Nginx Edge Gateway (sheks_lms_nginx) ]
        │                             │
        ▼ (/api/*)                    ▼ (/*)
[ Express API (backend:5001) ]   [ React SPA (frontend:80) ]
        │
        ▼ (mongodb:27017)
  [ MongoDB (sheks_lms_db) ]
```

---

## 2. Prerequisites & Detection

The background launcher automatically searches for `cloudflared.exe` in the following locations:
1. `C:\Program Files (x86)\cloudflared\cloudflared.exe` (Default installation)
2. `C:\Program Files\cloudflared\cloudflared.exe`
3. `%LOCALAPPDATA%\Programs\cloudflared\cloudflared.exe`
4. Windows system `PATH`

* **Cloudflared Version:** `2026.10.7`
* **Local Ingress Target:** `http://localhost:8080`
* **API Health Check Endpoint:** `http://localhost:8080/api/health`

---

## 3. Scripts Overview

All scripts are located in the `scripts/` directory with both PowerShell (`.ps1`) and double-clickable Windows Batch (`.bat`) wrappers:

| Script (PowerShell) | Script (Batch) | Purpose |
| :--- | :--- | :--- |
| `scripts/start-cloudflare-background.ps1` | — | Core background engine: waits for API health, launches hidden `cloudflared`, extracts URL, writes `public-url.txt`, prevents duplicates. |
| `scripts/start-tunnel.ps1` | `scripts/start-tunnel.bat` | Starts the managed background tunnel and prints the public URL. |
| `scripts/stop-tunnel.ps1` | `scripts/stop-tunnel.bat` | Safely stops ONLY `cloudflared`. **Never touches Docker or MongoDB.** |
| `scripts/status-tunnel.ps1` | `scripts/status-tunnel.bat` | Comprehensive status check: Docker, MongoDB, Backend, Nginx, cloudflared PID/uptime, and live public HTTPS latency. |
| `scripts/register-task.ps1` | `scripts/register-task.bat` | Registers `SHEKsLMS-Cloudflare-QuickTunnel` in Windows Task Scheduler. |
| `scripts/unregister-task.ps1` | `scripts/unregister-task.bat` | Removes the scheduled task from Windows Task Scheduler. |

---

## 4. Automatic Startup via Windows Task Scheduler

### Task Specification
* **Task Name:** `SHEKsLMS-Cloudflare-QuickTunnel`
* **Trigger:** When current user logs on to Windows (`AtLogOn`)
* **Execution:** `powershell.exe -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File "scripts\start-cloudflare-background.ps1"`
* **Permissions:** Standard user privileges (least privilege, no UAC prompts)
* **Failure Recovery:** Automatically restarts every 1 minute on failure (up to 3 attempts)
* **API Protection:** Automatically polls `http://localhost:8080/api/health` and delays tunnel creation until the local LMS stack is fully online.

### To Register the Task
Run from PowerShell:
```powershell
.\scripts\register-task.ps1
```
Or double-click `scripts\register-task.bat`.

### To Remove the Task
Run from PowerShell:
```powershell
.\scripts\unregister-task.ps1
```
Or double-click `scripts\unregister-task.bat`.

---

## 5. Management Commands

### Start the Background Tunnel
```powershell
.\scripts\start-tunnel.ps1
```
*If a tunnel is already running, it reports the existing URL and avoids duplicate processes. To force restart, pass `-Force`.*

### Check System & Tunnel Status
```powershell
.\scripts\status-tunnel.ps1
```
Reports:
1. Docker Engine availability.
2. Local gateway (port 8080 listening).
3. Express Backend API health.
4. MongoDB database connectivity.
5. `cloudflared` process status (PID, memory, uptime).
6. Live public URL reachability and latency test.
7. Latest log locations and recent log entries.

### Stop the Background Tunnel
```powershell
.\scripts\stop-tunnel.ps1
```
*Stops only the background tunnel process. MongoDB data and Docker containers remain running untouched.*

---

## 6. Logs & Output Files

* **`public-url.txt`**: Stored in the project root. Contains the currently active `https://*.trycloudflare.com` URL.
* **`logs/cloudflared.log`**: Standard cloudflared runtime logs, connection metrics, and HTTP tunnel requests.
* **`logs/launcher.log`**: Timestamped execution log of health checks, process spawning, and URL capture.
* **`logs/cloudflared.pid`**: Tracks the process ID of the managed background instance.

---

## 7. Cloudflare Quick Tunnel Behavior & Limitations

1. **Ephemeral URLs:** Free Cloudflare Quick Tunnels generate a new random domain (`https://xxxx-yyyy-zzzz.trycloudflare.com`) each time the tunnel process restarts. The new URL is always updated automatically in `public-url.txt`.
2. **DNS Propagation:** When a new tunnel starts, Cloudflare DNS records propagate globally in 3 to 10 seconds.
3. **No Domain Ownership Required:** Quick tunnels do not require owning a custom domain, API keys, or paid subscriptions.
4. **Permanent Domain (Optional):** If a fixed domain is needed in the future, Cloudflare Named Tunnels (`cloudflared tunnel create`) can be mapped to a custom domain using a free Cloudflare account.
