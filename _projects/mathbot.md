---
title: "Self-driving robot for the World Robot Olympiad"
line: "A simulated robot that finds its way around a competition field by camera."
area: "robotics"
when: "Third year"
rank: 9
show: "index"
stack: ["ROS 2", "Python", "C++", "Gazebo", "OpenCV", "URDF and Xacro"]
repo: "https://github.com/EnejiOhieku/World_Robot_Olympiad_mathbot"
video: "UGpp_M0Xb5Y"
image: "/assets/projects/mathbot.webp"
redirect_from: ["/projects/mathbot/index/"]
---
I modelled a competition field and a robot in URDF, with realistic mass, inertia and friction, and ran them in Gazebo. A ROS 2 node reads the robot's camera, processes the picture with OpenCV and sends the driving commands.

The design follows World Robot Olympiad rules, and I presented it with a team as a first step towards the physical robot. I built it in my third year to put my ROS 2 training and my theory of machines course to work.

## Driven by keyboard

{% include youtube.html id="RFW0DlEDowk" title="Robot driven by keyboard in Gazebo" %}
