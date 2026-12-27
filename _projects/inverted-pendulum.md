---
title: "Balancing pendulum"
line: "A rod that swings itself upright and stays there. Built, and tested by a ros-controls maintainer too."
area: "robotics embedded"
when: "2026"
rank: 5.5
show: "index"
stack: ["C++", "Zephyr RTOS", "ESP32-S3", "ros2_control", "Zenbedded", "AS5600 encoder", "Stepper motor", "LQR control"]
repo: "https://github.com/ros-controls/zenbedded/tree/master/demos/inverted_pendulum"
image: "/assets/projects/pendulum.webp"
show_image: false
redirect_from: ["/projects/rotary_inverted_pendulum/", "/projects/rotary_inverted_pendulum/index/"]
---
{% include video.html name="pendulum" w="640" h="360" label="The red pendulum rig swinging its rod upright and balancing it" caption="The real rig: the rod swings up from hanging, then stays balanced." %}

A rotary inverted pendulum is a classic test for a control engineer. A motor can only turn an arm sideways, yet it has to swing a loose rod up and keep it standing. I built one as the main demo for [Zenbedded](/projects/zenbedded/), and it runs on the real rig. There are more videos in [my pull request](https://github.com/ros-controls/zenbedded/pull/89).

> Tested on the hardware, it works great!

Christoph Fröhlich, who works on ros-controls, wrote that after [running it on their own hardware](https://github.com/ros-controls/zenbedded/pull/89).

## How it stays up

- **Swing-up.** The controller tracks the rod's energy and moves the arm to add more, until the rod has just enough to reach the top.
- **Catch.** Near the top it checks that it can hold the rod, then blends in the balancing controller so the arm does not jerk.
- **Balance.** A full-state LQR controller uses the angle and speed of both the arm and the rod. If the rod falls too far, the swing-up starts again.

## My part

I wrote the ESP32-S3 firmware that reads the magnetic encoder and drives the stepper motor, over Wi-Fi or a USB cable, and the swing-up and balance controller. I also tested the firmware on the rig and fixed what that turned up.

kamal2730 on GitHub wrote the first balancing controller and the simulated pendulum. The mechanical design comes from [Henrique Ferrolho's open source pendulum](https://github.com/ferrolho/rotary-inverted-pendulum).
