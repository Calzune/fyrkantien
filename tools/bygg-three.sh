#!/bin/sh
# Bygger lib/three.js. Kör i en mapp där three@0.188.0 och esbuild är installerade.
npx esbuild "$1" --bundle --minify --format=esm --outfile="$2" --banner:js="/* three.js r188, MIT, https://threejs.org */"
