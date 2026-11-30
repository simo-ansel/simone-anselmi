---
title: Predictive maintenance platform
summary: An end-to-end machine learning system that predicts machine failures from process data, from validated ingestion and leakage-free evaluation to an explained prediction served by a containerized API.
order: 1
category: Machine learning engineering
track: ai
status: planned
stack: ['Python', 'pandas', 'scikit-learn', 'XGBoost', 'SHAP', 'FastAPI', 'Docker', 'pytest']
illustration: predictive-maintenance-cover
coverAlt: 'Schematic of the planned system: process records with air and process temperature, rotational speed, torque and tool wear feed a feature pipeline and a tree ensemble. The ensemble outputs a failure probability, which is compared with a decision threshold to raise or withhold a maintenance alert.'
coverCaption: 'Fig. 1 · Schematic of the planned system. An illustration of the design, not a result.'
specs:
  - ['Task', 'Binary failure prediction, five failure modes']
  - ['Data', 'AI4I 2020 (UCI), 10,000 synthetic records']
  - ['Models', 'Logistic regression, random forest, gradient boosting']
  - ['Primary metric', 'PR-AUC; precision and recall at the operating threshold']
  - ['Delivery', 'FastAPI service in a Docker image']
---

## Overview

Unplanned downtime is one of the most expensive events on a production line. This project builds a complete predictive maintenance system around a public industrial dataset: validated ingestion, leakage-free evaluation, model comparison, explanations and a tested prediction API in a container.

The emphasis is on the engineering around the model, not on squeezing the last point out of a benchmark. The deliverable is a small product: one command trains and evaluates it, one image serves it.

## Problem and objectives

Given the operating conditions of a machine, estimate the probability that it fails, in time to schedule maintenance instead of reacting to a breakdown.

The data is the **AI4I 2020 Predictive Maintenance Dataset** from the UCI Machine Learning Repository: 10,000 records with the product quality variant (L, M or H), air and process temperature, rotational speed, torque and tool wear, a machine-failure label and five failure-mode flags: tool wear (TWF), heat dissipation (HDF), power (PWF), overstrain (OSF) and random failures (RNF). About 3.4% of the records are failures.

> **The dataset is synthetic.** It was generated to reflect industrial behaviour, and its failure modes follow documented rules. A model can rediscover those rules, so a high score on AI4I says little about real machinery. The project uses it as a realistic stand-in to build and test the whole pipeline, and every result on this page will be read with that in mind.

Objectives:

1. A reproducible pipeline from the raw file to a served model, runnable with one command.
2. Evaluation without leakage, against baselines, with metrics chosen for a rare event.
3. Predictions that can be explained, globally and for a single request.
4. A tested, containerized service with a stable API contract.

Out of scope: AI4I has no per-machine history over time, so remaining-useful-life estimation is not attempted here.

## Proposed architecture

<figure data-diagram="predictive-maintenance-architecture">
<figcaption>Fig. 2 · Proposed architecture. Offline training produces one versioned artifact; the online service only loads it, validates requests and serves predictions.</figcaption>
</figure>

| Component | Responsibility |
|---|---|
| `ingest` | Download, checksum and schema validation of the raw file |
| `features` | Encoding, scaling and engineered features in one scikit-learn pipeline, fitted on training data only |
| `train` | Baselines and candidate models, cross-validated hyperparameter search, model selection |
| `evaluate` | Single held-out test evaluation, plots and a machine-readable report |
| `explain` | Global and per-prediction SHAP explanations |
| `serve` | FastAPI service that loads a versioned artifact and validates every request |

Training and serving share one artifact: the fitted preprocessing pipeline and the model are serialized together, so the service cannot transform inputs differently from training.

## Technology stack

| Layer | Choice | Why |
|---|---|---|
| Data | pandas, NumPy | Standard tooling for tabular data at this size |
| Modelling | scikit-learn, XGBoost | Pipelines and baselines; gradient boosting is the reference on tabular data |
| Explanations | SHAP | Fast, exact explanations for tree ensembles |
| Serving | FastAPI, Pydantic | Typed request validation and an OpenAPI contract |
| Packaging | Docker | The same image for local runs and deployment |
| Quality | pytest, Ruff, GitHub Actions | Tests and linting on every push |

## Planned implementation

1. **Ingestion and validation.** The raw file is downloaded once and verified against a checksum. Validation checks column types, physical ranges (temperatures in kelvin, non-negative speed and torque) and that the failure label agrees with the five mode flags. Any disagreement is counted and handled explicitly, not silently dropped.
2. **Exploratory analysis.** Distributions per product type, failure rates per mode, correlations and the physical relations between variables. The findings feed the feature and validation decisions; the notebook is a report, not part of the pipeline.
3. **Features.** One-hot encoding of the product type, scaling for the linear model, and features with a physical meaning: mechanical power from torque and angular speed, the difference between process and air temperature, and tool wear multiplied by torque as a strain proxy. Identifiers and the failure-mode flags are excluded from the inputs: the flags describe the label, so using them would leak the answer.
4. **Splits.** A stratified split into training, validation and test sets with a fixed seed. Everything that learns from data, scalers, encoders and resampling included, is fitted inside the training folds through pipelines. The test set is used once, at the end.
5. **Baselines and models.** A majority-class baseline and a single-threshold rule on tool wear, the kind of rule a maintenance team might already use, set the floor. Then logistic regression, random forest and gradient boosting, tuned with cross-validated randomized search on the training set.
6. **Class imbalance.** Class weights, resampling inside the training folds and decision-threshold tuning are compared rather than assumed.
7. **Explanations.** SHAP values for global importance and for single predictions, checked against the physics the data encodes: an explanation that contradicts it is treated as a bug to investigate.
8. **Packaging.** The fitted pipeline is serialized with its metadata: library versions, training data checksum, feature schema, threshold and evaluation summary. The service refuses to start on an artifact whose schema does not match.
9. **API and deployment.** A slim, non-root Docker image with a health check, exposing the endpoints below.

| Endpoint | Purpose |
|---|---|
| `POST /predict` | Failure probability and decision for one or more records, with optional top contributing features |
| `GET /model` | Model version, data checksum, threshold and evaluation summary |
| `GET /health` | Liveness and readiness of the loaded model |

## Engineering decisions

- **Pipelines, not notebook steps.** Every transformation lives in a fitted pipeline, so cross-validation, the test evaluation and the API run exactly the same code.
- **PR-AUC over accuracy.** With about 3% failures, a model that never predicts one is 97% accurate. Precision–recall metrics measure what matters: how many failures are caught, and at what cost in false alarms.
- **The threshold is a product decision.** It is chosen on validation data from an explicit cost ratio between a missed failure and an unnecessary inspection, stored with the model and changed as configuration, with a recorded reason.
- **Probabilities that mean something.** Maintenance planning uses the probability, not only the label, so calibration is checked and corrected only if the check shows it is needed.
- **Physical features, with a caveat.** Power and strain help any model, but on AI4I they also mirror the rules that generated the failures. Results will be reported with and without them, to show how much comes from rediscovering the generator.

## Evaluation strategy

| Metric | What it answers |
|---|---|
| PR-AUC (average precision) | Quality on a rare positive class, independent of the threshold. Primary metric for model selection |
| Precision, recall, F1 at the threshold | What the maintenance team experiences: alerts raised and failures missed |
| Confusion matrix | Absolute numbers of missed failures and false alarms on the test set |
| Recall per failure mode | Whether some failure mechanisms are systematically missed |
| Reliability curve, Brier score | Whether a predicted probability can be read as a probability |

- **Protocol.** Model selection by cross-validation on the training set, comparison on the validation set, and a single evaluation on the test set, reported with bootstrap confidence intervals.
- **Baselines first.** Every model is compared with the majority-class and tool-wear baselines; a model that does not clearly beat the simple rule is not worth serving.
- **Error analysis.** Every missed failure in the validation set is inspected by failure mode and operating conditions. Random failures happen regardless of the process parameters by construction: a model that appears to predict them is a sign of leakage, not skill.

> **Results pending.** The comparison table, precision–recall and reliability curves and the confusion matrix will appear here once the pipeline runs end to end, generated from the evaluation report rather than copied by hand.

## Expected technical challenges

- **Few positives.** About 340 failures in total leave only a few dozen in the test set, and fewer per failure mode. Metrics will be noisy, so intervals matter more than third decimals.
- **Overlapping failure modes.** A record can fail for more than one reason, so per-mode analysis has to count carefully.
- **Synthetic regularities.** The generator's rules make the problem easier than reality. Keeping that visible, instead of celebrating near-perfect scores, is part of the work.
- **Training–serving consistency.** Request validation in the API has to match the training schema exactly, units included.

## Limitations and future improvements

- **No real plant behind the data.** No sensor drift, missing readings or maintenance history, and no time series per machine: conclusions do not transfer to a factory as they are.
- **Next steps.** Time-aware validation and remaining-useful-life models on run-to-failure data, monitoring of drift in the served features, and a model registry for versioned deployments.
