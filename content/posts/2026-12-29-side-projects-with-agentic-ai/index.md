---
title: "Side Projects in the Background: Santa Simulator and Draw a City"
date: "2026-12-29"
summary: "How an agentic AI coding assistant, run entirely from the terminal, turned a few spare evenings into two playable side projects: a WebXR sleigh game and a coloring book that comes alive in 3D."
bundle: true
thumbnail: "thumb.jpg"
tags: ["AI", "Claude Code", "BabylonJS", "WebXR", "Side Projects"]
---
# Introduction
A few years ago a side project meant a weekend of setup, a few false starts, and a half-finished demo that lived on my hard drive. This week I shipped two playable browser games, and most of the work happened in the background of ordinary days: a few minutes before dinner, a quick fix while the kettle boiled, a longer session late at night.

The two projects are **[Santa Simulator](/projects/santa-simulator/)**, a WebXR sleigh delivery game, and **[Draw a City Vibes](/projects/draw-a-city-vibes/)**, where you color in a cartoon vehicle, scan it, and watch it drive into a busy 3D city. Both were built with Babylon.js, and both were built from the terminal with Claude Code.

# Santa Simulator
Santa Simulator started on December 20 and went through roughly two dozen commits over five days. The game has a sleigh you steer with the reins, rooftops to land on, chimneys to slide down, and presents to toss under a tree before the clock runs out. It runs on desktop, on a phone held sideways, or in a VR headset.

The commit history reads like a conversation with a collaborator:

- *Santa Simulator: WebXR sleigh delivery game in Babylon.js*
- *Add phone mode: touch controls, tilt steering, mobile HUD/menu*
- *Storybook visual overhaul: smooth textured models, PBR materials, shadows, sky and quality tiers*
- *Fix phantom mushing, roof snapping, stuck throws and stale transitions*
- *VR haptics, Rudolph's turbo, near-miss bonuses and happier reindeer*

Each of those lines was a request I made in plain language, followed by a loop of running the game, noticing what looked wrong, and saying so. The phone controls, the reindeer head bobbing, and the landing assist all came out of that loop.

# Draw a City Vibes
The city project came together even faster. Its history starts on December 28 and it has a short, focused run of commits: the coloring-sheet scanner, drive-it-yourself controls for keyboard, touch and phones, an augmented reality mode for Android and Quest, and finally a GitHub Pages deploy so anyone can try the live build.

The interesting part is the scanner. A child's coloring sheet has to be recognized from a phone camera, with corner markers and a square code, and the result has to become a 3D model with the same colors. That is the kind of problem that used to take a week of research. Here it was a conversation about what the sheet should look like, followed by testing with real markers and real paper, then adjusting.

# Working from the terminal
Everything for both projects happened in a terminal. Claude Code runs there, reads the repository, edits files, runs the test suites and the build, and makes commits. I work in the same terminal, so the loop is short: describe what I want, watch the change land, run it, and correct it.

A few habits made this work well:

- **Small, named commits.** Each change is a single idea, so the history explains itself and rolling back is easy.
- **Tests alongside features.** The city has unit tests and browser tests for the scanner, the drive controls, and the server. Running them after each change catches regressions the assistant and I would otherwise miss.
- **Plain-language requests with real feedback.** "The bus drifts to the left when I turn" was more useful than a detailed spec, as long as I ran the game and reported what I saw.
- **Documentation that stays current.** Both repos have READMEs that describe how to run and play them, updated as features landed.

# Why this matters for side projects
Agentic AI changes the economics of small projects. The expensive part of a side project has always been the gap between an idea and a first working version. When an assistant can read the code, make the change, and check its own work, that gap shrinks to an evening. The projects stop being a weekend commitment and become something you can nudge along while the rest of life happens.

That does not mean the human stops mattering. Someone still has to decide that the reindeer should look happier, that the coloring sheet should be easy to print, and that the landing should feel fair. The assistant handles the mechanics. The fun is still a choice.

# Try them
- **[Santa Simulator](https://corey255a1.github.io/Santa_Vibes/)**: [source on GitHub](https://github.com/Corey255A1/Santa_Vibes)
- **[Draw a City Vibes](https://corey255a1.github.io/Draw_A_City_Vibes/)**: [source on GitHub](https://github.com/Corey255A1/Draw_A_City_Vibes)

If you build something like this yourself, I would like to hear what it turned into.
