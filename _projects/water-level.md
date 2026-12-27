---
title: "Water tank controller"
line: "Measures how full a tank is from the air pressure in a pipe, and refills it."
area: "embedded"
when: "First year"
rank: 11
show: "index"
stack: ["C++", "ESP8266", "Python", "NumPy", "HTML and JavaScript"]
repo: "https://github.com/EnejiOhieku/water_level_counter"
video: "Gbp1MIEsqkY"
image: "/assets/projects/water-level.webp"
redirect_from: ["/projects/water_level_control/", "/projects/water_level_control/index/"]
---
This controller keeps a water tank at the level you choose by opening and closing a valve. It has no float. Instead, a pressure sensor of the kind used in blood pressure monitors reads the air trapped in a pipe, which is squeezed as the water rises.

Pressure and volume do not follow a straight line, so I measured both by hand, fitted a curve with NumPy and put its coefficients in the firmware. An ESP8266 serves a web page for watching the level and changing the settings.

## Three ways to run

- **Fill once:** fill the tank, then stop.
- **Keep full:** top it up whenever it drops a litre below the limit.
- **Closed:** keep the valve shut, whatever the level.

An LCD on the box shows the volume in litres and the current mode. The controller makes its own Wi-Fi network, so the web page works without internet. I built it in the second semester of my first year.
