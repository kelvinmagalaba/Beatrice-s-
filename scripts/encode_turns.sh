#!/bin/sh
# Convert Blender's 25-frame sheets to lightweight alpha WebP for the home page.
set -eu
cd "$(dirname "$0")/../public/assets/turns"
for id in ever-shield aloe-gel propolis bee-honey; do
  ffmpeg -loglevel error -y -i "$id.webp" -filter_complex '[0:v]scale=2000:3000:flags=lanczos,format=yuva444p,split=2[a][b];[a]alphaextract[alpha];[b]format=yuv444p,hqdn3d=6:5:0:0[rgb];[rgb][alpha]alphamerge' -frames:v 1 -c:v libwebp -quality 82 "$id-small.webp"
  mv "$id-small.webp" "$id.webp"
  ffmpeg -loglevel error -y -i "$id.webp" -vf 'crop=400:600:0:0' -frames:v 1 -c:v libwebp -quality 92 "$id-cover.webp"
done
