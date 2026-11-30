---
title: Model serving and optimization platform
summary: An inference platform that serves models from the other projects and measures, instead of assuming, what ONNX export, ONNX Runtime and quantization change in latency, throughput, memory and accuracy.
order: 4
category: AI systems engineering
track: ai
status: planned
stack: ['Python', 'C++', 'PyTorch', 'ONNX', 'ONNX Runtime', 'FastAPI', 'Docker', 'Linux']
illustration: model-serving-cover
coverAlt: 'Schematic of the planned benchmark: a model graph is exported to ONNX and run in three configurations, PyTorch FP32, ONNX Runtime FP32 and ONNX Runtime INT8. Each configuration feeds a latency distribution with p50 and p95 markers, and a results matrix whose cells are still empty, awaiting measurement.'
coverCaption: 'Fig. 1 · Schematic of the benchmark design. Every cell is empty on purpose: values will come from measurements.'
specs:
  - ['Workloads', 'CNN from visual inspection; text encoder from document intelligence']
  - ['Runtimes', 'PyTorch eager, ONNX Runtime (CPU; CUDA when available)']
  - ['Precision', 'FP32; INT8 dynamic and static; FP16 on GPU']
  - ['Measures', 'Size, peak memory, p50/p95 latency, throughput, accuracy change']
  - ['Serving', 'FastAPI with dynamic batching, Docker on Linux']
---

## Overview

A model that works in a notebook is not yet a service. It has to load quickly, answer within a latency budget, share hardware with other workloads and survive bursts of requests, without quietly losing accuracy on the way. This project takes models from the other projects and builds the system that runs them: export, optimization, serving, measurement.

It is a systems engineering project. Its main output is not a faster model but a **measured** answer to a practical question: for this model on this hardware, which configuration should be deployed, and what does it cost in accuracy?

## Problem and objectives

Two workloads with different computational profiles:

- **A convolutional network**: the feature extractor of the visual inspection project, dominated by convolutions on images.
- **A transformer text encoder**: the embedding model of the document intelligence project, dominated by matrix multiplications on token sequences.

Objectives:

1. Export both to ONNX and prove that the exported model computes the same thing as the original.
2. Compare execution configurations on CPU, and on GPU when one is available.
3. Measure size, memory, latency percentiles, throughput and the change in task accuracy for each configuration.
4. Serve the chosen configuration behind an HTTP API with batching, back-pressure, logging and metrics.

## Proposed architecture

<figure data-diagram="model-serving-architecture">
<figcaption>Fig. 2 · Proposed architecture. The same exported model feeds both the benchmark harness and the serving stack, so what is measured is what is deployed.</figcaption>
</figure>

| Component | Responsibility |
|---|---|
| Export | PyTorch to ONNX with dynamic batch axes; structural check and numerical comparison with the original |
| Optimization | Graph optimizations, dynamic and static INT8 quantization, FP16 conversion for GPU |
| Runtime | ONNX Runtime sessions with explicit execution providers and thread settings |
| Server | FastAPI front end, bounded request queue, dynamic batcher, inference workers |
| Benchmark harness | Repeatable latency, throughput and memory runs that write machine-readable results |
| Native client | A small C++ program on the ONNX Runtime C++ API, to separate runtime cost from Python and HTTP overhead |

## Technology stack

| Layer | Choice | Why |
|---|---|---|
| Training framework | PyTorch | Where the models come from, and the reference for correctness |
| Interchange | ONNX | One model file for several runtimes and devices |
| Inference | ONNX Runtime | Graph optimizations, quantization tooling, CPU and CUDA execution providers |
| Serving | FastAPI, Uvicorn | Asynchronous front end around a batching queue |
| Native benchmark | C++, CMake | Measures the runtime without Python in the loop |
| Deployment | Docker on Linux | Pinned versions, CPU image and optional CUDA image |
| Observability | Structured logs, Prometheus-format metrics | Latency histograms, batch sizes and queue depth per request |

## Planned implementation

1. **Baseline.** Each model runs in PyTorch eager mode in FP32, with inference mode enabled, to define the reference outputs and the latency to beat.
2. **ONNX export and validation.** Export with dynamic batch dimensions, validation with the ONNX checker, then comparison of outputs with PyTorch on real inputs within a stated numerical tolerance.
3. **ONNX Runtime.** Sessions with graph optimizations enabled, explicit thread settings and execution providers; CUDA only when a GPU is present.
4. **Quantization.** Dynamic INT8 quantization for the transformer encoder; static INT8 quantization for the CNN, calibrated on a representative image set; FP16 for GPU runs. Layers that lose too much accuracy can be kept in higher precision.
5. **Serving.** Requests enter a bounded queue; a batcher groups them up to a maximum batch size or a maximum wait of a few milliseconds; inference runs off the event loop. When the queue is full, the server answers 503 instead of letting latency grow without limit.
6. **Observability.** Structured logs with request ids; metrics for request latency, batch size, queue depth and errors; health and readiness endpoints.
7. **Deployment.** Docker images with pinned library versions, a non-root user and configuration through environment variables: model path, provider, precision, threads, batch size, maximum wait.

## Engineering decisions

- **Measure every layer separately.** Runtime-only latency (C++ and Python), end-to-end HTTP latency, and latency under concurrent load answer different questions, so they are reported separately.
- **Percentiles, not averages.** Users feel the tail. p50 describes the typical request, p95 describes the slow ones, and averages hide both.
- **Accuracy is part of the benchmark.** Every optimized configuration is re-evaluated on its source project's task metric: image AUROC for the inspection model, retrieval recall for the encoder. A faster model that is measurably worse is reported as such.
- **Batching is a trade-off.** Larger batches raise throughput and also tail latency; the maximum wait is a tuned parameter, swept and reported, not a constant.
- **Results come from files.** The harness writes JSON and CSV; tables and plots on this page are generated from them, together with the hardware and software versions they were measured on.

## Evaluation strategy

**Methodology.** One documented machine (CPU model, cores, memory, OS, kernel, library versions, power settings). Warm-up iterations discarded, then enough timed iterations for stable percentiles, with each run repeated to show its spread. Thread counts fixed and stated; the same inputs for every configuration; accuracy measured on the original evaluation sets of the source projects.

Measurements per configuration:

- model size on disk;
- peak resident memory of the serving process;
- p50 and p95 latency at batch sizes 1, 8 and 32;
- throughput under 1, 4 and 16 concurrent clients;
- change in task accuracy with respect to PyTorch FP32.

The table below is the structure the results will fill, shown here for the CNN workload. Nothing in it has been measured yet.

| Configuration | Size | Peak memory | p50 | p95 | Throughput | Accuracy change |
|---|---|---|---|---|---|---|
| PyTorch FP32 · CPU | <span class="tbd">pending</span> | <span class="tbd">pending</span> | <span class="tbd">pending</span> | <span class="tbd">pending</span> | <span class="tbd">pending</span> | reference |
| ONNX Runtime FP32 · CPU | <span class="tbd">pending</span> | <span class="tbd">pending</span> | <span class="tbd">pending</span> | <span class="tbd">pending</span> | <span class="tbd">pending</span> | <span class="tbd">pending</span> |
| ONNX Runtime INT8 dynamic · CPU | <span class="tbd">pending</span> | <span class="tbd">pending</span> | <span class="tbd">pending</span> | <span class="tbd">pending</span> | <span class="tbd">pending</span> | <span class="tbd">pending</span> |
| ONNX Runtime INT8 static · CPU | <span class="tbd">pending</span> | <span class="tbd">pending</span> | <span class="tbd">pending</span> | <span class="tbd">pending</span> | <span class="tbd">pending</span> | <span class="tbd">pending</span> |
| ONNX Runtime FP16 · GPU (optional) | <span class="tbd">pending</span> | <span class="tbd">pending</span> | <span class="tbd">pending</span> | <span class="tbd">pending</span> | <span class="tbd">pending</span> | <span class="tbd">pending</span> |

> **Results pending.** Latency distributions, throughput curves under load and the final recommendation will be added from the benchmark output, with the machine they were measured on.

## Expected technical challenges

- **Export pitfalls.** Unsupported operators, opset versions and dynamic shapes; numerical comparison with PyTorch catches silent differences that the checker does not.
- **Quantization accuracy.** Static INT8 depends on the calibration set; a poor one loses accuracy that only the task metric reveals.
- **Hardware dependence.** INT8 speed-ups depend on the CPU's instruction set, so results are valid for the measured machine and stated as such.
- **Measurement noise.** Frequency scaling, thermal throttling and background processes; repeated runs and fixed settings keep the spread visible.
- **Python in the loop.** The event loop must never block on inference, and thread counts across workers must not oversubscribe the CPU.

## Limitations and future improvements

- **One node.** No orchestration or autoscaling; the focus is on what a single, well-configured machine can do.
- **Results do not travel.** Numbers measured on one machine are evidence for that machine, not general claims about runtimes.
- **Next steps.** A comparison with a dedicated inference server such as NVIDIA Triton, TensorRT on GPU, OpenVINO on Intel CPUs, and distillation or pruning when quantization is not enough.
