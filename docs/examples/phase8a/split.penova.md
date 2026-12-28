---
title: 忙了一天，清单怎么没变短？
aspectRatio: 9:16
subtitles: custom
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
  [text#hook] 忙了一整天 {x: -16, y: -350, size: 43, bold: true, maxw: 930, color: white}
  [node:sketch#rimam] Ink {svg: "M50 0 C117 0 117 100 50 100 C-17 100 -17 0 50 0 Z M50 0 L50 8 M99 50 L91 50 M50 100 L50 92 M0 50 L8 50", x: -16, y: -245, w: 122, h: 122, color: cyan}
  [node:sketch#handsam] Ink {svg: "M0 35 L28 35 L28 0", x: -32, y: -265, w: 49, h: 54, color: yellow}
  [text#why] 清单没变短？ {x: -16, y: -155, size: 45, bold: true, maxw: 930, color: yellow}
  [node:sketch#rule] Ink {svg: "M0 4 Q102 -3 220 4", x: -16, y: -122, w: 260, h: 40, color: yellow}
[group#part2] part2 {arrange: free, x: -1, y: 0, say: "早上九点，我列下了三件事。写稿、录音、剪片。", pause: 4100}
  [text#nine] 09:00   /   待办 {x: -16, y: -62, size: 31, bold: true, maxw: 930, color: cyan}
  [node:sketch#box0] Ink {svg: "M0 0 L24 0 L24 24 L0 24 Z", x: -95, y: -12, w: 41, h: 41, color: white}
  [text#task0] 写稿 {x: 2, y: -12, size: 38, bold: true, maxw: 930, color: white}
  [node:sketch#box1] Ink {svg: "M0 0 L24 0 L24 24 L0 24 Z", x: -95, y: 41, w: 41, h: 41, color: white}
  [text#task1] 录音 {x: 2, y: 41, size: 38, bold: true, maxw: 930, color: white}
  [node:sketch#box2] Ink {svg: "M0 0 L24 0 L24 24 L0 24 Z", x: -95, y: 94, w: 41, h: 41, color: white}
  [text#task2] 剪片 {x: 2, y: 94, size: 38, bold: true, maxw: 930, color: white}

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
  [text#noon] 12:00   /   进度 {x: -16, y: -337, size: 31, bold: true, maxw: 930, color: cyan}
  [node:sketch#box0] Ink {svg: "M0 0 L24 0 L24 24 L0 24 Z", x: -95, y: -267, w: 41, h: 41, color: white}
  [text#task0] 写稿 {x: 2, y: -267, size: 35, bold: true, maxw: 930, color: white}
  [node:sketch#box1] Ink {svg: "M0 0 L24 0 L24 24 L0 24 Z", x: -95, y: -202, w: 41, h: 41, color: white}
  [text#task1] 录音 {x: 2, y: -202, size: 35, bold: true, maxw: 930, color: white}
  [node:sketch#box2] Ink {svg: "M0 0 L24 0 L24 24 L0 24 Z", x: -95, y: -137, w: 41, h: 41, color: white}
  [text#task2] 剪片 {x: 2, y: -137, size: 35, bold: true, maxw: 930, color: white}
  [node:sketch#ticka] Ink {svg: "M0 11 L10 22 L33 0", x: -88, y: -272, w: 57, h: 45, color: yellow}
  [node:sketch#tickb] Ink {svg: "M0 11 L10 22 L33 0", x: -88, y: -207, w: 57, h: 45, color: yellow}
[group#part4] part4 {arrange: free, x: -1, y: 0, say: "刚要剪片，又来了两件急活，改图、回信。", pause: 3200}
  [text#new] 临时加单 {x: -69, y: -72, size: 35, bold: true, maxw: 930, color: yellow}
  [node:sketch#rule] Ink {svg: "M0 4 Q102 -3 220 4", x: -16, y: -40, w: 282, h: 40, color: yellow}
  [node:sketch#boxx] Ink {svg: "M0 0 L24 0 L24 24 L0 24 Z", x: -95, y: 14, w: 41, h: 41, color: cyan}
  [text#taskx] 改图 {x: 2, y: 14, size: 35, bold: true, maxw: 930, color: cyan}
  [node:sketch#boxy] Ink {svg: "M0 0 L24 0 L24 24 L0 24 Z", x: -95, y: 82, w: 41, h: 41, color: cyan}
  [text#tasky] 回信 {x: 2, y: 82, size: 35, bold: true, maxw: 930, color: cyan}
  [text#plus] + 2 件 {x: 84, y: -72, size: 31, bold: true, maxw: 930, color: yellow}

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
  [text#eve] 晚上还剩几件？ {x: -16, y: -306, size: 43, bold: true, maxw: 930, color: white}
  [text#pending] 剪片   改图   回信 {x: -16, y: -219, size: 34, bold: true, maxw: 930, color: cyan}
  [text#eq] 3 − 2 + 2 = 3 {x: -16, y: -146, size: 45, bold: true, maxw: 930, color: white}
  [node:sketch#rule] Ink {svg: "M0 4 Q102 -3 220 4", x: -16, y: -105, w: 318, h: 40, color: cyan}
[group#part6] part6 {arrange: free, x: -1, y: 0, say: "可把打过的勾也算上，今天我完成了两件。", pause: 2850}
  [node:sketch#boxa] Ink {svg: "M0 0 L24 0 L24 24 L0 24 Z", x: -95, y: -67, w: 41, h: 41, color: white}
  [text#taska] 写稿 {x: 2, y: -67, size: 35, bold: true, maxw: 930, color: white}
  [node:sketch#ticka] Ink {svg: "M0 11 L10 22 L33 0", x: -88, y: -72, w: 57, h: 45, color: yellow}
  [node:sketch#boxb] Ink {svg: "M0 0 L24 0 L24 24 L0 24 Z", x: -95, y: 2, w: 41, h: 41, color: white}
  [text#taskb] 录音 {x: 2, y: 2, size: 35, bold: true, maxw: 930, color: white}
  [node:sketch#tickb] Ink {svg: "M0 11 L10 22 L33 0", x: -88, y: -3, w: 57, h: 45, color: yellow}
  [text#done] 完成了 2 件 {x: -16, y: 85, size: 44, bold: true, maxw: 930, color: yellow}

=== subtitles ===
0 -> 1650 : 忙了一整天，
1650 -> 5096 : 我的待办怎么一件也没少？
5096 -> 8666 : 早上九点，我列下了三件事。
8666 -> 12410 : 写稿、录音、剪片。
14860 -> 17310 : 中午，稿子写好了，
17310 -> 19999 : 声音也录完了。
19999 -> 23399 : 刚要剪片，又来了两件急活，
23399 -> 26357 : 改图、回信。
28807 -> 32157 : 晚上再看，还有三件没做，
32157 -> 34821 : 我一下就急了。
34821 -> 37351 : 可把打过的勾也算上，
37351 -> 40295 : 今天我完成了两件。
