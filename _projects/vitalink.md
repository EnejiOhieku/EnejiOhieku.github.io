---
title: "Vitalink"
line: "A wearable that sends a patient's vital signs to a doctor's dashboard. It won two hackathons in 2025."
area: "ai web"
when: "2025"
rank: 3
show: "feature"
stack: ["ESP32", "C++", "Python", "Django", "TensorFlow"]
repo: "https://github.com/Cavista-Hackathon-2025/vitalink"
video: "hzG4NLcfegU"
image: "/assets/projects/vitalink.webp"
redirect_from: ["/projects/vitalink/index/"]
---
Vitalink watches a patient from a distance. A wearable measures heart rate, blood oxygen and temperature, and a web dashboard shows staff who needs attention first.

It won first place twice in 2025, each time with a new version.

## Cavista Technologies Hackathon: first place, ₦2,000,000

I led Team Stark Underflow: Chidi Moses Ituma, Joshua Ituma Onyeka, Emmanuel Iseoluwa Makanjuola and me. I designed the Django backend that takes in the readings and sorts patients by urgency. The video shows this version.

## CodeFest Nigeria NIGHACK: first place

For the second version we built the wearable itself. An ESP32 reads the pulse and oxygen sensor and streams the data over Wi-Fi, and a TensorFlow model flags readings that look abnormal. [See the submission](https://github.com/HackathonNiger/submissions/tree/main/team-32-Vitalink).
