---
title: LogMonitor
summary: A Bash tool that collects the security events of a Linux server from thirteen log sources into a readable HTML report, and sends an alert only when something crosses a threshold.
order: 2
category: Security monitoring
domains: [monitoring]
stack: ['Bash', 'journald', 'auditd', 'systemd', 'msmtp', 'cron']
highlights:
  - Thirteen sources in one pass, from SSH and sudo to auditd and SELinux
  - Immediate alerts only on thresholds; the full report runs on a schedule
  - One set of parsed records feeds both the HTML and the plain-text report
repo: https://github.com/simo-ansel/LogMonitor
illustration: log-monitor-cover
coverAlt: 'Pipeline of the tool: security sources such as SSH and PAM, sudo, systemd, the kernel, the firewall, auditd and SELinux or AppArmor are collected into pipe-separated records. The same records feed an HTML and plain-text report, and a threshold check that sends an email alert only when it is exceeded.'
coverCaption: 'Fig. 1 · Pipeline. One collection pass produces both the periodic report and the threshold-based alert.'
specs:
  - ['Sources', '13 collectors, each one optional']
  - ['Distributions', 'Debian, RHEL and Arch families']
  - ['Modes', 'report · alert · check · test-email']
  - ['Output', 'HTML email, HTML and text files']
  - ['Static analysis', 'ShellCheck clean']
  - ['Licence', 'MIT']
---

## Overview

On a server, the events that matter, such as failed logins, privileged commands, new accounts and services in error, end up scattered across files with different formats. Checking them by hand means not checking them. LogMonitor gathers them in one pass and produces two things: a periodic **report** of everything that happened, and an immediate **alert** only when a threshold is crossed.

It runs from cron on the Debian, RHEL and Arch families, detects log paths, firewall and mandatory access control system at start-up, and delivers through msmtp, sendmail or mail.

## Detection coverage

Each collector targets activity an intruder or a misbehaving system leaves behind. The last column maps it to the closest MITRE ATT&CK technique the source helps surface.

| Source | What it surfaces | ATT&CK |
|---|---|---|
| SSH, failed logins | Attempts with source IP and user | T1110 Brute Force |
| SSH, successful logins | Who got in, from where and with which method | T1078 Valid Accounts, T1021.004 SSH |
| sudo | Commands run with elevated privileges | T1548.003 Sudo and Sudo Caching |
| PAM | Failed non-SSH authentication: console, `su` | T1110 Brute Force |
| Users and groups | Accounts and groups created, changed or deleted | T1136.001 Local Account, T1098 Account Manipulation |
| cron | Job executions, where an unexpected one stands out | T1053.003 Cron |
| auditd | Access to watched files such as `/etc/shadow` and `/etc/sudoers` | T1003.008 /etc/passwd and /etc/shadow |
| Firewall | Connections blocked by UFW or firewalld | T1046 Network Service Discovery |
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
| Failed SSH logins at or above the threshold (default 10) | High |
| Access to a file watched by auditd | High |
| User or group modified | High |
| AppArmor or SELinux denial | High |
| Fail2Ban ban (opt-in) | Medium |

## Architecture

An entry point orchestrates single-purpose modules, `distro`, `collect`, `report`, `alert` and `mailer`, through prefixed functions. Collectors write intermediate records with `|`-separated fields and timestamps normalised to `YYYY-MM-DD HH:MM:SS`; the HTML report, the plain-text report and the alert rules all read those records (Fig. 1). The report lists sections by severity, so what needs attention comes first, and every run also saves an `.html` and a `.txt` copy with configurable retention.

## Engineering decisions

- **Reports and alerts are different things.** A system that sends an email every hour even when nothing happened gets ignored within days, so alerts fire on thresholds only and the full picture arrives on a schedule.
- **Parsing separated from formatting.** Collectors know log formats, renderers know layouts, and the record format is the contract between them. Adding a source touches three files and no renderer.
- **Missing sources are not errors.** A collector whose log is absent writes zero records and returns success, so a minimal system still gets a complete report instead of a failed run.
- **Noise is opt-in.** systemd produces a lot of output, so only failed units are collected by default.
- **Credentials stay out of the tool.** SMTP credentials live in msmtp's root-only configuration file; the tool's own configuration holds only addresses, windows and thresholds.

## Verification

- `--check` verifies dependencies, log readability and mail configuration without sending anything, and `--test-email` confirms delivery end to end.
- Every run exits non-zero on failure, so a broken run under cron is never mistaken for a quiet one.
- The whole code base passes `shellcheck -S warning` with no findings.

## Limitations

- **It reports what the system logs.** Activity that no source records cannot appear, which is why sources are detected at start-up and missing ones are skipped rather than assumed.
- **Rules, not anomaly detection.** Alerts are threshold- and event-based on a single host. Correlating many machines is the job of a central log platform, which a tool like this can feed but not replace.
