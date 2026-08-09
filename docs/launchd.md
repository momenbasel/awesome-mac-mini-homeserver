# launchd recipes for a 24/7 Mac mini

launchd is the reason a Mac mini makes a good server. Anything you can run in a terminal can survive reboots, crashes, and sleep with a 20-line plist. No systemd, no pm2, no screen sessions you forget about.

## Agents vs daemons

| | LaunchAgent | LaunchDaemon |
|---|---|---|
| Location | `~/Library/LaunchAgents/` | `/Library/LaunchDaemons/` |
| Runs as | Your user, after login | root (or `UserName`), at boot |
| GUI access | Yes | No |
| Needs auto-login | Yes | No |

Rule of thumb: use a LaunchAgent for anything that touches your user session (Ollama models in your home dir, Claude Code, Docker via OrbStack) and enable auto-login so agents start after a power cut. Use a LaunchDaemon only for things that must run before login (Tailscale does this itself).

## Recipe 1: keep a service alive forever

`~/Library/LaunchAgents/com.local.uptime-kuma.plist` - restarts on crash, starts at login:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <key>Label</key>
    <string>com.local.uptime-kuma</string>
    <key>ProgramArguments</key>
    <array>
        <string>/opt/homebrew/bin/docker</string>
        <string>compose</string>
        <string>-f</string>
        <string>/Users/YOU/.awesome-mac-mini/selfhosted/compose.yml</string>
        <string>up</string>
    </array>
    <key>RunAtLoad</key>
    <true/>
    <key>KeepAlive</key>
    <true/>
    <key>StandardOutPath</key>
    <string>/tmp/uptime-kuma.log</string>
    <key>StandardErrorPath</key>
    <string>/tmp/uptime-kuma.err</string>
</dict>
</plist>
```

## Recipe 2: scheduled agent worker

Run Claude Code every morning at 08:00 and push the result to ntfy:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <key>Label</key>
    <string>com.local.claude-morning</string>
    <key>ProgramArguments</key>
    <array>
        <string>/bin/zsh</string>
        <string>-lc</string>
        <string>claude -p "summarize yesterday's git log across ~/Projects" | curl -s -d @- ntfy.sh/my-mini-reports</string>
    </array>
    <key>StartCalendarInterval</key>
    <dict>
        <key>Hour</key>
        <integer>8</integer>
        <key>Minute</key>
        <integer>0</integer>
    </dict>
    <key>StandardOutPath</key>
    <string>/tmp/claude-morning.log</string>
    <key>StandardErrorPath</key>
    <string>/tmp/claude-morning.err</string>
</dict>
</plist>
```

`zsh -lc` matters: it loads your login shell so `claude`, `brew` paths, and API keys from `~/.zshrc` exist. Bare launchd jobs get an almost empty PATH.

## Recipe 3: run something every N minutes

Swap `StartCalendarInterval` for:

```xml
    <key>StartInterval</key>
    <integer>900</integer>
```

900 seconds = every 15 minutes. launchd coalesces missed runs after sleep instead of stacking them, which is why it beats cron on a machine that might nap.

## Loading, unloading, debugging

Modern syntax (Ventura and later):

```bash
# load and start
launchctl bootstrap gui/$(id -u) ~/Library/LaunchAgents/com.local.claude-morning.plist

# stop and unload
launchctl bootout gui/$(id -u)/com.local.claude-morning

# trigger now, without waiting for the schedule
launchctl kickstart -k gui/$(id -u)/com.local.claude-morning

# is it loaded? what was the last exit code?
launchctl list | grep com.local
launchctl print gui/$(id -u)/com.local.claude-morning | grep -E 'state|last exit'
```

`launchctl load` still works but is deprecated. If `bootstrap` says `Bootstrap failed: 5: Input/output error`, the job is already loaded - `bootout` first.

## Pitfalls

- **Empty PATH.** launchd does not read your shell config. Either use absolute paths (`/opt/homebrew/bin/ollama`) or wrap in `/bin/zsh -lc '...'`.
- **Permissions prompts.** Jobs touching Documents, Desktop, or removable drives trigger TCC. Grant Full Disk Access to the binary (or to `zsh`) in System Settings -> Privacy & Security once, or keep server data outside protected folders (`~/server/` works without prompts).
- **plist typos fail silently.** Validate with `plutil -lint file.plist` before loading.
- **Exit code 78** usually means the plist is malformed or the binary path is wrong.
- **Logs go nowhere by default.** Always set `StandardOutPath`/`StandardErrorPath`, or debug blind.
- **Docker jobs race the engine.** OrbStack starts at login as an app; a `RunAtLoad` compose job can fire first. Add `<key>ThrottleInterval</key><integer>30</integer>` and `KeepAlive` so the retry lands after the engine is up.

## Homebrew shortcut

For anything Homebrew installs as a service, skip writing plists entirely:

```bash
brew services start ollama
brew services list
```

That generates and loads the LaunchAgent for you. Write your own plists for schedules, custom scripts, and compose stacks.
