---
title: "Hack assembler"
line: "Turns assembly language into machine code for the Nand2Tetris computer."
area: "software"
when: "Nand2Tetris"
rank: 19
show: "index"
stack: ["C++"]
mark: "@2<br>D=A<br>@3<br>D=D+A"
repo: "https://github.com/EnejiOhieku/HackAssembler"
redirect_from: ["/projects/HackAssembler/", "/projects/HackAssembler/index/"]
---
An assembler for the 16-bit Hack computer from the book *The Elements of Computing Systems*. It reads assembly, works out labels and variables, and writes the binary the computer runs.

Its partner is the [virtual machine translator](/projects/vm-translator/), one level up.

## How it works

It reads the program twice. The first pass records where every label points. The second replaces labels and variables with addresses and writes one 16-bit instruction per line. Syntax errors and invalid instructions are reported. It is written in C++17, with separate classes for the parser, the symbol table and the code generator.
