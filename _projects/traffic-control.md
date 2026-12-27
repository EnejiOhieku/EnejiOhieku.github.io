---
title: "Traffic lights that count cars"
line: "A working model junction that gives the busiest road more time."
area: "embedded web"
when: "Second year"
rank: 10
show: "index"
stack: ["C++", "Arduino", "ESP8266", "Python", "Django"]
repo: "https://github.com/EnejiOhieku/traffic_control_system"
video: "jsNf7KCeVmA"
image: "/assets/projects/traffic.webp"
redirect_from: ["/projects/traffic_control_system/", "/projects/traffic_control_system/index/"]
---
A model of a multi-road junction whose lights react to how much traffic is waiting. The controller works in real time on an Arduino, and an ESP8266 sends the data to a Django site where the junction can be watched and its traffic analysed.

It is a small demonstration of an idea that could be scaled up by counting vehicles with cameras.

## How the work is split

- **An ESP8266** reads infrared sensors on three roads, counts vehicles and works out how busy each road is.
- **An Arduino Nano** runs the lights and an LCD, and changes the timing from those numbers.
- **A Django site** shows the lights, traffic levels and counts, and lets an operator take over for maintenance or an emergency.

I built it in the second semester of my second year.
