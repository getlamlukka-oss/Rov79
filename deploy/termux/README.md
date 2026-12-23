# One person on an Android phone (Termux)

The console, the queue backend and its mock run on the phone. You open the console in the phone's
browser at `http://127.0.0.1:8443`, with no website login. Nothing else can reach it: Caddy
listens on `127.0.0.1` only.

**The backend only talks to its local mock.** Points, quotas and rewards are mock data. Never
import a real game token or type a real password here. It would not reach the real service. It
would only sit on the phone in plain text.

How the login goes away: `start.sh` makes one ordinary backend account (`phone`) with a random
password nobody keeps. It issues a 30-day API token for that account, and Caddy adds the token to
every request. A fresh token is issued on every run.

## Once

Paste one line at a time and wait for the prompt before the next. Lines pasted while `pkg`,
`npm` or `gh auth login` is running are swallowed, or taken as answers to their questions.

```bash
pkg update && pkg install -y nodejs-lts npm caddy git gh
git clone https://github.com/getlamlukka-oss/Rov79 ~/rov79
cd ~/rov79 && npm ci --ignore-scripts && npm run build
gh auth login                      # GitHub.com, HTTPS, set up gh as the Git credential helper
```

Then clone the queue backend into `~/rov79-queue`.

In Android's settings, let Termux run in the background and turn off battery optimisation for it.
Lock its card in the recent-apps screen too. Otherwise Android stops it once you switch to the
browser, and the console shows `ไม่สามารถเชื่อมต่อ API`. Android 12 and later can also stop
programs that Termux started while Termux is in the background. If your phone has Developer
options › Disable child process restrictions, turn it on.

## Start

```bash
bash ~/rov79/deploy/termux/start.sh
```

It should print `Ready`. Open `http://127.0.0.1:8443`, and turn off the Demo switch once; the
browser remembers it. Run the script again after a reboot, or whenever the console shows
`ไม่สามารถเชื่อมต่อ API`. An open console retries every 5 seconds, and at once when you switch
back to it, so it reconnects without a reload. Logs are in `~/logs`.

To see whether Android stopped it, run this after coming back from the browser:
`pgrep -l 'node|caddy'`. It should list two `node` and one `caddy`.

Stop: `pkill -f mock-upstream.js; pkill -f 'node server.js'; pkill caddy; termux-wake-unlock`.

Update: `cd ~/rov79 && git pull && npm ci --ignore-scripts && npm run build`, then start again.

## Pitfalls

- **Other apps on this phone** can reach `127.0.0.1:8443` and act as the account. With mock data
  that costs nothing, which is one more reason never to import a real token.
- **Keep `default_bind 127.0.0.1` and `admin off`** in `Caddyfile`. Without the first, devices
  on the same Wi-Fi reach the backend. Without the second, any app on the phone can rewrite
  Caddy's config through its admin API.
- **The console's log-out button** revokes the token. Run `start.sh` again to get a new one.
- **`gh auth login` stores its GitHub token in plain text** in `~/.config/gh/hosts.yml`, with
  access to all your repositories. If the phone is lost, revoke "GitHub CLI" under GitHub's
  Settings › Applications.
