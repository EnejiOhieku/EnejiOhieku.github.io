---
title: "Teaching a simulated spider to walk"
line: "A reinforcement learning agent, written from the algorithm up, that learns to walk and to balance."
area: "ai"
when: "2026"
rank: 5
show: "feature"
stack: ["Python", "TensorFlow", "Gymnasium", "MuJoCo"]
repo: "https://github.com/EnejiOhieku/gymnasium-mujoco-ddpg"
image: "/assets/video/ddpg-ant.webp"
show_image: false
redirect_from: ["/projects/ddpg/index/"]
---
{% include video.html name="ddpg-ant" w=480 h=360 label="Simulated four-legged ant walking" caption="The trained agent walking in MuJoCo." %}

I implemented the DDPG algorithm in TensorFlow and trained it on two MuJoCo tasks, on an ordinary processor with no graphics card.

- **Double pendulum:** two rods stacked on a cart. It learns to balance them for the full 1,000 steps in about 300 attempts, which takes roughly three minutes, and scores 9,357.
- **Ant:** a four-legged body with eight motors. Early versions kept ending their own runs early. I rebalanced the survival reward and the cost of moving, and it walked.
