---
title: "Self-balancing robot"
line: "It never quite balanced, and working out why taught me the most."
area: "robotics"
when: "First year"
rank: 14
show: "index"
stack: ["C++", "Arduino Nano", "MPU6500", "PID control"]
video: "CdZ0Mmat3aY"
image: "/assets/projects/self-balancing.webp"
redirect_from: ["/projects/self_balancing_robot/", "/projects/self_balancing_robot/index/"]
---
My first try at PID control: a two-wheeled robot that should stand up by itself. However much I tuned it, it would not settle.

A mechanics course later showed me the reason. The fault was in how I had built the robot, not in the numbers I was tuning.
