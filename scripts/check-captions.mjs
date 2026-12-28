// Integration check for Penova's 1080p landscape and portrait fixtures with visible, distinct captions.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';

const dir = process.argv[2];
if (!dir) throw Error('Usage: node scripts/check-captions.mjs <single MP4 output directory>');
function single(suffix) {
  const names = readdirSync(dir).filter(n => n.endsWith(suffix));
  assert.equal(names.length, 1, 'Expected a single ' + suffix);
  return join(dir, names[0]);
}
const { project } = JSON.parse(readFileSync(single('.penova.json'), 'utf8'));
const srt = readFileSync(single('.srt'), 'utf8').trim().split(/\r?\n\r?\n/);
function clock(v) {
  const [h,m,s,ms] = v.split(/[:,]/).map(Number);
  return ((h * 60 + m) * 60 + s) * 1000 + ms;
}
const cues = srt.map(block => {
  const [, times, ...text] = block.split(/\r?\n/);
  const [startMs, endMs] = times.split(' --> ').map(clock);
  return { startMs, endMs, text: text.join('\n') };
});
assert.deepEqual(cues, project.subtitles.map(({startMs,endMs,text}) => ({startMs,endMs,text})));
const video = single('.mp4');
const [a,b] = execFileSync('ffprobe', ['-v','error','-select_streams','v:0','-show_entries',
  'stream=avg_frame_rate','-of','csv=p=0',video], {encoding:'utf8'}).trim().split('/').map(Number);
const fps = a/b;
// Detect actual visual transitions in the central caption strip, independent of JSON.
const portrait = project.aspectRatio === '9:16';
const isStoryboard = project.scenes.every(scene => scene.layoutMode === 'storyboard');
const centerY = portrait ? 1920 * (isStoryboard ? 0.73 : 0.89) : 1080 * 0.89;
const stripHeight = portrait ? 100 : 36;
const crop = [280, stripHeight, (portrait ? 540 : 960) - 140, Math.round(centerY - stripHeight / 2)];
const bytes = execFileSync('ffmpeg', ['-loglevel','error','-i',video,'-vf',
  `crop=${crop.join(':')},format=gray`,'-f','rawvideo','-'], {maxBuffer:128*1024*1024});
const size = 280 * stripHeight;
const deltas = [];
for(let i=size;i<bytes.length;i+=size) {
  let delta=0;
  for(let j=i;j<i+size;j++) delta+=Math.abs(bytes[j]-bytes[j-size]);
  deltas.push(delta/size);
}
const times = [...new Set(cues.flatMap(c => [c.startMs,c.endMs]))].filter(t => t>0);
for (const t of times) {
  const frame=t*fps/1000;
  const nearby = [Math.floor(frame), Math.ceil(frame), Math.floor(frame) + 1];
  assert.ok(nearby.some(i => deltas[i-1]>3), 'No visible caption change within one frame of '+t+' ms');
}
console.log(cues.length+' cues match JSON, '+times.length+' visible boundaries verified at '+fps+' fps');
