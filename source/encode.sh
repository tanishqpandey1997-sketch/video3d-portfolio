#!/bin/bash
# Small silent loops, web copies and posters. One job at a time; skips what is already there; stops when the disk is nearly full.
cd "$(dirname "$0")/../.."; O=video-folio/site; R="instagram/3 Reel - Your phone is lying"; D="$HOME/Desktop/CypherConnect Final Videos/Reels"
room(){ [ "$(df -m "$HOME" | tail -1 | awk '{print $4}')" -gt 170 ] || { echo "DISK LOW, stopped"; exit 1; }; }
enc(){ o="$1"; shift; [ -s "$o" ] && return; room; nice ffmpeg -v error -y "$@" -c:v libx264 -preset slow -pix_fmt yuv420p -movflags +faststart -f mp4 "$o.part" && mv "$o.part" "$o" && ls -la "$o" | awk '{print $5,$NF}'; }
loop(){ n=$1; f="$2"; vf="$3"; shift 3; a=(); g=""; i=0; for p in "$@"; do a+=(-ss "${p%,*}" -t "${p#*,}" -i "$f"); g+="[$i:v]$vf,fps=30,setsar=1,setpts=PTS-STARTPTS[v$i];"; i=$((i+1)); done; for ((k=0;k<i;k++)); do g+="[v$k]"; done
 enc "$O/loops/$n.mp4" "${a[@]}" -filter_complex "${g}concat=n=$i:v=1[o]" -map '[o]' -an -crf 29 -g 60; [ -s "$O/loops/$n.jpg" ] || ffmpeg -v error -y -i "$O/loops/$n.mp4" -frames:v 1 -q:v 4 "$O/loops/$n.jpg"; }
W=scale=1120:630; T=scale=480:854; F=$O/films
loop one-circle $F/one-circle.mp4 $W 13.4,7
loop hold-up $F/hold-up.mp4 $W 5.2,7.6
loop old-light "old-light/Old light - film (small).mp4" $W 32,2.8 9,2.6 54.5,2.4 66,3
loop unshell $F/unshell.mp4 $W 4.4,3 13.6,2.6 45.6,3
loop slipkey $F/slipkey.mp4 $W 1.6,7.4
loop likeness $F/likeness.mp4 $W 19.4,7
loop wapas $F/wapas.mp4 $W 12.6,7.6
loop documentary www.tanisqpandey.studio/film/cinema.mp4 $W 0,8
loop phone "$R/Reel - Phone jhooth bol raha hai.mp4" $T 0.4,7.4
loop elvis "$D/CypherConnect_Reel_elvis.mp4" $T 1,6
loop rockstars "$D/CypherConnect_Reel_rockstars.mp4" $T 1,6
loop studio "$D/CypherConnect_Reel_studio.mp4" $T 1,6
# the controller's screen: a fast cut of everything
if [ ! -s $O/loops/mix.mp4 ]; then a=(); g=""; i=0; for p in one-circle,2.6 hold-up,1.2 old-light,0.4 unshell,0.6 slipkey,1 likeness,2 wapas,3 documentary,1; do a+=(-ss "${p#*,}" -t 1.5 -i "$O/loops/${p%,*}.mp4"); g+="[$i:v]scale=1024:-2,crop=1024:576,setsar=1[v$i];"; i=$((i+1)); done; for ((k=0;k<i;k++)); do g+="[v$k]"; done; enc $O/loops/mix.mp4 "${a[@]}" -filter_complex "${g}concat=n=$i:v=1,scale=1024:576[o]" -map '[o]' -an -crf 27 -g 45; ffmpeg -v error -y -i $O/loops/mix.mp4 -frames:v 1 -q:v 4 $O/loops/mix.jpg; fi
# plain cut (left) and finished reel (right) in one file, so they can never drift apart
enc $O/loops/raw-final.mp4 -t 22 -i "$R/Clean cut.mp4" -t 22 -i "$R/Reel - Phone jhooth bol raha hai.mp4" -filter_complex "[0:v]scale=540:960,fps=30[a];[1:v]scale=540:960,fps=30[b];[a][b]hstack[o]" -map '[o]' -map 1:a -crf 28 -g 60 -c:a aac -b:a 96k
[ -s $O/loops/raw-final.jpg ] || ffmpeg -v error -y -ss 5 -i $O/loops/raw-final.mp4 -frames:v 1 -q:v 4 $O/loops/raw-final.jpg
V="-crf 25 -g 60 -c:a aac -b:a 128k"
enc $F/phone.mp4 -i "$R/Reel - Phone jhooth bol raha hai.mp4" -vf scale=720:1280 $V
for r in elvis rockstars studio; do enc $F/$r.mp4 -i "$D/CypherConnect_Reel_$r.mp4" -vf scale=720:1280 -crf 27 -g 60 -c:a aac -b:a 128k; done
enc $F/old-light.mp4 -i "old-light/Old light - film (small).mp4" -vf scale=1600:900 -crf 27 -g 60 -c:a aac -b:a 128k
echo ALLDONE; df -h "$HOME" | tail -1; du -sh $O
# lighter copies of the loops for phones
mkdir -p $O/loops/s; for f in $O/loops/*.mp4; do n=$(basename $f); [ $n = raw-final.mp4 ] && continue; [ -s $O/loops/s/$n ] || ffmpeg -v error -y -i $f -an -vf "scale='if(gt(iw,ih),720,400)':-2" -c:v libx264 -preset slow -crf 30 -pix_fmt yuv420p -g 60 -movflags +faststart $O/loops/s/$n; done
