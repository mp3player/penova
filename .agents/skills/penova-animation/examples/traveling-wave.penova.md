---
title: 波峰往哪边走？
aspectRatio: 16:9
subtitles: auto
---

=== scene ===
title: 正弦行波
theme: chalkboard
layout: storyboard
camera: static-overview
hand: tip-only
pacing: crisp
---
[text#question] 波峰往哪边走？ {size: 49, maxw: 710, x: 0, y: -157, color: white, say: "盯住一个波峰，看它往哪边走。", pause: 600}
[node:wave#signal] Signal {title: "sin(x − t)", source: formula, fn: "sin(x-t)", domain: "0..12.5664", yrange: "-1.2..1.2", samples: 144, speed: 1, w: 570, h: 230, color: cyan, x: 0, y: 20, say: "时间增加，波峰向右移动。", minPlayMs: 6600}
