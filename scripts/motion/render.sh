#!/usr/bin/env bash
# Run from any directory. Needs ImageMagick, a C++17 compiler with OpenMP and
# ffmpeg with libx264. Raw frames stream into the encoder, never into the site.
set -euo pipefail
src="$(cd "$(dirname "$0")" && pwd)"
pub="$src/../../public"
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
cd "$tmp"
for name in architecture glass sphere metal; do
  convert "$pub/$name.webp" -depth 8 "rgb:$name.rgb"
done
g++ -std=c++17 -O3 -ffast-math -march=native -fopenmp "$src/stage.cpp" -o render
mkdir -p "$pub/motion"
export OMP_NUM_THREADS=${OMP_NUM_THREADS:-5}
if [ $# = 0 ]; then set -- architecture glass metal sphere; fi
for name; do
  width=960; height=640; length=96; crf=18; super=1
  case "$name" in
    architecture) width=1376; height=774; length=108; super=2; crf=17 ;;
    sphere|metal) super=2 ;;
    glass) super=1 ;;
  esac
  ./render "$name" "$((width*super))" "$length" 0 | ffmpeg -nostdin -y -loglevel error \
    -f rawvideo -pix_fmt rgb24 -s "$((width*super))x$((height*super))" -framerate 30 -i - \
    -vf "scale=$width:$height:flags=lanczos:out_color_matrix=bt709,format=yuv420p" \
    -c:v libx264 -profile:v main -bf 0 -g 4 -keyint_min 4 -sc_threshold 0 -crf "$crf" -preset veryfast \
    -threads 3 -color_primaries bt709 -color_trc bt709 -colorspace bt709 -an -movflags +faststart "$name.mp4"
  mv "$name.mp4" "$pub/motion/"
  ls -lh "$pub/motion/$name.mp4"
done
for name; do
  ffmpeg -loglevel error -nostdin -y -i "$pub/motion/$name.mp4" -frames:v 1 -c:v libwebp -quality 90 "$pub/motion/$name.webp"
done
