---
title: Krypton
platform: OverTheWire
order: 4
focus: Classical cryptography & cryptanalysis
summary: A guided tour of classical ciphers and the attacks that break them, from Caesar shifts to Vigenère and a weak stream cipher, and of why every repeating key leaks structure.
domains: [crypto]
levels: [0, 7]
techniques: ['Frequency analysis', 'Kasiski examination', 'Chosen-plaintext attack', 'Keystream recovery', 'Encoding vs encryption']
tools: ['tr', 'Bash', 'Python', 'dCode']
url: https://overthewire.org/wargames/krypton/
---

## Overview

Each Krypton level hands over a ciphertext, sometimes with sample messages or an encryption program, and asks for the plaintext, which is the password for the next level. The ciphers are historical, but the lesson is current: a cipher that preserves any structure of the plaintext, letter frequencies, repetitions or a reused keystream, can be broken without ever learning the key directly.

Because the passwords here *are* the decrypted plaintexts, this write-up describes each attack and never the recovered keys or messages.

## Cipher map

| Level | Cipher | Attack |
|---|---|---|
| 0 | Base64 | None needed: an encoding, reversible by anyone |
| 1 | ROT13 | Apply the same rotation again |
| 2 | Caesar shift, with an encryption program | Chosen plaintext reveals the shift |
| 3 | Monoalphabetic substitution | Frequency analysis on intercepted English text |
| 4 | Vigenère, key length given | Per-column frequency analysis |
| 5 | Vigenère, key length unknown | Kasiski examination, then per-column analysis |
| 6 | Stream cipher with a weak generator | Keystream recovery through chosen plaintext |

## Selected write-ups

### A chosen-plaintext attack on Caesar

The ciphertext uses a Caesar shift, and a SetUID program will encrypt any file with the same key. Encrypting a string of identical known letters reveals the shift at once, because each output letter is the input letter moved by the key. Undoing the shift on the ciphertext with `tr` gives the plaintext. Access to an encryption oracle is enough to collapse a weak cipher, which is why modern ciphers are designed to resist exactly this attack.

### Frequency analysis

The next level substitutes every letter with another, with no oracle, but provides several intercepted English messages encrypted with the same key. Counting letter frequencies across all of them and ranking them against the usual order of English letters gives a first draft of the key; common short words and digrams correct the rest.

```bash
# Count each letter across the samples and rank them by frequency.
for l in {A..Z}; do
  printf '%s %s\n' "$(cat found1 found2 found3 | tr -cd "$l" | wc -c)" "$l"
done | sort -rn
```

### Vigenère with an unknown key length

Vigenère shifts each letter by a different amount, cycling through a keyword, so a single frequency count no longer works. But the key repeats: when the same plaintext fragment meets the same part of the key, the same ciphertext fragment appears. The distances between repeated fragments are multiples of the key length (Kasiski examination). Testing the candidate lengths and splitting the ciphertext into one column per key letter turns the problem into several independent Caesar ciphers, each solved by frequency analysis.

### Recovering a weak keystream

The last cipher XORs the plaintext with a keystream from a pseudo-random generator seeded with a fixed key. A real one-time pad would be unbreakable, but this generator repeats. Encrypting a long run of one constant character exposes the keystream directly, since the constant contributes the same value at every position; the repeating keystream then decrypts the target ciphertext.

## Defensive takeaways

- **Encoding is not encryption.** Base64, hex and ROT13 provide no confidentiality.
- **Repeating keys leak structure.** Frequency analysis and Kasiski examination need nothing but ciphertext; reusing a keystream turns a stream cipher into a many-time pad.
- **Assume an oracle.** Ciphers must stay secure when attackers can encrypt chosen plaintexts, which is the baseline modern designs meet.
- **Use vetted, authenticated encryption.** AES-GCM and ChaCha20-Poly1305, the ciphers [HardServer](/projects/server-hardening/) puts first in its SSH configuration, instead of anything home-made.
