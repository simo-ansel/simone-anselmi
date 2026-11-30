---
title: Document intelligence engine
summary: A retrieval-augmented system that answers questions about technical documentation with verifiable citations, refuses when its sources do not support an answer, and is measured against its own evaluation set.
order: 3
category: Applied AI · LLM engineering
track: ai
status: planned
stack: ['Python', 'sentence-transformers', 'Hugging Face Transformers', 'Qdrant', 'SQLite FTS5', 'FastAPI', 'Docker', 'pytest']
illustration: document-intelligence-cover
coverAlt: 'Schematic of the planned system: passages are highlighted in a stack of technical documents, ranked by hybrid retrieval and reranking, and assembled into an answer whose sentences cite the passages they come from. A separate branch refuses to answer when the evidence is insufficient.'
coverCaption: 'Fig. 1 · Schematic of grounded question answering. An illustration of the design, not a result.'
specs:
  - ['Task', 'Question answering over technical PDFs']
  - ['Retrieval', 'Hybrid BM25 + dense, cross-encoder reranking']
  - ['Generation', 'Configurable provider; local open-weight models supported']
  - ['Guarantees', 'Citations for every claim, explicit refusal']
  - ['Evaluation', 'Retrieval and answer metrics on a hand-built question set']
---

## Overview

Technical documentation is long, dense and full of details that matter: limits, versions, exceptions in footnotes. A chatbot that answers fluently but wrongly is worse than no answer at all. This project builds a question-answering engine for technical documents whose answers can be checked: every statement points to the passage that supports it, and when the sources do not support an answer, the system says so.

What sets it apart from a basic "chat with your PDF" demo is everything around the language model: parsing, retrieval quality, reliability, security and, above all, an evaluation that measures each of them.

## Problem and objectives

The corpus is a set of public technical manuals whose licences allow reuse; the list of documents and licences will live in the repository.

Objectives:

1. Answer factual questions about the corpus with citations at passage and page level.
2. Refuse, explicitly, when the retrieved evidence does not support an answer.
3. Extract structured information, such as parameters and their limits, into a validated schema with sources.
4. Keep the model provider configurable, and work end to end with local open-weight models.
5. Measure retrieval and answers separately, so a failure can be traced to the stage that caused it.

## Proposed architecture

<figure data-diagram="document-intelligence-architecture">
<figcaption>Fig. 2 · Proposed architecture. Ingestion builds two indexes offline; each question goes through hybrid retrieval, reranking and an evidence gate before any text is generated.</figcaption>
</figure>

| Stage | Responsibility |
|---|---|
| Parsing | Text and layout blocks from PDFs; headings, page numbers and tables preserved where possible |
| Normalization | Unicode normalization, de-hyphenation, removal of repeated headers and footers |
| Chunking | Structure-aware chunks that carry their section path and page span |
| Indexing | Dense embeddings in Qdrant, BM25 over the same chunks in SQLite FTS5 |
| Retrieval | Both indexes queried, rankings merged with reciprocal rank fusion |
| Reranking | A cross-encoder rescores the merged candidates |
| Evidence gate | Refuses before generation when no passage is relevant enough |
| Generation | Prompt with numbered sources, structured output validated against a schema |
| Verification | Every citation must point to a source that was actually provided |

## Technology stack

| Layer | Choice | Why |
|---|---|---|
| Embeddings, reranking | sentence-transformers, Hugging Face Transformers | Open models that run locally, on CPU or GPU |
| Dense index | Qdrant | Runs as a local container, with payload filters for document and section |
| Lexical index | SQLite FTS5 | BM25 ranking without another service to operate |
| Generation | Provider interface: local server or hosted API | Local models through an OpenAI-compatible endpoint (for example llama.cpp or Ollama); hosted models behind the same interface |
| API | FastAPI, Pydantic | Typed requests and responses, schema-validated model output |
| Packaging | Docker Compose | API, vector database and optional local model server together |

## Planned implementation

1. **Ingestion.** PDFs are parsed into text and layout blocks with page numbers. Text is normalized, and headers and footers that repeat on every page are removed so they do not pollute retrieval.
2. **Chunking strategies.** Fixed-size windows with overlap are compared with chunks that follow the document's headings. Each chunk stores its document, section path and page span, which become its citation.
3. **Embeddings and indexes.** Chunks are embedded in batches and stored in Qdrant together with the embedding model's name and version, so a model change forces a re-index instead of silently mixing vector spaces. The same chunks are indexed for BM25.
4. **Hybrid retrieval.** Dense search finds paraphrases; BM25 finds exact identifiers, part numbers and error codes that embeddings blur. The two rankings are merged with reciprocal rank fusion, which needs no score normalization.
5. **Reranking.** A cross-encoder reads each question and passage together and rescores the top candidates, trading some latency for precision where it matters.
6. **Context assembly.** Passages are deduplicated, ordered by their position in the document, labelled `[S1]`, `[S2]` and so on, and fitted to a token budget.
7. **Grounded generation.** The model is asked to answer only from the labelled sources, cite them for every claim, and return a fixed refusal when they are not enough. The output follows a JSON schema (answer, citations, refusal) and is validated; invalid output is retried once, then reported as an error.
8. **Structured extraction.** A second mode fills a typed schema, such as parameter, value, unit, conditions and source, from the retrieved passages, and rejects fields without a source.
9. **Logging and errors.** One structured log record per request: retrieved chunk ids, scores, latency per stage, provider, model and token counts, but no document text by default. Timeouts and retries with backoff around provider calls; if the reranker fails, the fused ranking is used and the response says so.

| Endpoint | Purpose |
|---|---|
| `POST /documents` | Ingest a document and report what was indexed |
| `POST /query` | Answer with citations, or a refusal, plus the passages used |
| `POST /extract` | Structured extraction against a named schema |
| `GET /health` | Status of the indexes and of the model provider |

## Engineering decisions

- **Retrieval is measured on its own.** Most wrong answers start with wrong passages. Separating retrieval metrics from answer metrics shows whether to fix the index or the prompt.
- **Refuse before generating.** A relevance threshold on the reranker score, calibrated on unanswerable questions, stops the pipeline before the model has a chance to improvise.
- **Citations are checked by code.** The model proposes citations; the system verifies that each one refers to a passage it actually provided, and rejects answers that cite nothing.
- **Documents are untrusted input.** Retrieved text is data, never instructions. Sources are delimited in the prompt, the model has no tools or actions it could be tricked into using, and the output must match a strict schema. No mitigation makes prompt injection impossible; the design limits what a successful one can do.
- **Provider-agnostic by design.** Generation sits behind one interface, so local and hosted models are compared on the same evaluation set, and the system does not depend on a proprietary API.

## Evaluation strategy

The evaluation set is written by hand from the corpus: questions with the passages that answer them, covering direct lookups, answers spread across sections, values in tables, **unanswerable questions** that should be refused, and documents containing **injected instructions**.

| Metric | Stage | What it answers |
|---|---|---|
| Recall@k, MRR, nDCG@k | Retrieval | Whether the right passages are found, and how high |
| Answer correctness | Generation | Graded against reference answers with a written rubric |
| Citation precision and recall | Generation | Whether cited passages support the answer, and whether supporting passages are cited |
| Faithfulness | Generation | Share of claims supported by the provided sources |
| Refusal precision and recall | System | Refusing unanswerable questions without refusing answerable ones |
| Injection success rate | Security | How often an instruction planted in a document changes the behaviour |
| Latency per stage, tokens per query | System | Cost of each stage at the chosen configuration |

- **Relevance labels by page and section**, not by chunk, so different chunking strategies can be compared on the same labels.
- **Ablations:** BM25 only, dense only, hybrid, and hybrid with reranking; each chunking strategy; each embedding model.
- **Automated grading is checked.** If a language model is used to grade answers, its grades are compared with human grades on a sample, and the agreement is reported with the results.

> **Results pending.** The evaluation set, ablation tables and per-stage latency will be published here once the system and its harness exist. No numbers are reported until they are measured.

## Expected technical challenges

- **PDF parsing.** Multi-column layouts, tables and repeated headers break naive text extraction, and parsing errors propagate to every later stage.
- **Chunk boundaries.** An answer split across two chunks may never be retrieved whole; structure-aware chunking and overlap only reduce the risk.
- **Grading free text.** Correctness and faithfulness are hard to measure automatically; human-checked samples keep automated grading honest.
- **The refusal trade-off.** A strict gate refuses answerable questions, a loose one lets the model guess. The threshold is a tuned operating point, not a constant.
- **Latency budget.** Reranking and generation dominate; caching, smaller rerankers and shorter contexts are the levers.

## Limitations and future improvements

- **Text only.** Figures, diagrams and scanned pages are not understood; a vision-language parser would be needed for them.
- **One language first.** The first version targets an English corpus; multilingual retrieval needs its own evaluation set.
- **Next steps.** Query rewriting for vague questions, answer caching, user feedback on answers as an ongoing evaluation signal, and the encoder optimized in the serving project.
