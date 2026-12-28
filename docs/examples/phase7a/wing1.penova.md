---
title: 机翼怎样获得升力？
aspectRatio: 16:9
subtitles: auto
---

=== scene ===
title: 机翼怎样获得升力？
theme: chalkboard
font: xiaolai
layout: storyboard
camera: static-overview
hand: tip-fade
pacing: crisp
transition: crossfade
---
[group#one] one {arrange: free, x: -1, y: 0, say: "看水平来流中的机翼。", pause: 800}
  [text#title] 机翼怎样获得升力？ {x: 1, y: -169, size: 45, bold: true, maxw: 930, color: white}
  [node:sketch#foil] Ink {svg: "M0 25 C4 -12 84 -8 233 44 Q126 23 34 37 Q0 42 0 25 Z", x: -33, y: 18, w: 274, h: 82, color: white}
[group#two] two {arrange: free, x: -1, y: 0, say: "机翼让气流向下偏转。", pause: 1100}
  [node:sketch#wind] Ink {svg: "M0 0 Q75 0 141 80 M111 72 L141 80 L136 51", x: 203, y: 72, w: 185, h: 122, color: cyan}
  [text#air] 气流下偏 {x: 215, y: 158, size: 29, bold: true, maxw: 930, color: cyan}
[group#three] three {arrange: free, x: -1, y: 0, say: "空气给机翼向上的力。", pause: 1550}
  [node:sketch#up] Ink {svg: "M22 107 L22 0 M0 22 L22 0 L44 22", x: -51, y: -67, w: 63, h: 117, color: yellow}
  [text#force] 升力 {x: -130, y: -86, size: 36, bold: true, maxw: 930, color: yellow}
