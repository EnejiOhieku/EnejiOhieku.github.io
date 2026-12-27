---
title: "loco-pico"
line: "The smallest useful ROS 2 device: a blinking light that reports itself over one USB cable."
area: "embedded"
when: "2026"
rank: 6
show: "index"
stack: ["C", "Zephyr RTOS", "Pico-ROS", "Zenoh", "RP2040", "RP2350", "ESP32-S3"]
mark: "LED on<br>LED off<br>LED on"
repo: "https://github.com/EnejiOhieku/loco-pico"
redirect_from: ["/projects/loco-pico/index/"]
---
loco-pico is starter firmware for connecting a microcontroller to ROS 2. It blinks a light and publishes its state as a normal ROS 2 topic. One USB cable carries both power and data, and nothing extra has to run on the computer beyond a standard Zenoh router.

The same code builds for the Raspberry Pi Pico, the Seeed XIAO RP2350 and the ESP32-S3. The repository fetches every dependency itself and builds all three boards on each change, so a new project can start from something that works.
