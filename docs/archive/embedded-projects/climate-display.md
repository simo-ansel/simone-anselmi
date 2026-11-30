---
title: E-paper climate monitor
summary: A complete battery-powered device. A custom PCB designed in KiCad around an ESP32-C3, an e-paper display, firmware with deep sleep and safe over-the-air updates, in its own enclosure.
order: 1
kind: Product development
stack: ['C', 'ESP-IDF', 'FreeRTOS', 'KiCad', 'SPI', 'I2C']
# Draft until published: uncomment and set the real repository URL.
# repo: https://github.com/simo-ansel/climate-monitor
specs:
  - ['PCB', 'Custom, 2 layers, designed in KiCad']
  - ['MCU', 'ESP32-C3-MINI-1 module']
  - ['Display', '2.9-inch e-paper over SPI']
  - ['Power', 'LiPo with USB-C charging']
  - ['Updates', 'OTA with automatic rollback']
---

## Objective

Everything from the earlier projects, in one finished object: a small monitor that shows temperature, humidity and pressure on an e-paper screen, is designed to run for months on a battery and updates its own firmware. Designing the board means owning every decision between the battery and the pixels.

## Hardware

- **ESP32-C3-MINI-1 module**, so the radio is already certified and the board stays a 2-layer design. The chip's built-in USB Serial/JTAG handles flashing and debugging over USB-C, without a separate USB-to-serial converter.
- **Power path:** USB-C charging for a LiPo cell and a low-quiescent-current regulator, sized for the Wi-Fi transmit peaks rather than the average draw.
- **Battery monitoring** through a resistor divider that is disconnected between measurements, so it does not drain the cell.
- **BME280 placed away from the module and the regulator**, behind a slot in the board, because their heat would otherwise bias the temperature reading.
- **E-paper display**, which keeps its image with no power at all: ideal for a device that sleeps most of the time.

## Firmware

- Wakes on a timer or on the button, measures, updates the screen and returns to deep sleep.
- Partial refresh for normal updates, with a periodic full refresh to clear ghosting.
- Reuses the BME280 driver from the sensor node and the bus abstraction from the accelerometer driver.
- Publishes readings over MQTT to the same broker as the sensor nodes.
- Over-the-air updates: a new image runs a self-check before marking itself valid; otherwise the bootloader rolls back to the previous one.

## Bring-up and verification

Bring-up follows a written checklist: rails checked for shorts and correct voltages before the module is powered, then a test firmware that exercises each peripheral in turn. Battery life is estimated from the measured current profile, as in the sensor node. OTA is tested with a deliberately broken image, to confirm the rollback.
