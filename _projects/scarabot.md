---
title: "Five-bar robot arm simulator"
line: "A drawing of a parallel robot arm that shows everywhere it can reach."
area: "robotics"
when: "First year"
rank: 12
show: "index"
stack: ["C++", "SDL2", "Kinematics"]
repo: "https://github.com/EnejiOhieku/scarabot_sim"
video: "nlstPFM9l6U"
image: "/assets/projects/scarabot.webp"
redirect_from: ["/projects/scarabot_sim/", "/projects/scarabot_sim/index/"]
---
A 2D simulator for a five-bar SCARA arm, written in C++ with SDL2. It shows how the arm moves, solves its position both ways (from joint angles to the tip and back) and draws the area it can reach. I made it at the end of my first year to learn kinematics by building something.

## What you can do in it

- Turn each joint and watch where the tip goes.
- Pick a target and let the simulator find the joint angles.
- Switch between elbow-up and elbow-down to reach the same point another way.
- See the whole reachable area, worked out at start-up and saved as a picture.
