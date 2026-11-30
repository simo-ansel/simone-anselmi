---
title: Natas
platform: OverTheWire
order: 2
focus: Web application security
summary: Server-side web security from the attacker's side. Information disclosure, injection, file upload and inclusion, broken session management, insecure deserialization and weak cryptography in PHP applications.
domains: [web]
levels: [0, 27]
techniques: ['Blind SQL injection', 'Command injection', 'LFI and log poisoning', 'Insecure file upload', 'Session hijacking', 'PHP object injection', 'Type juggling', 'XOR known-plaintext']
tools: ['Burp Suite', 'curl', 'Python requests', 'Browser devtools']
url: https://overthewire.org/wargames/natas/
---

## Overview

Each Natas level is a small PHP web application, usually with a link to its own source code, that guards the password for the next level behind a specific flaw. The progression follows the bug classes met in real web assessments: what the client can see, what the client can send, how sessions are trusted and how data is deserialized.

Every request is attacker-controlled, so many levels are solved from the command line with `curl` or with Burp Suite rather than in the browser, and the levels that leak one bit per request are automated in Python.

## Vulnerability map

| Levels | Vulnerability | OWASP category | Core idea |
|---|---|---|---|
| 0–4 | Information disclosure | Security misconfiguration | HTML comments, listable directories, `robots.txt`, a spoofable `Referer` check |
| 5–6 | Client-side trust | Broken access control | Authorisation decided by a cookie; secrets in a reachable include |
| 7 | Local file inclusion | Broken access control | A `page` parameter passed straight to `include` |
| 8 | Reversible "encoding" | Cryptographic failures | A secret hidden behind hex, Base64 and string reversal, undone in reverse order |
| 9–10 | Command injection | Injection | User input concatenated into a shell command, then a blacklist bypassed |
| 11 | XOR-encrypted cookie | Cryptographic failures | Known plaintext recovers the repeating key |
| 12–13 | Insecure file upload | Injection | Extension checked client-side, then a magic-byte check bypassed |
| 14 | SQL injection | Injection | Authentication bypass through a concatenated query |
| 15–17 | Blind SQL and command injection | Injection | One bit per request, by content and then by timing |
| 18–21 | Broken session management | Authentication failures | Predictable session IDs, session-file injection, a shared session store |
| 22–24 | Logic and PHP quirks | Insecure design | Body sent before a redirect, loose comparisons, `strcmp` on arrays |
| 25 | LFI and log poisoning | Injection | Traversal filter bypass, then PHP code planted in the access log |
| 26 | PHP object injection | Software and data integrity failures | `unserialize()` on a cookie writes an attacker-chosen file |
| 27 | SQL column truncation | Insecure design | Over-long usernames truncated into a collision with an existing account |

## Selected write-ups

### Blind SQL injection, by content and by time

When the application answers only "this user exists" or "this user doesn't exist", each request leaks one bit. The password is extracted one character at a time by asking whether the character at a given position equals a guess, with `BINARY` to force a case-sensitive comparison. One level later even that difference disappears: the page is identical for true and false conditions, so the condition triggers `SLEEP(2)` instead, and response time becomes the side channel.

```python
# Credentials come from the environment, never from the source.
payload = (
    'username=natas18" AND IF('
    f'BINARY SUBSTRING(password,1,{pos})="{password + c}",'
    ' SLEEP(2), 0) -- '
)
r = requests.post(url, data=payload, headers=headers, auth=auth)
if r.elapsed.total_seconds() > 2:   # slow answer: the guessed prefix is correct
    password += c
```

The same pattern solves blind command injection: a `$(grep …)` substitution changes whether a known word appears in the output, which reveals whether each guessed character is right.

### Breaking XOR "encryption" with known plaintext

A preferences object is serialised as JSON, XORed with a fixed key and stored in a cookie. The structure of the plaintext is known from the source, and XOR is its own inverse, so XORing the known plaintext with the cookie reveals the repeating key. Re-encrypting a modified object with that key forges a valid cookie that enables the hidden option.

### From file upload to code execution

The upload form fixes the file extension in a hidden field, so changing it in the request uploads a PHP file that the server then executes. The next level adds `exif_imagetype()`, which only reads the first bytes: prefixing the PHP payload with a GIF signature makes it pass as an image while still running as code.

### Broken session management

Session IDs drawn from a small integer range can be enumerated until one belongs to the administrator. When the IDs are hex-encoded strings of the form `number-username`, they can be generated directly instead of guessed. A custom session handler that stores one `key value` per line is broken by a newline in a form field, which smuggles an `admin 1` line into the session file. A sister application that shares the same session store mints an admin session that the main site then accepts.

### Local file inclusion to remote code execution

A language parameter is vulnerable to path traversal, and the filter that strips `../` runs only once, so `....//` collapses back into `../`. Including a file is not yet running code; but the application logs the `User-Agent` header unescaped. Sending PHP code as the user agent and then including the log file turns file inclusion into remote code execution.

### PHP object injection

A drawing is stored as a serialised, Base64-encoded object in a cookie and passed to `unserialize()`. The application also defines a logger class whose destructor writes a message to a file. Crafting a serialised logger with an attacker-chosen path and message makes the destructor write a PHP file into the web root when the request ends, and requesting that file executes it.

## Defensive takeaways

- **Parameterise, never concatenate.** SQL and shell injection share one root cause: untrusted data reaching an interpreter. Prepared statements and argument arrays remove it; blacklists do not.
- **Decide on the server.** Authorisation, file types and session state must be validated server-side, with allow-lists and by content, never by what the client claims.
- **Session IDs must be unpredictable** and session storage must not be writable through user input or shared across trust boundaries.
- **Never deserialise untrusted data.** Use a data-only format such as JSON, and authenticate any state stored on the client.
- **Use real cryptography.** Fixed-key XOR is an encoding. Client-side state needs authenticated encryption or a signature.
- **Compare strictly.** PHP's loose comparisons and type juggling turn authentication checks into puzzles with unintended answers.
