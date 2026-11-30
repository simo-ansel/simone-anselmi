---
title: Tested accelerometer driver
summary: A portable C driver for the LIS3DH accelerometer on an STM32, using SPI with DMA and interrupts, unit-tested on the host with mocked hardware on every push.
order: 2
kind: Driver development
stack: ['C', 'STM32', 'SPI', 'DMA', 'Ceedling', 'GitHub Actions']
# Draft until published: uncomment and set the real repository URL.
# repo: https://github.com/simo-ansel/lis3dh-driver-stm32
specs:
  - ['MCU', 'STM32F401RE, Cortex-M4 (Nucleo board)']
  - ['Sensor', 'LIS3DH over SPI']
  - ['Tests', 'Unity and CMock (Ceedling), on the host']
  - ['CI', 'GitHub Actions: host tests and ARM build']
  - ['Debug', 'OpenOCD and GDB over ST-LINK']
---

## Objective

Drivers are where firmware meets the datasheet, and where bugs are hardest to see. The goal is a driver written and verified the way it would be in a company: independent of the board, covered by tests that run without hardware, and checked by continuous integration.

## Architecture

| Layer | Responsibility |
|---|---|
| `lis3dh` | Portable driver: configuration, data conversion, FIFO, tap detection. No STM32 code |
| `bus` | Interface of function pointers: register read, register write, burst read |
| `platform` | STM32 implementation: SPI with DMA, EXTI interrupt on the sensor's INT1 pin |
| `app` | Command line over the ST-LINK virtual serial port: `id`, `read`, `stream`, `selftest` |

The driver only talks to the `bus` interface, so the same code runs on the board and in the tests, where the bus is a mock.

## Key decisions

- **Interrupts and DMA instead of polling.** The sensor fills its FIFO and raises a watermark interrupt; the samples are then read in a single DMA transfer, leaving the CPU free.
- **Resolution handled in one place.** The LIS3DH returns left-aligned data with 8, 10 or 12 significant bits depending on the mode. The conversion to milli-g is one tested function, not arithmetic scattered across the code.
- **Errors are values.** Every driver function returns a status code: a wrong `WHO_AM_I` or a bus failure is reported, never ignored.

## Verification

Unit tests cover the initialization sequence, the data conversion in every resolution mode and the error paths. They run on every push, together with a cross-compiled build for the board. On the hardware, the sensor's built-in self-test is compared with the limits in the datasheet, and the SPI transactions are decoded with a logic analyzer.
