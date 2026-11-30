---
title: LogMonitor
summary: A Bash tool that collects the security events of a Linux server from thirteen log sources into a readable HTML report, and sends an alert only when something crosses a threshold.
order: 2
category: Security monitoring
domains: [monitoring]
stack: ['Bash', 'journald', 'auditd', 'systemd', 'msmtp', 'cron']
highlights:
  - Thirteen sources, read from log files or the systemd journal
  - One row per SSH attempt, including attacks on key-only servers
  - Alerts only on thresholds, tested end to end in CI
repo: https://github.com/simo-ansel/LogMonitor
illustration: log-monitor-cover
coverAlt: 'Pipeline of the tool: security sources such as SSH and PAM, sudo, systemd, the kernel, the firewall, auditd and SELinux or AppArmor are collected into pipe-separated records. The same records feed an HTML and plain-text report, and a threshold check that sends an email alert only when it is exceeded.'
coverCaption: 'Fig. 1 · Pipeline. One collection pass produces both the periodic report and the threshold-based alert.'
specs:
  - ['Sources', '13 collectors, each one optional']
  - ['Distributions', 'Debian, RHEL and Arch families']
  - ['Modes', 'report · alert · check · test-email']
  - ['Output', 'HTML email, HTML and text files']
  - ['Tests', 'Container smoke tests in CI']
  - ['Static analysis', 'ShellCheck clean']
  - ['Licence', 'MIT']
---

## Overview

On a server, the events that matter, such as failed logins, privileged commands, new accounts and services in error, end up scattered across log files and the systemd journal in different formats. Checking them by hand means not checking them. LogMonitor gathers them in one pass and produces two things: a periodic **report** of everything that happened, and an immediate **alert** only when a threshold is crossed.

It runs from cron on the Debian, RHEL and Arch families, detects log paths, firewall and mandatory access control system at start-up, and delivers through msmtp, sendmail or mail.

## Detection coverage

Each collector targets activity an intruder or a misbehaving system leaves behind. The last column maps it to the closest MITRE ATT&CK technique the source helps surface.

| Source | What it surfaces | ATT&CK |
|---|---|---|
| SSH, failed logins | One row per attempt: wrong credentials, unknown user, a connection closed without valid credentials, connections dropped by OpenSSH penalties | T1110 Brute Force |
| SSH, successful logins | Who got in, from where and with which method | T1078 Valid Accounts, T1021.004 SSH |
| sudo | Commands run with elevated privileges, and refused requests | T1548.003 Sudo and Sudo Caching |
| PAM | Failed non-SSH authentication: console, `su` | T1110 Brute Force |
| Users and groups | Accounts and groups created, changed or deleted, password changes | T1136.001 Local Account, T1098 Account Manipulation |
| cron | Job executions, where an unexpected one stands out | T1053.003 Cron |
| auditd | Changes to watched files such as `/etc/shadow` and `/etc/sudoers`, with the login user behind `sudo` | T1098 Account Manipulation |
| Firewall | Packets blocked by UFW, or by firewalld with denied-packet logging on | T1046 Network Service Discovery |
| Fail2Ban | Bans and unbans per jail | Response to T1110 |
| Kernel | OOM killer, I/O and filesystem errors, USB devices | T1200 Hardware Additions |
| AppArmor, SELinux | Profile and AVC denials of confined processes | — |
| systemd | Units that failed | — |

## Alerting

`--alert` looks at the last hour and sends an email only if at least one rule fires. The SSH threshold is configurable, and every rule except the OOM killer check can be switched off.

| Condition | Priority |
|---|---|
| Root login over SSH | Critical |
| Processes killed by the OOM killer | Critical |
| Failed SSH attempts at or above the threshold (default 10) | High |
| Change to a file watched by auditd | High |
| User or group modified | High |
| AppArmor or SELinux denial | High |
| Fail2Ban ban (opt-in) | Medium |

## Architecture

An entry point orchestrates single-purpose modules, `distro`, `collect`, `report`, `alert` and `mailer`, through prefixed functions. Each collector reads one source and writes intermediate records with `|`-separated fields and timestamps normalised to `YYYY-MM-DD HH:MM:SS`; the HTML report, the plain-text report and the alert rules all read those records (Fig. 1). The report lists sections by severity, so what needs attention comes first. The email keeps a per-section limit to stay readable, while the text file saved with each run lists every event.

## Engineering decisions

- **One source per event type.** Each collector reads the traditional log file when it exists and the systemd journal otherwise, which is all Debian 12, recent Fedora and Arch have by default. Reading both would count every event twice. In the journal, SSH and sudo are selected by syslog identifier (`sshd`, `sshd-session`, `sudo`) rather than by unit, because the unit is `ssh.service` on Debian and `sshd.service` elsewhere.
- **Count attempts, not lines.** sshd writes several lines per connection. The collector keeps one per attempt, so thresholds measure attacks: a password failure, an unknown user, or a connection that never offered valid credentials, the only trace an attack on a key-only server leaves.
- **Never trust log content.** Usernames and other fields in logs can be chosen by an attacker. A `|` inside a field is replaced so it cannot shift the columns, and everything is escaped before it reaches the HTML.
- **Hide nothing from sudo.** Commands that touch the audit system, such as `auditctl`, are exactly what an attacker would run to cover their tracks, so no command is filtered out; refused sudo requests are marked as escalation attempts.
- **Who really did it.** For audited file changes the report shows the login user (`auid`), which survives `sudo`, alongside the effective user.
- **Reports and alerts are different things.** A system that sends an email every hour even when nothing happened gets ignored within days. Watched files are monitored for writes and attribute changes by default, because reads of `/etc/passwd` happen constantly and would trigger the alert every hour.
- **Failures reach the exit code.** A report or alert that cannot be sent, or a problem found by `--check`, makes the run exit non-zero, so a broken run under cron is never mistaken for a quiet day. SMTP credentials stay in msmtp's root-only configuration, never in the tool's own file.

## Verification

- An end-to-end smoke test runs in throwaway containers with synthetic logs in both ISO and classic syslog formats, an audit log read by the real `ausearch`, a stand-in `journalctl` that answers only to the right filters and a stand-in mailer. It checks the counts per source, the time window, one row per SSH attempt, refused sudo requests, the login user behind `sudo`, the email format and the exit codes.
- CI runs it on Debian 12, Ubuntu 24.04 and Fedora on every push, together with `shellcheck -S warning`.
- The collectors were also checked against a real systemd journal, with genuine failed SSH logins, on Debian 12 and Fedora.

## Limitations

- **It reports what the system logs.** Activity that no source records cannot appear; firewalld, for example, logs denied packets only when that logging is turned on.
- **Rules, not anomaly detection.** Alerts are threshold- and event-based on a single host. Correlating many machines is the job of a central log platform, which a tool like this can feed but not replace.
