#!/bin/bash
# lighter 720p films for phones and slow connections; skips what exists, stops when the disk is nearly full
cd "$(dirname "$0")/../site/films"; mkdir -p s
for n in one-circle hold-up old-light unshell slipkey likeness wapas documentary phone elvis rockstars studio; do
  [ -s s/$n.mp4 ] && continue; [ $(df -m . | tail -1 | awk '{print $4}') -lt 200 ] && echo "disk low, stopped at $n" && exit 1
  f=$n.mp4; [ -s $f ] || f=$n-hevc.mp4
  ffmpeg -v error -y -i $f -map 0:v:0 -map 0:a:0? -vf "scale='if(gt(iw,ih),1280,540)':-2,fps=30" -c:v libx264 -preset faster -crf 27 -maxrate 1300k -bufsize 2600k -pix_fmt yuv420p -g 60 -c:a aac -b:a 96k -movflags +faststart s/tmp.mp4 && mv s/tmp.mp4 s/$n.mp4 && echo "$n $(stat -f %z s/$n.mp4)"
done; echo ALLDONE
