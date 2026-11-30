---
title: Low-power sensor node
summary: A battery-powered ESP32-C3 node that measures temperature, humidity and pressure and publishes them over MQTT. It sleeps between readings, uploads in batches and is designed around a measured power budget.
order: 3
kind: Low-power IoT firmware
stack: ['C', 'ESP-IDF', 'FreeRTOS', 'I2C', 'MQTT', 'Python']
# Draft until published: uncomment and set the real repository URL.
# repo: https://github.com/simo-ansel/sensor-node-esp32
specs:
  - ['MCU', 'ESP32-C3 (RISC-V), Seeed XIAO board']
  - ['Sensor', 'BME280 over I2C, forced mode']
  - ['Firmware', 'ESP-IDF, FreeRTOS']
  - ['Network', 'Wi-Fi, MQTT with QoS 1']
  - ['Power', 'LiPo, deep sleep between readings']
---

## Objective

A device that runs on a battery has to spend almost all of its life asleep. The node wakes up, takes a reading, goes back to sleep, and turns the radio on only when it is worth it. Every design choice answers one question: what does it cost in battery?

## Architecture

- **Driver.** The BME280 driver is written from the datasheet: it reads the factory calibration, applies the compensation formulas and uses forced mode, so the sensor takes one measurement and returns to sleep by itself. It checks the chip ID first, because modules sold as BME280 are sometimes BMP280s without the humidity sensor.
- **Tasks.** A sensor task produces readings into a FreeRTOS queue; a network task consumes them, connects to Wi-Fi and publishes JSON messages over MQTT, waiting for the broker's acknowledgement.
- **Sleep.** Between wake-ups the chip is in deep sleep. Readings that have not been sent yet survive in RTC memory.
- **Backend.** A Mosquitto broker runs in Docker; a short Python subscriber stores the readings and plots them.
- **Configuration.** Wi-Fi credentials, broker address and intervals are set through Kconfig and never committed to the repository.

## Key decisions

- **Batched uploads.** The radio costs far more energy than the measurement, so readings are buffered in RTC memory and sent together every few wake-ups.
- **Failure is the normal case.** If Wi-Fi or the broker do not answer within a timeout, the node keeps its readings and goes back to sleep, instead of retrying until the battery is empty.
- **Measured, not guessed.** Battery life is estimated from measured current, not from datasheet figures.

## Verification

Sleep current is measured with a multimeter in series with the battery; the active phase is profiled with an INA219 sampled by a second microcontroller, and the battery life estimate comes from that profile. The failure path is tested by switching the broker off: readings stay buffered and arrive at the next successful wake-up.
