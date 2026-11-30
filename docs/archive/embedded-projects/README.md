# Archived embedded project drafts

These four case studies were written when the portfolio was positioned around embedded
software and firmware. None of them was ever built or published (they had no repository),
and they no longer reflect the portfolio's direction, so they live here, outside the
Astro content collection: the site, the project list and the CV never read this folder.

| File | Project | Former `order` |
|---|---|---|
| `climate-display.md` | E-paper climate monitor (custom PCB, ESP32-C3, OTA updates) | 1 |
| `accelerometer-driver.md` | Tested LIS3DH accelerometer driver for STM32 (SPI, DMA, host tests) | 2 |
| `sensor-node.md` | Low-power ESP32-C3 sensor node (BME280, MQTT, deep sleep) | 3 |
| `kitchen-timer.md` | Bare-metal ATmega328P kitchen timer (registers, state machine) | 4 |

The files are kept exactly as they were, including their original frontmatter
(`kind` instead of today's `category`, no `status`, no `track`).

## Skills that were tied to them

In the embedded version of `src/data/profile.ts` these skills were tied to the drafts:

| Project | Skills |
|---|---|
| `kitchen-timer` | C, GPIO, Timers and interrupts, UART, State machines |
| `sensor-node` | ESP32-C3, I2C, FreeRTOS, Low-power design, MQTT over Wi-Fi, Current measurement, ESP-IDF |
| `accelerometer-driver` | STM32 (Cortex-M4), SPI, DMA, Logic analyzer, OpenOCD and GDB, Unity and CMock, GitHub Actions |
| `climate-display` | ADC, OTA updates, KiCad PCB design, Soldering and bring-up |

## Bringing one back

1. Move the file back to `src/content/projects/`.
2. Update its frontmatter to the current schema (see `docs/adding-content.md`):
   rename `kind` to `category`, add `domains`, and set `draft: true` until it is really finished.
3. Re-add its skills to `src/data/profile.ts`.
