---
title: 忙了一天，清单怎么没变短？
aspectRatio: 16:9
subtitles: auto
---

=== scene ===
title: 早上九点
theme: chalkboard
font: xiaolai
layout: storyboard
camera: static-overview
hand: tip-fade
pacing: crisp
transition: crossfade
---
[group#part1] part1 {arrange: free, x: -1, y: 0, say: "忙了一整天，我的待办怎么一件也没少？", pause: 1200}
  [text#hook] 忙了一整天 {x: -194, y: -158, size: 43, bold: true, maxw: 930, color: white}
  [node:sketch#rimam] Ink {svg: "M50 0 C117 0 117 100 50 100 C-17 100 -17 0 50 0 Z M50 0 L50 8 M99 50 L91 50 M50 100 L50 92 M0 50 L8 50", x: -194, y: -31, w: 139, h: 139, color: cyan}
  [node:sketch#handsam] Ink {svg: "M0 35 L28 35 L28 0", x: -210, y: -51, w: 49, h: 54, color: yellow}
  [text#why] 清单没变短？ {x: -194, y: 91, size: 45, bold: true, maxw: 930, color: yellow}
  [node:sketch#rule] Ink {svg: "M0 4 Q102 -3 220 4", x: -194, y: 130, w: 260, h: 40, color: yellow}
[group#part2] part2 {arrange: free, x: -1, y: 0, say: "早上九点，我列下了三件事。写稿、录音、剪片。", pause: 4100}
  [text#nine] 09:00   /   待办 {x: 169, y: -133, size: 31, bold: true, maxw: 930, color: cyan}
  [node:sketch#box0] Ink {svg: "M0 0 L24 0 L24 24 L0 24 Z", x: 90, y: -61, w: 41, h: 41, color: white}
  [text#task0] 写稿 {x: 187, y: -61, size: 38, bold: true, maxw: 930, color: white}
  [node:sketch#box1] Ink {svg: "M0 0 L24 0 L24 24 L0 24 Z", x: 90, y: 9, w: 41, h: 41, color: white}
  [text#task1] 录音 {x: 187, y: 9, size: 38, bold: true, maxw: 930, color: white}
  [node:sketch#box2] Ink {svg: "M0 0 L24 0 L24 24 L0 24 Z", x: 90, y: 79, w: 41, h: 41, color: white}
  [text#task2] 剪片 {x: 187, y: 79, size: 38, bold: true, maxw: 930, color: white}

=== scene ===
title: 午间的打勾
theme: chalkboard
font: xiaolai
layout: storyboard
camera: static-overview
hand: tip-fade
pacing: crisp
transition: crossfade
---
[group#part3] part3 {arrange: free, x: -1, y: 0, say: "中午，稿子写好了，声音也录完了。", pause: 1500}
  [text#noon] 12:00   /   进度 {x: -194, y: -139, size: 31, bold: true, maxw: 930, color: cyan}
  [node:sketch#box0] Ink {svg: "M0 0 L24 0 L24 24 L0 24 Z", x: -273, y: -69, w: 41, h: 41, color: white}
  [text#task0] 写稿 {x: -176, y: -69, size: 35, bold: true, maxw: 930, color: white}
  [node:sketch#box1] Ink {svg: "M0 0 L24 0 L24 24 L0 24 Z", x: -273, y: -4, w: 41, h: 41, color: white}
  [text#task1] 录音 {x: -176, y: -4, size: 35, bold: true, maxw: 930, color: white}
  [node:sketch#box2] Ink {svg: "M0 0 L24 0 L24 24 L0 24 Z", x: -273, y: 61, w: 41, h: 41, color: white}
  [text#task2] 剪片 {x: -176, y: 61, size: 35, bold: true, maxw: 930, color: white}
  [node:sketch#ticka] Ink {svg: "M0 11 L10 22 L33 0", x: -266, y: -74, w: 57, h: 45, color: yellow}
  [node:sketch#tickb] Ink {svg: "M0 11 L10 22 L33 0", x: -266, y: -9, w: 57, h: 45, color: yellow}
[group#part4] part4 {arrange: free, x: -1, y: 0, say: "刚要剪片，又来了两件急活，改图、回信。", pause: 3200}
  [text#new] 临时加单 {x: 169, y: -139, size: 35, bold: true, maxw: 930, color: yellow}
  [node:sketch#rule] Ink {svg: "M0 4 Q102 -3 220 4", x: 169, y: -107, w: 182, h: 40, color: yellow}
  [node:sketch#boxx] Ink {svg: "M0 0 L24 0 L24 24 L0 24 Z", x: 90, y: -53, w: 41, h: 41, color: cyan}
  [text#taskx] 改图 {x: 187, y: -53, size: 35, bold: true, maxw: 930, color: cyan}
  [node:sketch#boxy] Ink {svg: "M0 0 L24 0 L24 24 L0 24 Z", x: 90, y: 15, w: 41, h: 41, color: cyan}
  [text#tasky] 回信 {x: 187, y: 15, size: 35, bold: true, maxw: 930, color: cyan}
  [text#plus] + 2 件 {x: 169, y: 83, size: 31, bold: true, maxw: 930, color: yellow}

=== scene ===
title: 晚上复盘
theme: chalkboard
font: xiaolai
layout: storyboard
camera: static-overview
hand: tip-fade
pacing: crisp
transition: crossfade
---
[group#part5] part5 {arrange: free, x: -1, y: 0, say: "晚上再看，还有三件没做，我一下就急了。", pause: 2100}
  [text#eve] 晚上还剩几件？ {x: 1, y: -158, size: 43, bold: true, maxw: 930, color: white}
  [text#pending] 剪片   改图   回信 {x: 1, y: -71, size: 34, bold: true, maxw: 930, color: cyan}
  [text#eq] 3 − 2 + 2 = 3 {x: 1, y: 2, size: 45, bold: true, maxw: 930, color: white}
  [node:sketch#rule] Ink {svg: "M0 4 Q102 -3 220 4", x: 1, y: 43, w: 318, h: 40, color: cyan}
[group#part6] part6 {arrange: free, x: -1, y: 0, say: "可把打过的勾也算上，今天我完成了两件。", pause: 2850}
  [node:sketch#boxa] Ink {svg: "M0 0 L24 0 L24 24 L0 24 Z", x: -296, y: 101, w: 41, h: 41, color: white}
  [text#taska] 写稿 {x: -199, y: 101, size: 35, bold: true, maxw: 930, color: white}
  [node:sketch#ticka] Ink {svg: "M0 11 L10 22 L33 0", x: -289, y: 96, w: 57, h: 45, color: yellow}
  [node:sketch#boxb] Ink {svg: "M0 0 L24 0 L24 24 L0 24 Z", x: -93, y: 101, w: 41, h: 41, color: white}
  [text#taskb] 录音 {x: 4, y: 101, size: 35, bold: true, maxw: 930, color: white}
  [node:sketch#tickb] Ink {svg: "M0 11 L10 22 L33 0", x: -86, y: 96, w: 57, h: 45, color: yellow}
  [text#done] 完成了 2 件 {x: 210, y: 101, size: 44, bold: true, maxw: 930, color: yellow}
