---
title: HardServer
summary: A Bash tool that applies a hardened security baseline to Linux servers without risking a lockout. It checks before acting, validates every change and can undo all of them.
order: 1
category: Linux server hardening
domains: [hardening, network]
stack: ['Bash', 'OpenSSH', 'firewalld / UFW', 'Fail2Ban', 'auditd', 'sysctl']
highlights:
  - Refuses any change that would lock the admin out of SSH
  - Validates every SSH change, then checks the values sshd really uses
  - Tested end to end in containers on Debian, Ubuntu and Fedora in CI
repo: https://github.com/simo-ansel/HardServer
illustration: server-hardening-cover
coverAlt: 'Control flow of the tool: lockout checks, a backup of every file, validation and restart of sshd, then verification of the values in force. On a lockout risk the tool stops and explains; an invalid configuration or a failed restart is restored from the backup; rollback restores the previous state. The audit mode runs the same checks without modifying anything.'
coverCaption: 'Fig. 1 · Control flow. Every change is checked before, validated during, verified after and reversible.'
specs:
  - ['Distributions', 'Debian, RHEL, Arch and SUSE families']
  - ['Modes', 'audit · dry-run · apply · rollback']
  - ['Controls', 'SSH, firewall, Fail2Ban, auditd, kernel, updates']
  - ['Tests', 'Container smoke tests in CI']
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
| auditd | Write and attribute watches on sensitive files and `sudoers.d`, kernel module load and unload syscalls | Silent tampering with credentials, privileges or the kernel |
| Network sysctl | Reverse-path filtering, no ICMP redirects or source routing, SYN cookies, martian logging | IP spoofing, route manipulation and SYN floods |
| Kernel sysctl | `kptr_restrict=2`, `dmesg_restrict=1` | Kernel address leaks that help local exploitation |
| Link protection | `fs.protected_symlinks`, `fs.protected_hardlinks` | Symlink and hardlink attacks in world-writable directories |
| Security updates | `unattended-upgrades` or `dnf-automatic`, set to install security updates | Known vulnerabilities that already have a patch |

The link protection row is the defensive side of an attack practised in the [Leviathan](/wargames/leviathan/) write-up: a privileged program that reads a fixed path in `/tmp`, redirected to a protected file through a symlink. With `fs.protected_symlinks=1` the kernel refuses to follow that link.

## Architecture

One entry point and single-purpose modules, `preflight`, `backup`, `ssh`, `ssh_ca`, `services`, `distro` and `ui`, communicating through prefixed functions. Distribution differences are resolved once, at start-up, so the modules never branch on the distribution themselves.

Every function that modifies the system has a matching `::audit` function that inspects the same state without touching it. `--audit` and `--apply` are therefore built from the same list of controls and cannot drift apart, and `--dry-run` walks the same code path as `--apply`, printing each action instead of performing it.

## Engineering decisions

- **Lockout check first.** Before SSH is touched, preflight confirms that the admin user keeps a way in: an `authorized_keys` entry (options such as `from=` included) or a certificate authority, and no rule that would shut them out, such as `PermitRootLogin no` for a root admin, an `AllowUsers` list without them or a port SELinux does not allow sshd to bind. If any check fails, nothing is changed and the tool prints the fix.
- **The first value wins.** sshd keeps the first value it reads for each directive and loads drop-ins in lexical order. The settings go to `sshd_config.d/00-hardserver.conf`, ahead of distribution files such as `50-cloud-init.conf`, which re-enables password login on cloud images; a file named `99-` would be silently overridden.
- **Validate, restart, verify.** The new configuration is checked with `sshd -t` and reverted if invalid. If sshd then fails to restart, the previous configuration is restored and the service restarted, because a stopped sshd accepts no new connections. Finally the effective values from `sshd -T` are compared with the requested ones, and any setting overridden elsewhere is reported as an error.
- **The firewall never cuts the session.** The SSH port in the new configuration and the one in use are both opened before the default-deny policy is enabled, so a failed port change cannot lock out the next login.
- **Reversible files.** Settings live in drop-ins and `jail.local`, so they survive package updates. Each run keeps a timestamped backup with a manifest that also records the files the tool created, and `--rollback` restores or deletes them, then reloads sshd (only after `sshd -t` passes), Fail2Ban, auditd and sysctl.

## SSH certificate authority

With `authorized_keys`, every server must be edited whenever someone joins or leaves. With a certificate authority, servers trust a single CA key, and user certificates are valid everywhere and expire on their own. `--gen-ca` creates the CA on the administrator's machine, and the server side installs only its public key. The tool refuses a file that contains a private key, a mistake that would let anyone holding it sign certificates for any user.

## Verification

- An end-to-end smoke test runs in throwaway containers seeded with a cloud-init drop-in. It checks the effective sshd settings after `--apply`, the restored state after `--rollback`, that `--dry-run` changes nothing, and that each lockout scenario is refused without touching a file.
- CI runs it on Debian 12, Ubuntu 24.04 and Fedora on every push, together with `shellcheck -S warning`.
- On a live system, `--audit` reports every control without changing anything, and each SSH change is validated by `sshd -t` and verified with `sshd -T`.

## Limitations

- **A baseline, not a policy.** It hardens the operating system and its remote access. Application services such as web servers or databases need their own hardening, and SELinux or AppArmor policies are detected but not configured.
- **Rollback covers files.** Firewall rules and installed packages are left as they are, and removed kernel parameters keep their value until the next reboot.
- **Tests cover the logic.** Containers have no systemd or netfilter, so the running services themselves are not exercised by the automated tests.
- **Four distribution families.** Package names, service names, log paths and firewalls are mapped for the Debian, RHEL, Arch and SUSE families; other distributions are outside the supported set.
