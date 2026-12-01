---
title: Bandit
platform: OverTheWire
order: 1
focus: Linux fundamentals & privilege escalation
summary: Linux command line, SSH and networking fundamentals, ending in the classic local privilege-escalation primitives, SUID helpers, writable cron jobs and restricted-shell escapes.
domains: [linux, network]
levels: [0, 33]
techniques: ['SUID abuse', 'Cron job hijacking', 'Restricted-shell escapes', 'Git history forensics', 'TLS service interaction', 'Port scanning']
tools: ['ssh', 'find', 'grep', 'xxd', 'nc', 'openssl', 'nmap', 'git']
url: https://overthewire.org/wargames/bandit/
---

## Overview

Bandit is the entry point of OverTheWire. Every level stores the password for the next one somewhere on a shared Linux server, behind a small puzzle. The early levels build fluency with the shell, files, permissions and encodings; the later ones are miniature versions of real local privilege-escalation paths and of secrets leaking through version control.

Every level is reached over SSH, and every technique below runs with the standard tools of a Linux system.

## Technique map

| Levels | Theme | Techniques |
|---|---|---|
| 0–6 | Finding files | Odd and hidden filenames, `find` by size, owner, group and permissions |
| 7–12 | Text and encodings | `sort`, `uniq`, `strings`, Base64, ROT13, hexdumps and nested compression |
| 13–16 | SSH and network services | Key authentication, raw TCP with `nc`, TLS with `openssl s_client`, port scanning |
| 17–18 | Diffing and shell tricks | `diff`, running commands over SSH without an interactive shell |
| 19–20 | SUID binaries | Commands as another user, local listeners and job control |
| 21–23 | Cron | Reading job definitions, predictable output paths, writable spool directories |
| 24 | Brute force | Thousands of attempts scripted through a single connection |
| 25–26, 32 | Restricted shells | Escaping a pager into an editor, unfiltered shell variables |
| 27–31 | Git forensics | History, branches, tags and pushing past `.gitignore` |

## Selected write-ups

### Finding the right service in a port range

One level points at a range of a thousand ports, only one of which speaks TLS and answers with the next credentials. Scanning with service detection narrows the range to a few TLS-wrapped listeners; talking to each with `openssl s_client` identifies the one that returns an SSH private key. `ssh` then refuses the key until its permissions are restricted to the owner, a reminder that the client enforces key hygiene too.

```bash
nmap -sV -p 31000-32000 localhost         # open ports and which ones speak TLS
openssl s_client -connect localhost:PORT  # talk to a TLS service by hand
chmod 600 key.private                     # ssh rejects world-readable keys
```

### Cron as a privilege boundary

`/etc/cron.d/` is world-readable, and reading the jobs is the whole attack. One job copies a password to a predictable file in `/tmp`. Another derives its output filename from the user it runs as, so recomputing the name for the target user gives the path. The last runs, as the target user, every script dropped into a spool directory: writing a script that copies the target's password into a file I own turns write access to a directory into code execution as another user.

### Escaping a restricted shell

The login shell of one account is `more` on a short text file, which exits immediately. Shrinking the terminal makes `more` paginate instead; from the pager, `v` opens the file in `vi`, and `vi` can start a real shell with `:set shell=/bin/bash` and `:shell`. A later level wraps the shell in a filter that upper-cases every command, but `$0`, which expands to the name of the running shell, passes through untouched and spawns a new one.

### Secrets in Git history

The last levels are Git repositories reachable over SSH. A password removed in a later commit is still in the history (`git log -p`), others sit on a non-default branch or behind a tag, and the final task is pushing a file that `.gitignore` excludes, with `git add -f`, past a server-side hook.

## Defensive takeaways

- **Audit the classic primitives first.** SUID binaries (`find / -perm -4000`), writable scripts run by cron and predictable temporary files are the first things to check on any host, for attackers and defenders alike.
- **Encoding is not encryption.** Base64, hex and ROT13 hide nothing from anyone who looks.
- **Treat Git history as published.** A secret that was ever committed must be rotated, not just deleted from the working tree.
- **Restricted shells leak.** A restricted environment is only as strong as the programs it can reach; pagers and editors are well-known escape hatches.
