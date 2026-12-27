---
title: "Gas leak alarm"
line: "Smells a gas leak, sounds an alarm, then texts and calls you."
area: "embedded"
when: "Second year"
rank: 11.5
show: "index"
stack: ["C++", "Arduino", "MQ gas sensor", "GSM module"]
mark: "Gas 82%<br>Calling you"
repo: "https://github.com/EnejiOhieku/GasDetector"
---
An Arduino watches a gas sensor and works out how strong the gas is, from 0 to 100%. When it finds a leak, a buzzer sounds and beeps faster as the gas builds up, and a GSM module sends a text message. Above 80% it also phones you.

I built it in the first semester of my second year to learn how sensors and mobile networks fit into one small system.
