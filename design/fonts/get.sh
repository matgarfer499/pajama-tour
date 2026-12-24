#!/bin/sh
# Downloads the latin subset of an OFL variable font: ./get.sh "Hanken+Grotesk:wght@400..800" hanken
curl -s -A "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36" "https://fonts.googleapis.com/css2?family=$1" |
awk '/\/\* latin \*\//{f=1} f&&/url/{match($0,/https[^)]*/);print substr($0,RSTART,RLENGTH);exit}' | xargs curl -s -o "$2.woff2"
