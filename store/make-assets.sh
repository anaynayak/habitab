#!/bin/sh
# Renders icons from icons/*.svg and the 440x280 promo tile from store/promo.html.
# Needs rsvg-convert (brew install librsvg) and Chrome.
set -e
cd "$(dirname "$0")"
rsvg-convert -w 16 -h 16 ../icons/icon16.svg -o ../icons/16.png # hand-tuned pixel-aligned source
rsvg-convert -w 48 -h 48 ../icons/icon.svg -o ../icons/48.png
rsvg-convert -w 128 -h 128 ../icons/icon.svg -o ../icons/128.png
CHROME=${CHROME:-"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"}
"$CHROME" --headless --disable-gpu --hide-scrollbars --force-device-scale-factor=1 \
  --window-size=440,280 --screenshot="$PWD/promo-440x280.png" "file://$PWD/promo.html"
