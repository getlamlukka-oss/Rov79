#!/data/data/com.termux/files/usr/bin/bash
# Rov79 for one person on this phone: the mock upstream, the queue backend and Caddy, with no
# website login. Run it again after a reboot, or after Android stopped Termux. Then open
# http://127.0.0.1:8443 in the phone's browser.
#
#   ROV79       built console checkout       default ~/rov79
#   QUEUE       backend checkout             default ~/rov79-queue
#   ROV79_USER  backend account to act as    default phone (created on first run, normal user)
#   LOGS        log directory                default ~/logs
set -u
ROV79=${ROV79:-$HOME/rov79}
QUEUE=${QUEUE:-$HOME/rov79-queue}
ROV79_USER=${ROV79_USER:-phone}
LOGS=${LOGS:-$HOME/logs}

[ -f "$ROV79/dist/index.html" ] || { echo "No build in $ROV79/dist: run 'npm run build' in $ROV79"; exit 1; }
[ -f "$QUEUE/server.js" ] || { echo "No backend in $QUEUE"; exit 1; }

command -v termux-wake-lock > /dev/null && termux-wake-lock
pkill -f mock-upstream.js; pkill -f 'node server.js'; pkill -x caddy
# Wait for the old processes to exit: on SIGTERM the server gives running jobs up to 8 seconds.
# A new server started meanwhile would fail, and the old one would answer the check below.
for _ in $(seq 24); do
  pgrep -f 'node server.js|mock-upstream.js' > /dev/null || pgrep -x caddy > /dev/null || break
  sleep 0.5
done
pkill -9 -f 'node server.js|mock-upstream.js'; pkill -9 -x caddy
mkdir -p "$LOGS"
cd "$QUEUE" || exit 1

nohup node mock-upstream.js > "$LOGS/mock.log" 2>&1 &
ROV_ACADEMY_BASE_URL=http://127.0.0.1:9999/mock nohup node server.js > "$LOGS/backend.log" 2>&1 &
sleep 2

# The account Caddy acts as. Nobody ever types its password, so it is random and not kept.
# Each run issues a fresh 30-day token.
token() { node scripts/user.js token "$ROV79_USER" 2> /dev/null; }
if ! QUEUE_TOKEN=$(token); then
  head -c 32 /dev/urandom | base64 | node scripts/user.js create "$ROV79_USER" > /dev/null 2>&1
  QUEUE_TOKEN=$(token) || { echo "Could not get a token for $ROV79_USER; see $LOGS/backend.log"; exit 1; }
fi

QUEUE_TOKEN=$QUEUE_TOKEN ROV79_DIST=$ROV79/dist \
  nohup caddy run --config "$ROV79/deploy/termux/Caddyfile" > "$LOGS/caddy.log" 2>&1 &
unset QUEUE_TOKEN
sleep 3

# A request that needs a signed-in account: 200 means Caddy's token works.
code=$(curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1:8443/api/jobs)
case $code in
  200) echo "Ready: open http://127.0.0.1:8443" ;;
  401) echo "The backend refused the token: see $LOGS/backend.log" ;;
  502) echo "Backend not running: see $LOGS/backend.log" ;;
  000) echo "Caddy not running: see $LOGS/caddy.log" ;;
  *) echo "Unexpected answer $code: see $LOGS/" ;;
esac
