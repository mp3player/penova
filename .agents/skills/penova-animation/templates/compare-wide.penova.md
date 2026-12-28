---
title: 对比 · 位图与矢量图
aspectRatio: 16:9
subtitles: auto
---

=== scene ===
title: 放大以后有什么不同？
theme: blueprint
layout: storyboard
camera: static-overview
hand: tip-only
pacing: crisp
transition: crossfade
---
[text#topic] 放大后，看边缘 {x: 0, y: -155, size: 53, maxw: 780, bold: true, color: white, say: "同一个圆，放大后有什么不同？", pause: 1300}
[group#Bitmap] Bitmap {arrange: free, x: -203, y: 4, say: "位图放大，边缘出现台阶。", pause: 1400}
  [node:sketch#item-1] Outline0 {svg: "M17 44 H27 V30 H42 V17 H78 V30 H93 V44 H105 V78 H93 V91 H78 V104 H42 V91 H27 V78 H17 Z", x: 0, y: -42, w: 150, h: 150, color: white}
  [text#item-2] 位图 {x: 0, y: 66, size: 42, maxw: 800, bold: true, color: white}
  [text#item-3] 能看见像素 {x: 0, y: 124, size: 31, maxw: 800, bold: true, color: white}
[group#Vector] Vector {arrange: free, x: 203, y: 4, say: "矢量图按路径重新绘制。", pause: 1400}
  [node:sketch#item-4] Outline1 {svg: "M60 15 C120 15 120 105 60 105 C0 105 0 15 60 15 Z", x: 0, y: -42, w: 150, h: 150, color: yellow}
  [text#item-5] 矢量图 {x: 0, y: 66, size: 42, maxw: 800, bold: true, color: yellow}
  [text#item-6] 轮廓仍平滑 {x: 0, y: 124, size: 31, maxw: 800, bold: true, color: white}
