#!/bin/sh
# Renders store/promo.html to the 440x280 promo tile with headless Chrome.
set -e
cd "$(dirname "$0")"
CHROME=${CHROME:-"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"}
"$CHROME" --headless --disable-gpu --hide-scrollbars --force-device-scale-factor=1 \
  --window-size=440,280 --screenshot="$PWD/promo-440x280.png" "file://$PWD/promo.html"
