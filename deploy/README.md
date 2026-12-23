# Deploying the console

One HTTPS origin serves the built console and forwards `/api/*` to the queue backend. Everything
except Caddy listens on loopback only.

```
browser ──443──▶ Caddy ──┬─ /srv/rov79/dist          built console (static)
                         └─ /api/* ─▶ 127.0.0.1:8080  rov79-queue.service       (queue backend)
                                          └─▶ 127.0.0.1:9999  rov79-queue-mock.service  (mock upstream)
```

**The backend only ever talks to the local mock.** It refuses any upstream address that is not
loopback, by design, so the points, quotas and rewards the console shows are mock data. This setup
deploys that sandbox; it does not reach the real service.

This is the server setup. For one person on an Android phone, with no website login, see
[`termux/README.md`](termux/README.md).

| File | Installed as |
|---|---|
| `Caddyfile` | imported from `/etc/caddy/Caddyfile` (it imports `caddy/site.caddy`, so keep the checkout in place) |
| `systemd/caddy-rov79.conf` | `/etc/systemd/system/caddy.service.d/rov79.conf` |
| `systemd/rov79-queue.service` | `/etc/systemd/system/rov79-queue.service` |
| `systemd/rov79-queue-mock.service` | `/etc/systemd/system/rov79-queue-mock.service` |
| `systemd/queue.env.example` | `/etc/rov79/queue.env` |

## Requirements

- Linux with systemd.
- Node.js 22.19 or newer at `/usr/bin/node` (NodeSource packages put it there). Distribution
  packages are often too old. If yours lives elsewhere, change `ExecStart` in both units.
- Caddy 2.8 or newer from the [official packages](https://caddyserver.com/docs/install), which
  ship `caddy.service` running as the `caddy` user.
- A DNS name pointing at the server, with ports 80 and 443 open. Port 80 is needed for the
  certificate challenge and the HTTPS redirect. Do not open 8080 or 9999.

The examples use `queue.example.com`; replace it everywhere.

## 1. Console

Build as your own user, not root. Install scripts are skipped; the build doesn't need them.

```bash
sudo install -d -o "$USER" /srv/rov79
git clone https://github.com/getlamlukka-oss/Rov79 /srv/rov79
cd /srv/rov79
npm ci --ignore-scripts
npm run build                      # writes /srv/rov79/dist
```

Caddy reads `dist/` as the `caddy` user, so it must be world-readable. A normal umask (022) gives
that. Don't put it under `/root` or a home directory with mode 700.

## 2. Queue backend

Put the backend's code at `/srv/rov79-queue`, owned by root. The service user owns only the
state directories, so a compromised backend can't change its own code.

```bash
sudo useradd --system --no-create-home --shell /usr/sbin/nologin rov79-queue
sudo install -d -o rov79-queue -g rov79-queue -m 700 /srv/rov79-queue/data \
  /srv/rov79-queue/json /srv/rov79-queue/json/sessions
sudo install -d -m 755 /etc/rov79
sudo install -m 600 /srv/rov79/deploy/systemd/queue.env.example /etc/rov79/queue.env
sudoedit /etc/rov79/queue.env      # set PUBLIC_ORIGIN=https://queue.example.com
```

`json/` keeps the backend's config files; they stay readable after the `chown`.

```bash
sudo install -m 644 /srv/rov79/deploy/systemd/rov79-queue.service \
  /srv/rov79/deploy/systemd/rov79-queue-mock.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable --now rov79-queue-mock rov79-queue
```

## 3. First account

Sign-up is closed. Create an admin from the shell, **as the service user**. Run as root, it can
leave root-owned database files that the service can't open. The password is read from a prompt,
never from the command line.

```bash
cd /srv/rov79-queue
sudo -u rov79-queue /usr/bin/node scripts/user.js create admin --admin
```

The same script has `password <name>` and `list`.

## 4. Caddy

```bash
echo 'import /srv/rov79/deploy/Caddyfile' | sudo tee /etc/caddy/Caddyfile
sudo install -D -m 644 /srv/rov79/deploy/systemd/caddy-rov79.conf \
  /etc/systemd/system/caddy.service.d/rov79.conf
sudoedit /etc/systemd/system/caddy.service.d/rov79.conf    # set SITE_ADDRESS
sudo systemctl daemon-reload
sudo systemctl restart caddy
```

If `SITE_ADDRESS` or `ROV79_DIST` is missing, Caddy refuses the config instead of serving
something else.

## 5. Check

```bash
curl -sI https://queue.example.com/ | grep -iE '^(content-security-policy|strict-transport-security|server):'
#   content-security-policy and strict-transport-security present, no server line
curl -s -o /dev/null -w '%{http_code}\n' https://queue.example.com/api/
#   401: the backend answers (it wants a sign-in). 502: the backend is down.
systemctl --no-pager status rov79-queue rov79-queue-mock caddy
```

Then open the site and sign in with the account from step 3.

Logs: `journalctl -u rov79-queue -u rov79-queue-mock -u caddy -f`.

## Updating

Console: `npm run build` empties `dist/` first, so build next to it and swap.

```bash
cd /srv/rov79 && git pull && npm ci --ignore-scripts
npx vite build --outDir dist.new --emptyOutDir
rm -rf dist.old && mv dist dist.old && mv dist.new dist
```

Backend: update the code under `/srv/rov79-queue`, then run `sudo systemctl restart rov79-queue`.
Running jobs get 8 seconds to finish. Restarting the mock resets its quotas and points.

Caddy: after editing the Caddyfile, run `sudo systemctl reload caddy`. A bare `caddy reload` from a
shell lacks the drop-in's environment, and Caddy refuses it. After editing the drop-in, run
`sudo systemctl daemon-reload && sudo systemctl restart caddy`: a reload keeps the old environment.

## Backups

`/srv/rov79-queue/data` holds the accounts database. `/srv/rov79-queue/json` holds the job history
and the upstream tokens people imported. Encrypt backups of both, because those tokens are
credentials.

## Pitfalls

- **`PUBLIC_ORIGIN`**: it must be the exact origin (`https://queue.example.com`, no trailing
  slash) or the backend won't start. If it is unset, the backend refuses every request from the
  site.
- **`DATA_DIR`**: leave it unset. The account script honours it and the server doesn't, so
  accounts would go to a database the server never reads.
- **A CDN or another proxy in front of Caddy**: the backend takes the client IP from the last
  `X-Forwarded-For` entry, which would then be the CDN's address for everyone, and per-IP limits
  would lump all users together. Configure Caddy's `trusted_proxies` first.
- **No CSP in development**: `npm run dev` sends no headers. Test any new script, style or
  external resource through Caddy, or it breaks only in production.
- **Hardening in the units**: the units restrict the filesystem, system calls and network
  (loopback only). If a backend change needs more, the journal shows `EPERM` or a blocked
  address. Loosen only that one setting.
