---
title: ArchiveDocs
summary: An offline, cross-platform desktop application that turns a household's paper documents into a searchable archive, with scanning and OCR, PDF/A files indexed in SQLite, verified backups and self-repair.
order: 1
type: desktop
status: completed
stack: ['C#', '.NET', 'Avalonia', 'SQLite', 'Tesseract OCR']
highlights:
  - Core logic independent of the interface and the scanner
  - Files are the archive; the SQLite index can always be rebuilt
  - 96 automated checks, zero .NET analyzer warnings
repo: https://github.com/simo-ansel/ArchiveDocs
illustration: archive-docs-cover
coverAlt: 'Data flow of the archive: a scanned page is rotated and cropped, run through offline OCR and saved as a PDF/A file in plain folders, which are the source of truth. A SQLite search index is built from the files and can be rebuilt from them. Backups go to a USB drive, verified with SHA-256 and rotated.'
coverCaption: 'Fig. 1 · Data flow. The files are the archive; the database is an index that can always be rebuilt from them.'
specs:
  - ['Platform', 'Windows, Linux']
  - ['Storage', 'PDF/A files + SQLite index']
  - ['Network', 'None required']
  - ['Checks', '96 automated tests, zero analyzer warnings']
---

## Overview

Bills, letters and medical reports pile up in every home. The program turns them into searchable files with as few steps as possible: a letter arrives, you press **Scan**, then **Save**. It was written for a real household, for someone who rarely uses a computer, and almost every technical choice comes from that.

## Problem and objectives

The archive has to keep working for years without anyone looking after it. That translates into three constraints:

- **No Internet.** No server, no subscription, no data leaving the PC. OCR runs offline as well.
- **One executable.** No Docker, no system services, nothing that needs regular updates. It has to keep working for years without anyone touching it.
- **Zero maintenance.** Backups, integrity checks and repairs run by themselves. The user sees a green dot, or a single sentence in plain Italian.

These are the constraints of software that must keep working once it leaves the developer's hands, and the design follows from them.

## Architecture

| Module | Responsibility |
|---|---|
| `Archivio.Core` | Database, file archive, backups, classification, page geometry |
| `Archivio.Scanning` | Scanner access, PDF/A generation, OCR |
| `Archivio.App` | User interface |
| `Archivio.Autoverifica` | Automated checks |

The core depends on neither the interface nor the scanner, so it is the part covered by the tests. Fig. 1 shows how a document moves through the system.

## Technology stack

| Layer | Technology | Role |
|---|---|---|
| Language and runtime | C#, .NET | One executable for Windows and Linux |
| User interface | Avalonia | Cross-platform desktop interface |
| Documents | PDF/A | Archival format, readable without the program |
| Search index | SQLite | Index over the archive, rebuildable from the files |
| Text recognition | Tesseract OCR | Offline OCR, so scanned text is searchable |

## Implementation

- **Capture.** Pages come from the scanner and are rotated and cropped; OCR runs offline, and each document becomes a searchable PDF/A file.
- **Classification.** For each document the program proposes a title, a folder and a date, and improves its proposals as the user corrects them.
- **Storage.** Every document is a normal PDF/A file in readable folders; SQLite holds the search index.
- **Maintenance.** Backups to a USB drive, integrity checks and repairs run by themselves; the user sees a green dot, or a single sentence in plain Italian.

## Engineering decisions

- **Files come before the database.** Every document is a normal PDF/A in readable folders. If the program disappeared, the archive would still be usable from any file manager; if the database is lost, it is rebuilt from the files.
- **Nothing deletes itself.** The bin is a folder, old backups are set aside instead of removed, damaged files go to quarantine.
- **Verified backups.** Copies to a USB drive are checked with SHA-256, rotated (7 daily, 4 weekly, 12 monthly) and used to repair damaged files automatically.
- **One library, one module.** Each external library is confined to one module: replacing it touches one project only.

## Evaluation and verification

The automated checks are a plain command-line program that exits with a non-zero code on failure. They cover file naming, dates, search, archiving, rotation and crop geometry, backup rotation, repair of damaged files and a full rebuild of the archive after losing the database. The code compiles with zero warnings from the .NET analyzers.

## Limitations and future improvements

- **One computer by design.** With no server and no network, there is no synchronization between devices: the USB backups are the only copies that leave the PC.
- **Search is as good as the OCR.** Text that the OCR misreads on a poor scan cannot be found by searching for it.
