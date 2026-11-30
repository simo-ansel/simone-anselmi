---
title: Bare-metal kitchen timer
summary: The control panel of a kitchen timer on an ATmega328P, written in C directly on the registers. No Arduino libraries, a 1 ms timer tick, debounced buttons and an explicit state machine.
order: 4
kind: Bare-metal firmware
stack: ['C', 'AVR', 'avr-gcc', 'Make']
# Draft until published: uncomment and set the real repository URL.
# repo: https://github.com/simo-ansel/kitchen-timer-avr
specs:
  - ['MCU', 'ATmega328P, 16 MHz']
  - ['Peripherals', 'GPIO, Timer1, Timer2, USART0']
  - ['Libraries', 'avr-libc only, no Arduino core']
  - ['Toolchain', 'avr-gcc, avrdude, Make']
---

## Objective

Every oven and microwave has one: a few buttons, a display and a buzzer. The goal is to write that control panel the way production firmware is written, directly on the microcontroller's registers, with nothing hidden behind a library.

## Hardware

- ATmega328P on an Arduino Uno board, flashed with avrdude, without the Arduino environment.
- Four-digit seven-segment display, multiplexed. The digit commons are switched through transistors, because a fully lit digit draws more current than an AVR pin should sink.
- Three push buttons (plus, minus, start/stop) and a passive buzzer.

## Firmware

| Module | Responsibility |
|---|---|
| `tick` | Timer1 in CTC mode: a 1 ms interrupt that paces everything else |
| `display` | Multiplexing, one digit per tick, segment patterns from a lookup table |
| `buttons` | Sampling, debouncing, short and long press events |
| `buzzer` | Timer2 toggles the pin in hardware: no CPU time while it sounds |
| `timer_fsm` | States `IDLE`, `SETTING`, `RUNNING`, `PAUSED`, `ALARM` |
| `uart` | Event log over USART0, for debugging |

The interrupt only updates counters and flags. The main loop consumes the events, runs the state machine and puts the CPU in idle sleep until the next tick.

## Key decisions

- **Buttons polled in the tick, not on pin interrupts.** Mechanical bounce would fire dozens of interrupts per press, and only two pins have dedicated external interrupts. Sampling every millisecond and requiring a stable state for 20 ms is simpler and predictable.
- **One transition function.** Every state change goes through the same place, so the behavior can be read, logged and tested in one function.
- **Shared data protected explicitly.** Variables written by the interrupt are `volatile`, and multi-byte reads happen inside `ATOMIC_BLOCK`, because the 8-bit CPU reads them one byte at a time.

## Verification

Builds with `-Wall -Wextra -Werror`. Every state transition is printed on the UART log, and the countdown is checked against a reference stopwatch over a ten-minute run.
