---
title: "EnejiBot"
line: "A mobile robot with a PS3 controller, a status screen and an RFID lock."
area: "robotics"
when: "Second year"
rank: 7
show: "index"
stack: ["C++", "ESP32", "PID control", "MPU6500", "3D printing"]
video: "KNJtpKn5eZI"
image: "/assets/projects/enejibot.webp"
redirect_from: ["/projects/enejibot/index/"]
---
I built EnejiBot in the second semester of my second year. An ESP32 runs firmware I wrote in C++. It connects to a PS3 controller over Bluetooth and drives the motors, with a PID controller using the motion sensor to keep straight lines straight and turn to a chosen heading.

A small screen shows the heading, the battery level and which devices are connected. The robot stays locked until you show it an RFID card or enter a secret button combination. The servo library available at the time was unstable on the ESP32, so I wrote my own.
