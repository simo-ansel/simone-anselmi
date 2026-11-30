---
title: Narnia
platform: OverTheWire
order: 5
focus: Binary exploitation
summary: Memory corruption on 32-bit x86 Linux. From overwriting an adjacent variable to hijacking the saved return address and running injected shellcode with SUID privileges.
domains: [exploitation]
levels: [0, 4]
techniques: ['Stack buffer overflow', 'Return address overwrite', 'Shellcode injection', 'Adjacent variable overwrite', 'Function pointer abuse', 'Little-endian payloads']
tools: ['gdb', 'C', 'x86 assembly', 'echo -e / printf']
url: https://overthewire.org/wargames/narnia/
---

## Overview

Every Narnia level is a small, deliberately unsafe C program, with its source code, running SetUID as the next user. The goal is to turn a memory-safety bug, an unchecked copy or an attacker-controlled function pointer, into a shell with the next user's privileges.

The binaries are 32-bit x86 with ASLR disabled and without stack protections, the configuration of the training servers. That is what makes fixed stack addresses reliable here: the exercise is about the fundamentals of memory corruption, and the same bugs on a modern target would also require an information leak and a way around non-executable stacks and canaries.

> This write-up documents the vulnerability and the method for each level. It does not reproduce ready-to-run payloads; the shellcode referred to is the standard, publicly documented `execve("/bin/sh")` family.

## Method

The same five steps solve every level:

1. **Read the source** and find the unsafe operation: an unbounded `strcpy`, a `scanf` width larger than its buffer, a pointer that is called without being validated.
2. **Confirm the crash** with oversized input, which ends in a segmentation fault.
3. **Find the offset**, the number of bytes before control data is overwritten, by sending a recognisable pattern and reading the faulting address in `gdb`.
4. **Map the stack** with `x/40wx $esp` to see where the input lands and pick a target address inside it.
5. **Build the payload**, written little-endian, and redirect execution into it.

<figure data-diagram="stack-overflow-payload">
<figcaption>Fig. 1 · Anatomy of a stack-smashing payload. The overwritten return address points back into the NOP sled, so the jump does not need to be byte-exact.</figcaption>
</figure>

## Selected write-ups

### Overwriting an adjacent variable

```c
long val = 0x41414141;
char buf[20];
scanf("%24s", &buf);   /* 24 bytes into a 20-byte buffer */
if (val == 0xdeadbeef) { setreuid(geteuid(), geteuid()); system("/bin/sh"); }
```

The format width allows four bytes more than the buffer holds, and in this stack layout those four bytes are `val`. `gdb` confirms the layout; the payload is twenty filler bytes followed by the expected constant in little-endian byte order. Keeping standard input open after the payload keeps the spawned shell interactive.

### Calling an attacker-controlled pointer

The second program reads an environment variable and calls its address as a function. Whatever bytes the variable holds are executed with the program's privileges, so placing shellcode in it is enough. The `-p` variant of the shell keeps the effective user ID that the SetUID bit granted, instead of dropping it.

### Classic stack smashing

```c
char buf[128];
strcpy(buf, argv[1]);   /* no bound at all */
```

An unbounded copy of the first argument overruns the buffer, the saved frame pointer and the saved return address. The payload follows Fig. 1: a NOP sled, the shellcode, padding up to the return address, and an address inside the sled read from the stack in `gdb`. When the function returns, execution lands in the sled and slides into the shellcode. Bytes are emitted with `echo -e` or `printf`, because a language that encodes strings as UTF-8 by default turns bytes such as `0x90` into two-byte sequences and silently corrupts the payload.

### When the environment is wiped

A later program zeroes every environment variable before an unbounded copy, so shellcode can no longer live in the environment as it did two levels earlier. It has to travel inside the overflowing argument itself, with the same sled, shellcode and return-address layout and a landing address recomputed for the larger buffer.

## Defensive takeaways

- **Bound every copy.** Unchecked `strcpy`, `gets` and oversized `scanf` widths are the root cause of every level; bounded APIs, or a memory-safe language, remove it.
- **Keep the mitigations on.** Stack canaries (`-fstack-protector-strong`), a non-executable stack, ASLR with position-independent executables, full RELRO and `_FORTIFY_SOURCE` each break one step of the method above.
- **Audit binaries, not just source.** Tools such as `checksec` show which mitigations a binary was built with.
- **SetUID multiplies impact.** A memory-corruption bug in a privileged program is a privilege escalation; drop privileges as early as possible.
