"""Measure repeated 1080p node-mp4 exports. Run from the repository root.

Use absolute PENOVA_NODE_MODULES and PENOVA_FONT_DIR paths. The destination
must be new. Warm-up is run zero. Samples are wall seconds, Node RSS, encoder
RSS, temporary MP4 length and Node private bytes (Windows only).
"""

import argparse
import json
import os
from pathlib import Path
import subprocess
import time

import psutil

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("destination", type=Path)
parser.add_argument("script", type=Path)
parser.add_argument(
    "--runs", type=int, default=5, help="measured exports after one warm-up"
)
args = parser.parse_args()
if args.runs < 1 or not args.script.is_file():
    parser.error("provide a readable sample and a positive number of runs")
root = Path.cwd()
runner = root / ".agents/skills/penova-animation/scripts/render-script.ts"
dest = args.destination.resolve()
dest.mkdir(parents=True)
tmp = dest / "tmp"
tmp.mkdir()
env = dict(os.environ, TMP=str(tmp), TEMP=str(tmp), TMPDIR=str(tmp))
# The CLI exits after a single invocation. Use its bundled API in one process
# so that growth across calls cannot be hidden by a Node restart.
src, entry, _ = runner.read_text(encoding="utf8").rpartition("main().catch")
if not entry:
    raise RuntimeError("Unexpected runner entry point")
file = dest / "bench.ts"
file.write_text(
    src
    + """
const input=readFileSync(process.argv[2],'utf8')
for(let i=0;i<Number(process.argv[3]);i++){
 writeFileSync('step',String(i))
 await new Promise(r=>setTimeout(r,250))
 const start=performance.now()
 const data=await exportScriptToVideo(input,{fps:6,exporterId:'node-mp4',onProgress:()=>{}})
 writeFileSync(i+'.mp4', Buffer.from(await data.blob.arrayBuffer()))
 const ms=performance.now()-start
 writeFileSync(i+'.srt',data.subtitlesSrt)
 writeFileSync(i+'.json',JSON.stringify({ms,summary:data.summary,warnings:data.warnings,cues:data.project.subtitles}))
 await new Promise(r=>setTimeout(r,550))
}
writeFileSync('step','')
const before=process.memoryUsage()
for(let pass=0;pass<3;pass++){global.gc();await new Promise(r=>setTimeout(r,200))}
writeFileSync('retention.json',JSON.stringify({before,after:process.memoryUsage()}))
""",
    encoding="utf8",
)
p = subprocess.Popen(
    [
        "node",
        "--expose-gc",
        "--experimental-strip-types",
        file,
        args.script.resolve(),
        str(args.runs + 1),
    ],
    cwd=dest,
    env=env,
)
pr = psutil.Process(p.pid)
children = {}
samples = {}
while p.poll() is None:
    try:
        if not (dest / "step").exists():
            time.sleep(0.1)
            continue
        key = (dest / "step").read_text()
        if not key:
            time.sleep(0.05)
            continue
        i = int(key)
        if i not in samples:
            samples[i] = []
            if i:
                print("finished", i - 1, samples[i - 1][-1], flush=True)
        if (dest / "retention.json").exists():
            time.sleep(0.1)
            continue
        mem = pr.memory_info()
        if not children or not list(children.values())[-1].is_running():
            for c in pr.children():
                children[c.pid] = c
        ff = sum(
            c.memory_info().rss for c in list(children.values())[-1:] if c.is_running()
        )
        files = list(tmp.glob("penova-mp4-*/output.mp4"))
        size = sum(f.stat().st_size for f in files)
        samples[i].append(
            [round(time.time(), 3), mem.rss, ff, size, getattr(mem, "private", None)]
        )
    except (OSError, psutil.Error):
        pass
    time.sleep(0.1)
if p.returncode:
    raise SystemExit(p.returncode)
assert len(samples) == args.runs + 1
assert not any(tmp.iterdir()) and not any(c.is_running() for c in children.values())
(dest / "samples.json").write_text(json.dumps(samples))
for i, rows in samples.items():
    j = json.loads((dest / f"{i}.json").read_text(encoding="utf8"))
    meta = json.loads(
        subprocess.check_output(
            [
                "ffprobe",
                "-v",
                "error",
                "-show_entries",
                "stream=nb_frames,width,height,avg_frame_rate",
                "-of",
                "json",
                dest / f"{i}.mp4",
            ]
        )
    )["streams"][0]
    assert not j["warnings"], j["warnings"]
    assert int(meta["nb_frames"]) == int(j["summary"].split()[0])
    rec = dict(
        run=i,
        ms=round(j["ms"]),
        nodePeak=max(x[1] for x in rows),
        nodeEnd=rows[-1][1],
        privateEnd=rows[-1][4],
        ffPeak=max(x[2] for x in rows),
        ffEnd=rows[-1][2],
        tmpPeak=max(x[3] for x in rows),
        tmpEnd=rows[-1][3],
        bytes=(dest / f"{i}.mp4").stat().st_size,
        subtitleEnd=j["cues"][-1]["endMs"] if j["cues"] else None,
        **meta,
    )
    print(rec, flush=True)
    with (dest / "data.jsonl").open("a") as f:
        print(json.dumps(rec), file=f)
