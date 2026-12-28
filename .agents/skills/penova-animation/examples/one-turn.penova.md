---
title: 圆上的点为什么不会跑远？
aspectRatio: 16:9
subtitles: auto
---

=== scene ===
title: 圆心到圆上各点的距离
theme: chalkboard
layout: storyboard
camera: static-overview
hand: tip-only
pacing: crisp
---
[text#question] 哪个量始终不变？ {size: 49, maxw: 720, bold: true, x: 0, y: -170, color: white, say: "看黄色线段的方向和长度。", pause: 650}
[node:orbit#demo] Orbit {radius: 107, durationMs: 3200, waitForEnd: true, x: -166, y: 24, color: yellow, say: "从圆心连到圆周上的标记点。", pause: 3800}
[group#answer] Answer {arrange: free, x: 142, y: 22, say: "方向会变，半径的长度不变。", pause: 1150}
  [text] 方向改变 {size: 33, maxw: 360, color: white, x: 0, y: -34}
  [text] 长度不变 {size: 49, maxw: 360, color: yellow, bold: true, x: 0, y: 32}
