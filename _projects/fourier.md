---
title: "Drawing with circles"
line: "Any drawing, redrawn by a chain of spinning circles."
area: "software"
when: "University"
rank: 18
show: "index"
stack: ["Python", "Pygame", "Fourier series"]
repo: "https://github.com/EnejiOhieku/fourier_series_anim"
video: "gC6GbCAuqkg"
image: "/assets/projects/fourier.webp"
redirect_from: ["/projects/fourier_series_anim/", "/projects/fourier_series_anim/index/"]
---
Give it a drawing and it finds a set of rotating arrows that, joined end to end, trace the same shape. It is the Fourier series made visible. I wrote it to see for myself what my engineering mathematics course was describing.

## How it works

1. The drawing is stored as points, each treated as one complex number.
2. A Fourier transform turns those points into circles, each with its own size, speed and starting angle.
3. Each frame adds the circles end to end, and the tip of the last one draws the line. More circles give a closer match.
