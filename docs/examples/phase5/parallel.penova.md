---
title: 同时转动，分别停止
aspectRatio: 16:9
subtitles: auto
---

=== scene ===
title: 两个局部时钟
theme: chalkboard
layout: storyboard
camera: static-overview
hand: tip-only
pacing: crisp
---
[text] 谁先回到起点？ {size: 48, bold: true, maxw: 650, color: white, x: 0, y: -150, say: "两根半径分别在画完后开始转动。", pause: 700}
[group#pair] Pair {arrange: free, x: 0, y: 16, say: "后出发的蓝点用时更短。"}
  [node:orbit#left] Left {radius: 94, waitForEnd: true, durationMs: 6000, color: yellow, x: -170, y: 0}
  [node:orbit#right] Right {radius: 94, waitForEnd: true, durationMs: 2400, color: cyan, x: 170, y: 0}
