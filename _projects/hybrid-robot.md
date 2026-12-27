---
title: "Hybrid robot"
line: "One robot, two modes: drive it and its arm by hand, or let it find its own way."
area: "robotics"
when: "MCE321 course"
rank: 8
show: "index"
stack: ["C++", "ESP32", "MPU6050", "PID control", "Inverse kinematics"]
repo: "https://github.com/EnejiOhieku/HybridRobot"
video: "uTofnOyHXvk"
image: "/assets/projects/hybrid-robot.webp"
redirect_from: ["/projects/hybrid_robot/", "/projects/hybrid_robot/index/"]
---
A team project for the Mechatronics Design and Robotics course. The robot has two driven wheels, a three-joint arm with a gripper, and an ESP32 in charge of both.

By hand, a PS3 controller moves the wheels and the arm. On its own, the robot sweeps a distance sensor from side to side on a stepper motor, picks the clearest direction and drives around obstacles. A motion sensor and PID control keep its lines straight and its turns accurate.

## The parts working together

- **Arm:** inverse kinematics turns "move the gripper there" into angles for three joints.
- **Heading:** an MPU6050 tracks how the robot is turned, and PID controllers correct it.
- **Obstacles:** an ultrasonic sensor on a stepper motor looks around when something is in the way.
- **Modes:** the same controller switches between driving by hand and driving itself.
