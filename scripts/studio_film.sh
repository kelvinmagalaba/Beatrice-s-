#!/bin/sh
# Optional silent product film from the ray-traced turns. No external media required.
set -eu
cd "$(dirname "$0")/../public/assets"
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
scene(){
  ffmpeg -y -loglevel error -i "$2.webp" -i "turns/$1.webp" -filter_complex "
  [0:v]scale=2304:1296:force_original_aspect_ratio=increase,crop=2304:1296,zoompan=z='1.02+on*0.00175':x='iw*0.68-iw*0.68/zoom':y='ih*0.5-ih*0.5/zoom':d=75:s=960x540:fps=30,eq=brightness=-0.08[bg];
  [1:v]format=yuva444p,untile=5x5,settb=AVTB,setpts=N*100000,scale=336:504,format=rgba,rotate='$3*(0.18-t*0.12)':ow=440:oh=540:c=none[model];
  [bg][model]overlay=x='(W-w)/2+10*sin(t*1.4)':y='-6*cos(t*1.3)':format=auto,format=yuv420p,fade=in:d=0.23,fade=out:st=2.2:d=0.3" -t 2.5 -an -c:v libx264 -threads 4 -pix_fmt yuv420p -crf 19 "$work/$1.mp4"
  echo "file '$work/$1.mp4'" >> "$work/list"
}
scene ever-shield aloe-light 1
scene propolis botanical -1
scene bee-honey studio 1
scene aloe-gel forest -1
ffmpeg -v error -y -f concat -safe 0 -i "$work/list" -c copy -movflags +faststart collection.mp4
