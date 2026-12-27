---
title: "Zenbedded"
line: "Small microcontrollers as full members of a ros2_control robot, with no bridge program in between."
area: "robotics"
when: "2026, ongoing"
rank: 2
show: "own"
stack: ["C++20", "Zephyr RTOS", "ros2_control", "Zenoh", "zenoh-pico", "MicroCDR", "ESP32-S3"]
repo: "https://github.com/ros-controls/zenbedded"
link: {"name": "Read the documentation", "url": "https://control.ros.org/rolling/doc/zephyr-zenoh-integration/doc/index.html"}
image: "/assets/projects/zenbedded.webp"
show_image: false
redirect_from: ["/projects/rotary_inverted_pendulum/", "/projects/rotary_inverted_pendulum/index/", "/projects/zenbedded/index/"]
---
Zenbedded is an open source project of the ros-controls organisation, the people behind ros2_control. Normally a microcontroller needs a helper program on the computer before ROS 2 can talk to it. Zenbedded removes that step: the chip speaks Zenoh, the same protocol ROS 2 can use, so it shows up as ordinary robot hardware.

I committed its first code in June 2026 and have made 31 commits since, more than any other contributor as of December 2026.

## What I built

- **The client library on the chip.** `zenbedded_rcl` publishes state and receives commands. I later split its lock-free double buffer into a class of its own, so a fast sensor thread never waits for the network.
- **Two ways to send data.** Tier 1 uses standard ROS 2 messages that any node can read. Tier 2 packs values straight from a schema, which keeps messages as small as possible. I added the step that generates the packing code at build time.
- **A USB connection.** The board can appear as a network device over its USB cable, as an alternative to Wi-Fi.
- **The host side.** I moved the hardware interface to newer real-time-safe types and lifecycle methods from ros2_control.
- **Tests and tooling.** End-to-end tests for both tiers, tests that run in parallel without clashing, and the shared base for the demos.

![How the host and the microcontroller connect](/assets/projects/zenbedded-architecture.webp)

## The pendulum that balances itself

The main demo is a rotary inverted pendulum: a motor turns an arm sideways to keep a loose rod standing on its end. An ESP32-S3 reads the angle and drives the stepper motor. The controller runs on the computer inside ros2_control.

I wrote the firmware for both tiers and the controller. It swings the rod up by pumping energy into it, then hands over to a full-state LQR controller that holds it upright. The demo can also run without any hardware.

The rig's mechanical design and 3D model come from [Henrique Ferrolho's open source pendulum](https://github.com/ferrolho/rotary-inverted-pendulum).

## Some of my pull requests

- [#89, swing-up and LQR balance controller](https://github.com/ros-controls/zenbedded/pull/89)
- [#92, USB connection alongside Wi-Fi](https://github.com/ros-controls/zenbedded/pull/92)
- [#103, real-time-safe hardware interface](https://github.com/ros-controls/zenbedded/pull/103)
- [#105, standalone lock-free double buffer](https://github.com/ros-controls/zenbedded/pull/105)
- [#119, parallel tests without clashes](https://github.com/ros-controls/zenbedded/pull/119)
