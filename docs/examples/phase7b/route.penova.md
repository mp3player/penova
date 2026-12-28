---
title: 从校门去图书馆
aspectRatio: 16:9
subtitles: auto
---

=== scene ===
title: 校园寻路
theme: chalkboard
font: xiaolai
layout: storyboard
camera: static-overview
hand: tip-fade
pacing: crisp
transition: crossfade
---
[text#topic] 过了花园往哪走？ {x: 0, y: -166, size: 46, maxw: 780, bold: true, color: white, say: "从校门出发，去图书馆。", pause: 1430}
[group#gate] gate {arrange: free, x: -265, y: 64, say: "先找到校门。", pause: 1080}
  [node:sketch#arch] Ink {svg: "M0 83 V20 H121 V83 H104 V40 H17 V83 Z M0 20 L60 0 L121 20", x: 0, y: -20, w: 122, h: 94, color: cyan}
  [text#start] 校门 {x: 0, y: 55, size: 33, maxw: 780, bold: true, color: cyan}
[group#path] path {arrange: free, x: -88, y: 51, say: "向右走到花园。", pause: 1350}
  [node:sketch#right] Ink {svg: "M0 15 H145 M129 0 L145 15 L129 30", x: -38, y: 0, w: 192, h: 48, color: yellow}
  [node:sketch#tree] Ink {svg: "M20 58 V39 C-10 42 -5 8 15 10 C20 -10 56 9 41 21 C56 39 29 45 20 39", x: 115, y: -7, w: 70, h: 78, color: cyan}
  [text#park] 花园 {x: 115, y: 67, size: 33, maxw: 780, bold: true, color: cyan}
[group#turn] turn {arrange: free, x: 30, y: -51, say: "在花园这里，向上走。", pause: 1400}
  [node:sketch#up] Ink {svg: "M14 86 V0 M0 17 L14 0 L28 17", x: 0, y: 0, w: 46, h: 109, color: yellow}
[group#end] end {arrange: free, x: 216, y: -67, say: "箭头尽头就是图书馆。", pause: 1860}
  [node:sketch#book] Ink {svg: "M0 0 Q31 -4 56 13 Q80 -4 112 0 V69 Q82 66 56 80 Q30 66 0 69 Z M56 13 V80", x: -106, y: -19, w: 114, h: 88, color: yellow}
  [text#place] 图书馆 {x: 32, y: -18, size: 38, maxw: 780, bold: true, color: yellow}
