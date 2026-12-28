---
title: 勾掉两件，还剩几件？
aspectRatio: 16:9
subtitles: auto
---

=== scene ===
title: 勾掉两件，还剩几件？
theme: chalkboard
font: xiaolai
layout: storyboard
camera: static-overview
hand: tip-fade
pacing: crisp
transition: crossfade
---
[group#one] one {arrange: free, x: -1, y: 0, say: "早上，我写下三件事。", pause: 650}
  [text#title] 勾掉两件，还剩几件？ {x: 1, y: -166, size: 42, bold: true, maxw: 930, color: white}
  [node:sketch#box0] Ink {svg: "M0 0 L24 0 L24 24 L0 24 Z", x: -235, y: -59, w: 41, h: 41, color: white}
  [text#task0] 写稿 {x: -138, y: -59, size: 35, bold: true, maxw: 930, color: white}
  [node:sketch#box1] Ink {svg: "M0 0 L24 0 L24 24 L0 24 Z", x: -235, y: 5, w: 41, h: 41, color: white}
  [text#task1] 录音 {x: -138, y: 5, size: 35, bold: true, maxw: 930, color: white}
  [node:sketch#box2] Ink {svg: "M0 0 L24 0 L24 24 L0 24 Z", x: -235, y: 69, w: 41, h: 41, color: white}
  [text#task2] 剪片 {x: -138, y: 69, size: 35, bold: true, maxw: 930, color: white}
[group#two] two {arrange: free, x: -1, y: 0, say: "我刚做完两件。", pause: 810}
  [node:sketch#ticka] Ink {svg: "M0 11 L10 22 L33 0", x: -228, y: -64, w: 57, h: 45, color: yellow}
  [node:sketch#tickb] Ink {svg: "M0 11 L10 22 L33 0", x: -228, y: 0, w: 57, h: 45, color: yellow}
[group#three] three {arrange: free, x: -1, y: 0, say: "又来了两件，我开始着急了。", pause: 1380}
  [text#new] 临时加单 {x: 145, y: -79, size: 29, bold: true, maxw: 930, color: cyan}
  [node:sketch#boxx] Ink {svg: "M0 0 L24 0 L24 24 L0 24 Z", x: 66, y: -19, w: 41, h: 41, color: cyan}
  [text#taskx] 改图 {x: 163, y: -19, size: 35, bold: true, maxw: 930, color: cyan}
  [node:sketch#boxy] Ink {svg: "M0 0 L24 0 L24 24 L0 24 Z", x: 66, y: 45, w: 41, h: 41, color: cyan}
  [text#tasky] 回信 {x: 163, y: 45, size: 35, bold: true, maxw: 930, color: cyan}
  [text#ans] 还剩 3 件 {x: 1, y: 143, size: 39, bold: true, maxw: 930, color: yellow}
