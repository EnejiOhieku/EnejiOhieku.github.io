---
title: "Virtual machine translator"
line: "Compiles stack machine code down to Hack assembly."
area: "software"
when: "Nand2Tetris"
rank: 20
show: "index"
stack: ["C++"]
mark: "push constant 7<br>push constant 8<br>add"
repo: "https://github.com/EnejiOhieku/VMTranslator"
redirect_from: ["/projects/VMTranslator/", "/projects/VMTranslator/index/"]
---
The next step up from my [Hack assembler](/projects/hack-assembler/). It takes code for a stack-based virtual machine and produces Hack assembly, covering arithmetic, memory segments, branching and function calls.

## What it covers

- Pushing and popping across all eight memory segments
- Arithmetic, comparison and logic commands
- Labels, jumps and conditional jumps
- Calling functions and returning from them, with the stack frame saved and restored
- Single files or whole folders, with optional start-up code
