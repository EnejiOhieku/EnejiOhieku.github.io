---
title: "Super tic-tac-toe"
line: "Nine small boards inside one big one, where each move decides where your opponent plays."
area: "software"
when: "Second year"
rank: 21
show: "index"
stack: ["Python", "Kivy"]
repo: "https://github.com/EnejiOhieku/super_tictactoe"
image: "/assets/projects/super-tictactoe.webp"
redirect_from: ["/projects/super_tictactoe/", "/projects/super_tictactoe/index/"]
---
Every square of the main board holds a small game of its own. Your move in a small board decides which board your opponent must play in next, so a good move here can hand them a win there. Win three small boards in a row to win the game.

The board logic is recursive, so it does not stop at two levels. The same code runs a game three levels deep, with boards inside boards inside boards.

I made it in the second semester of my second year, to turn a game that nearly always ends in a draw into one worth thinking about.
