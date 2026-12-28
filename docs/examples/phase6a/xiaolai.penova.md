---
title: Penova 试写板
aspectRatio: 16:9
subtitles: off
---

=== scene ===
title: 手写与抬笔
theme: chalkboard
font: xiaolai
layout: storyboard
camera: static-overview
hand: tip-only
pacing: crisp
---
[text#headline] 先找到服务器 {x: 0, y: -151, size: 52, bold: true, maxw: 790, color: white, pause: 450}
[text#body] 圆心到圆上各点的距离 {x: 0, y: -65, size: 36, maxw: 790, color: white, pause: 550}
[text#latin] DNS / IP {x: -230, y: 30, size: 34, maxw: 300, color: yellow, pause: 300}
[text#math] sin(x − t) {x: 0, y: 30, size: 34, maxw: 300, color: white, pause: 300}
[text#number] 1080P {x: 230, y: 30, size: 34, maxw: 300, color: yellow, pause: 450}
[shape:circle#ring] Ring {w: 78, h: 78, x: -230, y: 135, color: white, pause: 300}
[node:sketch#arrow] Arrow {svg: "M10 62 Q56 54 110 59 M92 45 L110 59 L92 74", x: 0, y: 135, w: 145, h: 78, color: yellow, pause: 300}
[node:annotate] Mark {target: "#number", style: underline, color: yellow, pause: 1000}
