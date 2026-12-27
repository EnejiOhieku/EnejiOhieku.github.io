---
title: "Connect N"
line: "Four in a row, on a board of any size, against a friend or the computer."
area: "software"
when: "High school"
rank: 23
show: "index"
stack: ["Python", "Pygame"]
repo: "https://github.com/EnejiOhieku/connect_n"
video: "Qhpq1kikKgo"
image: "/assets/projects/connect-n.webp"
redirect_from: ["/projects/connect_n/", "/projects/connect_n/index/"]
---
A game that covers everything from tic-tac-toe to connect four and beyond: choose the size of the board and play against a friend or a computer opponent. I wrote it in my last year of high school.

## How it plays

The number in a row you need grows with the board: three on a 3 by 3 board, four up to 7 by 7, and five on anything larger.

The computer opponent finishes its own lines when it can, blocks yours when it must, and otherwise builds towards a win. The game works out every possible winning line for the chosen board size at the start, so checking for a winner is quick.
