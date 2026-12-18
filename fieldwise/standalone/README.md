[README.md](https://github.com/user-attachments/files/33903711/README.md)
# Fieldwise AI — installable beta (PWA)

## What is included
- Installable PWA (iPhone Safari Add to Home Screen; Android Chrome Install; Windows/macOS Chrome/Edge Install)
- Existing electrical inspection forms, draft/save/print to PDF (reports saved in each device's browser only)
- Password-based accounts on the **specific server you operate**, SQLite user store
- User-specific PDF, DOCX, TXT, JPG and PNG document upload (up to 10 MB/file, 15 files/account)
- Text extraction + selected preview images (PDF pages 1–2 only); max 35 text pages, excerpts truncated at conversation time
- AI troubleshooting grounded in selected files; conversational investigations
- OpenAI API key can be set by administrator as environment variable, or users can enter their own key after login (stored in server RAM only while session active; not saved to browser/SQLite)

## Run locally

Install Python 3.10+ on Windows, macOS or Linux, open terminal in this folder:

```bash
python -m pip install -r requirements.txt
python server.py
```

Then open http://localhost:8000 on the computer. Go to **Settings → Create account** (password min 10 characters), then add an API key if administrator hasn't configured one.

For a shared server key, use environment variable `OPENAI_API_KEY`. Optional `OPENAI_MODEL` (default `gpt-4.1-mini`). Your ChatGPT Plus subscription **does not** include API usage; API billing is separate.

## Install on phones/PCs
PWA installation requires a **public HTTPS web address** (or localhost for development). To use it from anywhere without keeping a PC on, deploy the folder to a Python-capable web host with persistent storage and HTTPS, then open that address.

- **iPhone:** Safari → Share → Add to Home Screen → Add.
- **Android:** Chrome → ⋮ → Install app / Add to Home Screen.
- **Windows/macOS:** Chrome or Edge → install icon in address bar.

The app installs as a home-screen/desktop web app, not a native IPA/APK or app-store app. UI/report editing works offline after visiting once; **accounts, uploads, and AI require an online server**.

## Privacy and deployment constraints
This is a testable beta, **not security-audited production SaaS**. Before accepting external client documents or launching publicly, add durable session management and login rate limiting, CSRF defenses, HTTPS-only secure cookies (`COOKIE_SECURE=1`), persistent encrypted secrets, backups, data retention/deletion processes, admin controls, abuse quotas, deployment monitoring, and reviewed tenant isolation. Currently sessions exist only in server RAM, and restart signs users out. User uploads contain extracted text and preview images in `fieldwise.sqlite3` on the server; chat and inspection reports remain only in browser localStorage, not synchronized across devices. App does not verify users' real identity or engineering qualifications. Never upload confidential plant drawings without authorization.

**IMPORTANT:** The PWA service worker caches UI assets, not credentials or private documents. Do not deploy bare Python server directly on open internet; use a hardened reverse proxy/service and enable TLS. The built-in `http.server` is for prototypes.

## Visual PDF limitation
PDF drawings often need page-by-page interpretation. The app analyzes extracted PDF text from up to 35 pages (context truncated before each prompt), plus **visual previews of the first 2 pages only**. To troubleshoot a schematic on page 55, upload a JPG/PNG screenshot of that page as an additional reference. No OCR or automatic full drawing connectivity tracing is claimed.

## Engineering safety
The model can be wrong. It will not issue authorization to energize equipment, bypass protections, or claim a verified safe condition. Follow site PTW/LOTO and approved diagrams/procedures; a qualified human must review all recommendations.

## Test on iPhone via Render Free (NOT for production)
1. Upload the **contents of this folder** (not the ZIP) to a private GitHub repository, preserving the top-level file names.
2. Go to https://dashboard.render.com/ and connect your GitHub account to Render.
3. Select **New > Web Service**, choose that repository and branch `main`.
4. Set Runtime `Python 3`, Build Command `pip install -r requirements.txt`, Start Command `python server.py`, Instance type `Free` and set env var `COOKIE_SECURE=1`. If you deploy via render.yaml Blueprint, the fields are preconfigured.
5. Click **Deploy Web Service** and wait for status Live. Render gives an HTTPS URL `https://<service-name>.onrender.com`.
6. Open that URL in Safari on your iPhone, use Settings to create an account and add an OpenAI API key for AI troubleshooting, then Share > Add to Home Screen.
7. DO NOT upload real confidential company/site documents to the free trial. Files and users are stored on ephemeral local SQLite; all may disappear after Render spins down (15 minutes idle), restarts or deploys. Users must register again after data loss. Use redacted synthetic drawings only.
8. The project is an engineering troubleshooting assistant, not a machine controller. Site safety and PTW/LOTO procedures govern all field actions.

Note: Render Free hosting can cost $0, but **OpenAI API usage is separately billed**. Do not expose API keys in GitHub; enter them only inside the app over HTTPS, or configure a secret environment variable in Render privately.
