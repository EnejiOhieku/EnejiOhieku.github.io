---
title: "Heat exchanger controller"
line: "An ESP32 that runs a laboratory heat exchanger, with a simulator you can try in your browser."
area: "embedded"
when: "2026"
rank: 4
show: "feature"
stack: ["ESP32", "C++", "PID control", "DS18B20", "HTML and JavaScript", "Google Gemini"]
repo: "https://github.com/EnejiOhieku/heat-exchanger-controller"
link: {"name": "Try the simulator", "url": "https://enejiohieku.github.io/heat-exchanger-controller/"}
image: "/assets/projects/heat-exchanger.webp"
image_alt: "Heat exchanger dashboard with the process diagram, performance figures and a temperature chart"
redirect_from: ["/projects/heat_exchanger_controller/", "/projects/heat_exchanger_controller/index/"]
---
A heat exchanger passes heat from a hot loop of water to a cold one. This controller runs a test rig for one: a heater, two pumps, four temperature probes and two flow meters, all on a single ESP32.

**The simulator is the quickest way to understand it.** It runs the same dashboard against a virtual rig, so you can change pumps and heater and watch the temperatures respond.

## What it does

- **Controls heat and flow.** The heater has five modes, including PID, and each pump can hold a flow rate you set.
- **Stops safely.** If the water stops, gets too hot, or a hot-side probe fails, the heater switches off and stays off until someone resets it.
- **Works out performance.** It calculates heat duty, effectiveness and log mean temperature difference as it runs.
- **Keeps going without hardware.** If a sensor fails in automatic mode, the virtual rig takes over so the system can still be shown and tested.
- **Needs no internet.** The ESP32 serves the dashboard itself, in about 17 kB, and logs data to CSV. A Gemini assistant can answer questions or change settings when a connection is available.
