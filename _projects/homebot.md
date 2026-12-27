---
title: "HomeBot"
line: "A smart home app that builds its own screens from a description of the house."
area: "software"
when: "High school"
rank: 24
show: "index"
stack: ["Python", "KivyMD", "Language design"]
repo: "https://github.com/EnejiOhieku/HomeBot"
image: "/assets/projects/homebot.webp"
redirect_from: ["/projects/HomeBot/", "/projects/HomeBot/index/"]
---
Describe a building in a few lines of text, its rooms and what is in them, and HomeBot draws the controls to match. I designed the small language and its parser in high school, after reading Bjarne Stroustrup's *Programming: Principles and Practice Using C++*.

## The language

Each home is written as nested objects with a name, a set of rooms and the gadgets in each. A gadget is either a `switch`, such as a light, or can `regulate`, such as a fan with a speed. The app parses the text, builds the house in memory and lays out the screen from it, so adding a room means editing text and not the interface.

Gadgets know which room they belong to, so a room can tell when everything in it is off.
