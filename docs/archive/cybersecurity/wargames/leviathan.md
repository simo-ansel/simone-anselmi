---
title: Leviathan
platform: OverTheWire
order: 3
focus: Reverse engineering & privilege escalation
summary: Lightweight reverse engineering of SUID binaries. Tracing and disassembling them to find hard-coded secrets, unsafe system() calls and symlink races, then abusing them to act as the next user.
domains: [exploitation, linux]
levels: [0, 7]
techniques: ['Library call tracing', 'Disassembly', 'Symlink attacks', 'Argument injection', 'TOCTOU races', 'SUID abuse']
tools: ['ltrace', 'gdb', 'strings', 'ln']
url: https://overthewire.org/wargames/leviathan/
---

## Overview

Leviathan drops you into a home directory with a SetUID binary and no explanation. A SetUID program runs with the privileges of its owner, not of the user who starts it, so any flaw in a binary owned by the next user becomes a way to read files or run commands as that user. Each level is about finding out what the binary really does, with `strings`, `ltrace` and `gdb`, and turning that behaviour against it.

No source code is provided: every answer comes from observing or reading the binary itself.

## Technique map

| Level | What the binary does | Flaw | Technique |
|---|---|---|---|
| 0 | Nothing: a hidden backup directory | Secrets left in dotfiles | Enumeration with `ls -a` and `grep` |
| 1 | Asks for a password | Secret compared in-process with `strcmp` | `ltrace` shows both arguments |
| 2 | Prints a file after an `access()` check | Unquoted filename passed to `system()` | Argument splitting plus a symlink |
| 3 | Asks for a password | Hard-coded comparison, again | `ltrace` |
| 4 | Prints a stream of bits | Obscured, not protected, output | Decoding binary octets back to ASCII |
| 5 | Prints a fixed file in `/tmp` | Privileged read of an attacker-controlled path | Symlink to the protected file |
| 6 | Asks for a numeric code | Constant compared in the code | Reading the constant from the disassembly |

## Selected write-ups

### Watching the comparison with ltrace

Two levels ask for a password and compare it with a value embedded in the program. There is no need to reverse the logic by hand: `ltrace` prints every library call with its arguments, and the `strcmp` call shows the input next to the expected value. Supplying it makes the binary spawn a shell as the next user. Any secret checked inside a program the attacker can run is, in practice, published.

### Argument injection against a SUID wrapper

One binary checks with `access()` that the caller may read a file, then prints it with `system("/bin/cat " + filename)`. Two flaws combine. `access()` checks the path with the real user's rights, but `system()` hands the unquoted string to a shell, which splits a filename containing a space into two arguments. A file named `test file.txt` passes the check because I own it, while `cat` receives `test` and `file.txt` separately; with `test` created as a symlink to the protected password file, the privileged `cat` prints it.

```bash
touch "/tmp/work/test file.txt"                          # passes access(): I own it
ln -s /etc/leviathan_pass/leviathan3 /tmp/work/test      # what cat really opens
./printfile "/tmp/work/test file.txt"
```

The check and the use operate on different objects: the textbook shape of a time-of-check to time-of-use flaw.

### A fixed path in /tmp

Another binary reads a hard-coded file in `/tmp` with elevated privileges and prints it. `/tmp` is world-writable, so creating that path as a symlink to the next password file is enough. This is exactly the attack that the kernel setting `fs.protected_symlinks=1` blocks, and one of the controls [HardServer](/projects/server-hardening/) enables.

### Reading the answer from the disassembly

The last binary wants a numeric code. Brute force would work, but `disassemble main` in `gdb` shows the comparison instruction with the expected value as an immediate operand: converting it from hexadecimal gives the code, and the binary opens a shell as the final user.

## Defensive takeaways

- **Never pass user input to a shell.** Call `execve()` with an argument array instead of `system()` with a concatenated string, and the space in a filename stays a space.
- **Check the object you use.** Open the file first, then check the open descriptor (`fstat`, `O_NOFOLLOW`), instead of checking a path and opening it later.
- **Drop privileges early** and keep SUID programs as small as possible.
- **Enable symlink protection.** `fs.protected_symlinks` and `fs.protected_hardlinks` stop link attacks in world-writable directories outright.
- **Secrets in binaries are not secrets.** `strings`, `ltrace` and a disassembler recover them in minutes.
