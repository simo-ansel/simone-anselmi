---
title: Self-assessment quiz platform
summary: A web application where teachers create quizzes and students take them and assess their own open answers. PHP and JavaScript without frameworks, a JSON REST API, Model-View-Presenter on both sides and a MySQL schema that keeps the data consistent.
order: 2
type: web
status: completed
stack: ['PHP', 'JavaScript', 'MySQL', 'REST', 'Docker']
highlights:
  - Frontend and backend share nothing but a JSON REST API
  - Model-View-Presenter on both sides, Strategy for grading
  - 25 automated tests; the whole system starts with one command
repo: https://github.com/simo-ansel/SelfAssessment
cover: ../../assets/work/self-assessment-quiz.png
coverAlt: 'A quiz in progress: a multiple-choice question with one answer selected, and an open question where the student compares their answer with the expected one and marks it as wrong.'
coverCaption: 'Fig. 1 · A student taking a quiz and assessing an open answer.'
specs:
  - ['Backend', 'PHP 8.2, no framework']
  - ['Database', 'MySQL 8']
  - ['Tests', '25 automated tests, unit and API integration']
  - ['Run', 'Docker Compose, one command']
---

## Overview

Teachers create quizzes with multiple-choice and open questions; students take them and get their score immediately. Open answers are not graded automatically: the student compares their answer with the expected one and assesses it (Fig. 1).

## Problem and objectives

The goal is a complete system with clear boundaries rather than a page that happens to work:

- a backend that could be replaced without touching the frontend;
- data that cannot end up half-saved or inconsistent;
- a system anyone can start with one command.

## Architecture

Frontend and backend both follow Model-View-Presenter and communicate only through a JSON REST API. The backend never generates HTML, so it could be rewritten in another language without touching the frontend.

<figure data-diagram="self-assessment-architecture">
<figcaption>Fig. 2 · Architecture. Two Model-View-Presenter applications that share nothing but a JSON contract, started together by Docker Compose.</figcaption>
</figure>

## Technology stack

| Layer | Technology | Role |
|---|---|---|
| Frontend | JavaScript, no framework | Model-View-Presenter in the browser |
| Interface | JSON REST API | The only contract between the two sides |
| Backend | PHP 8.2, no framework | Model-View-Presenter behind a front controller |
| Database | MySQL 8 | Relational schema with constraints and transactions |
| Runtime | Docker Compose | The whole system with one command |

## Implementation

Design patterns appear where they remove code, not to decorate it:

- **Strategy** for grading, one strategy per question type.
- **Observer** from views to presenters.
- **Front Controller** and **Repository** in the backend: one entry point for every request, and SQL kept out of the presenters.

Statistics come from aggregate queries, and timestamps are stored in UTC and shown in the user's time zone.

## Engineering decisions

- **The API is the boundary.** Nothing but JSON crosses it, which is what keeps both sides replaceable.
- **Consistent data.** Relational schema with constraints and cascading deletes; grading and saving an attempt happen in a single transaction.
- **Basic security.** Parameterized queries, no HTML built from user data, solutions never sent to the student, and a check that each quiz is edited only by its author.

## Evaluation and verification

25 automated tests, unit and integration against the real API, in a single script with no dependencies. The whole system starts with one Docker Compose command.

## Limitations and future improvements

- **Self-assessed by design.** The score of an open question is only as reliable as the student's own judgement: the platform supports self-assessment and does not grade free text.
