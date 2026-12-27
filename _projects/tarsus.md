---
layout: base
title: "Tarsus"
line: "An 18-joint walking robot, designed from the circuit board to the phone app. Take it apart in your browser."
area: robotics
when: "2026, ongoing"
rank: 1
show: own
image: /assets/images/tarsus-robot-card.webp
robot: true
board: true
redirect_from: ["/projects/tarsus/index/"]
---
<header class="case-head wide">
  <h1>Tarsus</h1>
  <p class="lead">An 18-joint walking robot I am designing from scratch: body, electronics, firmware, simulator, walking AI and phone app. It is my final-year project, aimed at inspecting gas pipelines.</p>
  <p class="actions"><a class="button" href="https://github.com/EnejiOhieku/Tarsus">See the code and CAD</a></p>
</header>

<section class="block tight">
{% include robot.html %}
</section>

<div class="prose">
<p class="status"><strong>Where it stands:</strong> the CAD, the board layout and all of the software are complete, and everything runs in simulation. Nothing has been built yet. Every figure on this page is calculated or simulated, and I will replace them with measurements as the parts arrive.</p>

<h2>How it is put together</h2>
<p>Each leg has three joints. The coxa swings it forwards and back, the femur lifts it, and the tibia sets how far out the foot lands. The six femur servos carry most of the weight, so they are a stronger type than the other twelve.</p>
<p>The robot is easy to take apart. All six legs are identical, the lid lifts off its magnets without tools, and the battery slides out through its own door at the back. Under each foot, a soft cap presses on a force sensor so the robot can feel the ground.</p>
<p>The robot above moves with the real thing's walking and dancing code, translated to JavaScript and checked against the original joint by joint.</p>
</div>

<section class="block tight">
{% include video.html name="tarsus-cad" label="Tarsus in CAD, with joints being moved and the lid opened to show the board" caption="The complete assembly in CAD, moving through its joints, then opened up to show the board." w=1280 h=690 %}
</section>

<section class="block tight">
  <div class="intro">
    <h2>The controller board</h2>
    <p>I designed one board to do everything: walking, vision, charging and power for 18 servos. It passes the design rule check with no violations. Separate the layers to see the actual copper.</p>
  </div>
{% include board.html %}
</section>

<div class="prose">
<h2>Why two processors</h2>
<p>Walking has to happen on time, 50 times a second. Video arrives in large, uneven bursts. So one ESP32-S3 does nothing but walk, balance and stay safe, while a second handles the camera and the depth sensor. If vision or Wi-Fi fails, the robot can still stop by itself.</p>
<p>The same C code for the leg maths, gaits and safety limits is compiled into the firmware and the simulator. When I test a gait in simulation, I am testing the code that will run on the robot.</p>
</div>

<section class="block tight">
{% include video.html name="tarsus-simulator" label="Tarsus performing gestures in the simulator with live controls" caption="Live control in the simulator: walking, leaning, and some of its ten gestures." w=1280 h=672 %}
</section>

<div class="prose">
<h2>Learning to cross rough ground</h2>
<p>A fixed walk works on a floor and struggles on rubble. I trained a neural network to look at the ground ahead and choose speed, posture and step five times a second. It cannot move a single joint directly, so the safety limits always hold.</p>
<p>I tested it on 126 pieces of ground it had never seen, asking for the same speed each time. Some of the gain comes simply from better fixed settings, so I measured those too.</p>
<div class="scroll"><table>
  <caption>Simulated results on rough ground</caption>
  <thead><tr><th scope="col"></th><th scope="col">Usual walk</th><th scope="col">Best fixed settings</th><th scope="col">Network</th></tr></thead>
  <tbody>
    <tr><th scope="row">Distance covered, of what was asked</th><td>67%</td><td>102%</td><td>99%</td></tr>
    <tr><th scope="row">Average speed error</th><td>34%</td><td>18%</td><td><strong>12%</strong></td></tr>
    <tr><th scope="row">Runs that got less than half way</th><td>29%</td><td>7%</td><td><strong>5%</strong></td></tr>
    <tr><th scope="row">Drift off course</th><td>16°</td><td>5°</td><td>5°</td></tr>
    <tr><th scope="row">Falls</th><td>0</td><td>0</td><td>1</td></tr>
  </tbody>
</table></div>
<p>Steep slopes are still its weak spot. Above about 12 degrees it covers roughly 60% of the distance.</p>

<h2>Finding things by itself</h2>
<p>The app can send Tarsus exploring. It builds a map from the depth sensor, plans a path around obstacles, recognises everyday objects with the camera and walks up to the one you asked for. You can also tell it what to do in plain words, and a language model turns the request into steps.</p>
</div>

<section class="block tight">
{% include video.html name="tarsus-finds-ball" label="Simulated Tarsus robot searching a living room for a ball" caption="Asked to find a ball, then come home. Left: the room. Right: its camera and the map it draws. Shown at twice the speed." %}
</section>

<div class="prose">
<h2>What comes next</h2>
<p>I will print and test one leg, have the board made, and bring it up step by step on the bench. Then I will find out where the simulation was wrong.</p>
<p class="built-with"><strong>Built with</strong> KiCad, SolidCraft, C11, Zephyr, ESP-IDF, ROS 2, Zenoh, Zenbedded, MuJoCo, PyTorch, Python and Kivy</p>
<p><a class="more" href="/#work">See my other work</a></p>
</div>
