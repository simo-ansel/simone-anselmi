---
title: Visual quality inspection
summary: A computer vision system that detects and localizes manufacturing defects in images after learning only from defect-free products, evaluated at image and pixel level on MVTec AD.
order: 2
category: Deep learning · Computer vision
track: ai
status: planned
stack: ['Python', 'PyTorch', 'Torchvision', 'OpenCV', 'NumPy', 'scikit-learn', 'Matplotlib', 'FastAPI']
illustration: visual-inspection-cover
coverAlt: 'Schematic of the planned method: a hex nut is drawn on a grid of image patches. Patches near a scratch on its face are marked as anomalous and contour lines outline the region, like an anomaly heatmap. A score bar beside it crosses a decision threshold.'
coverCaption: 'Fig. 1 · Schematic of patch-level anomaly localization. A drawing of the method, not model output.'
specs:
  - ['Task', 'Unsupervised anomaly detection and localization']
  - ['Data', 'MVTec AD: 15 object and texture categories']
  - ['Approach', 'Pretrained CNN features, patch-level anomaly scores']
  - ['Metrics', 'Image AUROC, pixel AUROC, PRO']
  - ['Output', 'Anomaly score, decision and heatmap per image']
---

## Overview

On a production line, defects are rare, varied and often never seen before. Collecting labelled examples of every possible scratch, crack or contamination is unrealistic; collecting images of good parts is easy. This project builds an inspection system that learns what a good product looks like and flags, and localizes, anything that deviates from it.

It is a deep learning engineering project, not architecture research: it re-implements and compares established methods carefully, measures them with the standard protocol and wraps the best one in a usable inference pipeline.

## Problem and objectives

The data is **MVTec AD**, a public benchmark for industrial anomaly detection: 15 categories of objects (such as bottles, screws, hazelnuts and transistors) and textures (such as carpet, leather and wood). Training sets contain only defect-free images; test sets mix good images with defective ones, and every defect comes with a pixel-accurate ground-truth mask.

Objectives:

1. Detect whether an image contains a defect (**image level**) and where it is (**pixel level**).
2. Compare a model trained from scratch with methods built on pretrained features, under the same protocol.
3. Turn scores into decisions with a threshold chosen without looking at defective images.
4. Serve the result as an inference pipeline that returns a score, a decision and a heatmap.

## Proposed architecture

<figure data-diagram="visual-inspection-architecture">
<figcaption>Fig. 2 · Proposed architecture. Fitting reads only defect-free images; inference compares each test patch with what was seen in training.</figcaption>
</figure>

| Stage | Responsibility |
|---|---|
| Data module | Per-category loading, preprocessing and ground-truth masks; augmentation rules per category |
| Feature extractor | Frozen ImageNet-pretrained CNN, intermediate feature maps from several depths |
| Normal model | Statistics or a memory bank of patch features from defect-free images only |
| Scoring | Distance of each test patch from normality, an anomaly map, and an image score |
| Decision | Threshold calibrated on held-out defect-free images |
| Interface | Command-line batch inspection and an HTTP endpoint returning score, decision and heatmap |

## Technology stack

| Layer | Choice | Why |
|---|---|---|
| Deep learning | PyTorch, Torchvision | Training loops, pretrained backbones and feature hooks |
| Images | OpenCV, NumPy | Preprocessing, mask handling, heatmap overlays |
| Search and metrics | scikit-learn | Nearest neighbours, AUROC and curve utilities |
| Reporting | Matplotlib | Per-category curves, qualitative grids, failure galleries |
| Serving | FastAPI | A small inspection endpoint for single images |

## Planned implementation

1. **Dataset exploration.** Image counts, defect types and defect sizes per category, to understand where localization will be hard before training anything.
2. **Preprocessing.** Resize and center crop to the backbone's input size and ImageNet normalization. Augmentation is decided per category, because it can change what counts as a defect: in the metal nut category, a flipped part *is* one of the defect types, so flipping training images would teach the model that this defect is normal.
3. **Baseline trained from scratch.** A convolutional autoencoder trained on defect-free images, scoring anomalies by reconstruction error. It exercises the full training pipeline (data loaders, validation, checkpoints, fixed seeds) and shows what pretrained features add.
4. **Pretrained-feature methods.** Two published approaches, re-implemented in plain PyTorch on top of a frozen ImageNet backbone: a per-position Gaussian model of patch features scored with the Mahalanobis distance (PaDiM), and a memory bank of patch features with coreset subsampling scored by nearest-neighbour distance (PatchCore).
5. **Backbone comparison.** A lighter network (ResNet-18) against a wider one (Wide ResNet-50), trading accuracy against latency and memory, a trade-off the serving project measures in detail.
6. **Anomaly maps.** Patch scores upsampled to the input resolution and smoothed with a Gaussian filter; the image score is the maximum of the map.
7. **Threshold calibration.** Part of the defect-free training images is held out, and the threshold is set from their score distribution for a target rate of good parts rejected, without using defective images.
8. **Inference pipeline.** A command-line tool that inspects a folder and writes a report with overlays, and an HTTP endpoint for single images.

## Engineering decisions

- **Learn normality, not defects.** Defect classes are open-ended, so the system models only good parts. It needs no defect labels and can flag defect types it has never seen.
- **Frozen pretrained features first.** Features learned on ImageNet transfer well to industrial textures and shapes, need no fine-tuning and keep the method fast to fit; the from-scratch baseline makes that advantage measurable rather than assumed.
- **Re-implement, then verify.** Published methods are re-implemented from their papers and compared with their published reference results as a sanity check, before any change is made to them.
- **One model per category.** As in the benchmark protocol, and as on a real line, where each product has its own inspection station.
- **Thresholds without peeking.** AUROC needs no threshold, but a deployed inspector does. Calibrating it on defect-free data alone mirrors what is available before a line goes live.

## Evaluation strategy

| Metric | Level | What it answers |
|---|---|---|
| AUROC | Image | How well defective images are separated from good ones |
| AUROC | Pixel | How well defective pixels are separated from good ones |
| PRO (per-region overlap) | Region | Localization quality with every defect region weighted equally, so large defects do not dominate |
| Miss and false-reject rates | Image | What the calibrated threshold does on the test set |
| Latency and memory per image | System | Whether the method fits an inspection station's time budget |

- **Per category, then averaged.** Fifteen categories behave very differently; reporting only the mean would hide where the method fails.
- **Error analysis.** A gallery of missed defects and false alarms with their heatmaps, grouped by cause: small or low-contrast defects, lighting, natural texture variation, misalignment.

> **Results pending.** Per-category tables, ROC curves and qualitative heatmap grids will be added once the methods are implemented and evaluated. Until then, the heatmap in Fig. 1 is a drawing, not model output.

## Expected technical challenges

- **Memory and speed of the memory bank.** Storing patch features for a whole training set is expensive; coreset subsampling trades a little accuracy for a much smaller, faster bank.
- **Small defects at low resolution.** Thin scratches can disappear at the backbone's input size, while higher resolutions cost time and memory.
- **Faithful re-implementation.** Small preprocessing differences change results; matching the papers' details is part of the work.
- **Calibrating without defects.** The threshold has to be set from good images only, so its real miss rate is only known on the test set.

## Limitations and future improvements

- **A benchmark, not a factory.** MVTec AD images have controlled lighting and positioning; a real line adds variation the benchmark does not contain.
- **Licence.** MVTec AD is released for non-commercial use (CC BY-NC-SA 4.0), so models trained on it stay research and portfolio artifacts.
- **Next steps.** Export and optimization of the chosen model in the serving project, evaluation on a second anomaly-detection dataset, and a feedback loop where operators confirm or reject flagged parts.
