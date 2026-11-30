---
title: HardServer
summary: A Bash tool that applies a hardened security baseline to Linux servers without risking a lockout. It checks before acting, validates every change and can undo all of them.
order: 1
category: Linux server hardening
domains: [hardening, network]
stack: ['Bash', 'OpenSSH', 'firewalld / UFW', 'Fail2Ban', 'auditd', 'sysctl']
highlights:
  - Refuses to disable password login until a working SSH key or CA is in place
  - Every SSH change is validated by sshd itself and reverted if invalid
  - Audit, dry-run, apply and rollback modes on four distribution families
repo: https://github.com/simo-ansel/HardServer
illustration: server-hardening-cover
coverAlt: 'Control flow of the tool: preflight checks, a backup of every file, validation of the new configuration and only then the change. Without an SSH key the tool stops and explains; a failed validation restores the backup; rollback restores the previous state. The audit mode runs the same checks without modifying anything.'
coverCaption: 'Fig. 1 · Control flow. Every change is checked before, validated during and reversible after.'
specs:
  - ['Distributions', 'Debian, RHEL, Arch and SUSE families']
  - ['Modes', 'audit · dry-run · apply · rollback']
  - ['Controls', 'SSH, firewall, Fail2Ban, auditd, kernel, updates']
  - ['Static analysis', 'ShellCheck clean']
  - ['Licence', 'MIT']
---

## Overview

HardServer applies a hardened baseline to a Linux server in one run: OpenSSH, a default-deny firewall, brute-force protection, audit rules, kernel network parameters and automatic security updates, with an optional SSH certificate authority. It detects the distribution, package manager, SSH service, firewall and log layout by itself, and works on the Debian, RHEL, Arch and SUSE families.

The hard part of hardening is not knowing which settings to change. It is changing them on a live, remote machine without cutting off the person doing it. The tool is built around that problem.

## Threat model

Each control answers a specific way a server gets attacked or abused.

| Control | What it sets | Threat addressed |
|---|---|---|
| Key-only SSH | `PasswordAuthentication no`, `KbdInteractiveAuthentication no` | Password brute force and credential stuffing |
| No root login | `PermitRootLogin no` | Direct attacks on the most privileged account |
| Connection limits | `MaxAuthTries 3`, `LoginGraceTime 30`, `MaxStartups 10:30:60` | Slow brute force and unauthenticated connection floods |
| No forwarding | TCP, agent and X11 forwarding off, `PermitUserEnvironment no` | The server used as a pivot into internal networks |
| Modern SSH crypto | Curve25519 key exchange, ChaCha20-Poly1305 and AES-GCM, encrypt-then-MAC | Downgrade to weak or legacy algorithms |
| Default-deny firewall | UFW or firewalld, only declared ports open | Services exposed by accident |
| Fail2Ban | Bans after repeated failures, `jail.local`, verbose SSH logging | Repeated login attempts from the same source |
| auditd | Write and attribute watches on sensitive files and `sudoers.d`, execution of module tools | Silent tampering with credentials, privileges or the kernel |
| Network sysctl | Reverse-path filtering, no ICMP redirects or source routing, SYN cookies, martian logging | IP spoofing, route manipulation and SYN floods |
| Kernel sysctl | `kptr_restrict=2`, `dmesg_restrict=1` | Kernel address leaks that help local exploitation |
| Link protection | `fs.protected_symlinks`, `fs.protected_hardlinks` | Symlink and hardlink attacks in world-writable directories |
| Security updates | `unattended-upgrades` or `dnf-automatic`, security updates only | Known vulnerabilities that already have a patch |

The link protection row is the defensive side of an attack practised in the [Leviathan](/wargames/leviathan/) write-up: a privileged program that reads a fixed path in `/tmp`, redirected to a protected file through a symlink. With `fs.protected_symlinks=1` the kernel refuses to follow that link.

## Architecture

One entry point and single-purpose modules, `preflight`, `backup`, `ssh`, `ssh_ca`, `services`, `distro` and `ui`, communicating through prefixed functions. Distribution differences are resolved once, at start-up, so the modules never branch on the distribution themselves.

Every function that modifies the system has a matching `::audit` function that inspects the same state without touching it. `--audit` and `--apply` are therefore built from the same list of controls and cannot drift apart: the audit always reports on exactly what the tool would change.

## Engineering decisions

- **Lockout check first.** Before SSH is touched, preflight decides whether access is safe: password login kept on, an SSH certificate authority configured, or an `authorized_keys` entry for the admin user. If none holds, the tool stops and prints the commands to install a key. Run over SSH, it also warns to keep the current session open until access is confirmed from a second terminal.
- **Validate, then commit.** The new SSH configuration is rendered to a temporary file, installed and checked with `sshd -t`. If validation fails, the previous file is restored immediately, or removed if it did not exist. No hardening is better than an unreachable server.
- **The firewall never cuts the session.** The SSH port is opened before the default-deny policy is enabled.
- **Drop-in files, not edits.** Settings go to `sshd_config.d/99-hardserver.conf`, `sysctl.d/99-hardserver.conf`, `audit/rules.d/` and Fail2Ban's `jail.local`. They survive reboots and package updates, and undoing a control means deleting one file.
- **Rollback that also removes.** Each run creates a timestamped backup directory with mode `700` and a manifest. Files the tool created are recorded as such, so `--rollback` deletes them instead of leaving them behind.
- **Avoiding self-inflicted bans.** Fail2Ban ignores loopback and the configured local networks, and switches to the systemd journal backend on systems without `/var/log/auth.log`.

## SSH certificate authority

With `authorized_keys`, every server must be edited whenever someone joins or leaves. With a certificate authority, servers trust a single CA key, and user certificates are valid everywhere and expire on their own. `--gen-ca` creates the CA on the administrator's machine, and the server side installs only its public key. The tool refuses a file that contains a private key, a mistake that would let anyone holding it sign certificates for any user.

## Verification

- `--audit` reports the state of every control without changing anything, and `--dry-run` lists each change before it is made.
- On the system, each SSH change is validated by `sshd -t` before it takes effect, and a failed validation is reverted automatically.
- The whole code base passes `shellcheck -S warning` with no findings.

## Limitations

- **A baseline, not a policy.** It hardens the operating system and its remote access. Application services such as web servers or databases need their own hardening, and SELinux or AppArmor policies are detected but not configured.
- **Four distribution families.** Package names, service names, log paths and firewalls are mapped for the Debian, RHEL, Arch and SUSE families; other distributions are outside the supported set.
