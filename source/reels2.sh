#!/bin/bash
# The reels made from 2026-12-29 on: web copy, light copy, preview, phone preview and poster. Usage: reels2.sh id (delete the old files of that id first to redo them)
cd "$(dirname "$0")/../site"; I="../../instagram"; C="scale=in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709"; E="-c:v libx264 -preset slow -pix_fmt yuv420p -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 -g 60 -movflags +faststart"
case $1 in
 cypher) f="$I/6 Reel - CypherConnect/Reel - CypherConnect (with Headlines).mp4"; p="21.4,2.6 10,2.2 26.6,2.4";;
 apna) f="$I/7 Reel - Apna sound/Reel - Apna sound (with Headlines).mp4"; p="0.8,2.4 21.2,2.2 31.6,2.4";;
 hiphop) f="$I/8 Reel - Hip hop kaise bana/Reel v9 - FINAL with song.mp4"; p="0.9,2.2 9.6,3.8";;
 dhol) f="$I/9 Reel - Dhol baje/Reel v3 - real dhol intro, with All the Stars.mp4"; p="0.4,3.4 11.6,1.8 27.4,2.2";;
 slipcam) f="$I/10 Reel - Slipkey/Reel.mp4"; p="0,3.9 23.2,2.3 28,2";;
 phone) f="$I/3 Reel - Your phone is lying/Reel - Phone jhooth bol raha hai (with logo).mp4"; p="0.4,7.4";;
esac
[ -s films/$1.mp4 ] || nice ffmpeg -v error -y -i "$f" -vf "$C:w=720:h=1280" $E -crf 25 -c:a aac -b:a 128k films/$1.mp4
[ -s films/s/$1.mp4 ] || nice ffmpeg -v error -y -i films/$1.mp4 -vf scale=540:960 $E -crf 27 -maxrate 1300k -bufsize 2600k -c:a aac -b:a 96k films/s/$1.mp4
a=(); g=""; k=0; for x in $p; do a+=(-ss ${x%,*} -t ${x#*,} -i "$f"); g+="[$k:v]$C:w=600:h=1066,fps=30,setsar=1,setpts=PTS-STARTPTS[v$k];"; k=$((k+1)); done; for ((j=0;j<k;j++)); do g+="[v$j]"; done
[ -s loops/$1.mp4 ] || ffmpeg -v error -y "${a[@]}" -filter_complex "${g}concat=n=$k:v=1[o]" -map '[o]' -an $E -crf 28 loops/$1.mp4
[ -s loops/s/$1.mp4 ] || ffmpeg -v error -y -i loops/$1.mp4 -vf scale=400:-2 $E -crf 30 loops/s/$1.mp4
[ -s loops/$1.jpg ] || ffmpeg -v error -y -i loops/$1.mp4 -frames:v 1 -q:v 4 loops/$1.jpg
