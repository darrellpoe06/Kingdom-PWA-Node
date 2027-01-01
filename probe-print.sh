set -uo pipefail
cd "$1"; mkdir -p /tmp/p
one() { f="$1"; w=$(identify -format %w "${f}[0]" 2>/dev/null || echo 0); [ "${w:-0}" -ge 300 ] || return 0; b=$(basename "$f"); b=${b%.*}
 convert "${f}[0]" -resize '1400x1400>' -colorspace Gray /tmp/p/$b.ocr.png 2>/dev/null || return 0
 timeout 40 tesseract /tmp/p/$b.ocr.png /tmp/p/$b --psm 11 >/dev/null 2>&1; rm -f /tmp/p/$b.ocr.png
 if grep -Eiq 'january|february|march|april|may [0-9]|june|july|august|september|october|november|december|sunday|monday|tuesday|wednesday|thursday|friday|saturday|[0-9] ?[ap]m' /tmp/p/$b.txt; then convert "${f}[0]" -resize '560x700>' -quality 45 /tmp/p/$b.webp; else rm -f /tmp/p/$b.txt; fi; }
export -f one; export OMP_THREAD_LIMIT=1
ls files/* | timeout 720 xargs -P 4 -I{} bash -c 'one {}'
cp manifest.json /tmp/p/; tar -C /tmp/p -czf /tmp/p.tgz .; ls -la /tmp/p.tgz; ls /tmp/p/*.webp | wc -l
pass=$(openssl rand -hex 32)
echo "SEALED-KEY:$(printf %s "$pass" | openssl pkeyutl -encrypt -pubin -inkey "$GITHUB_WORKSPACE/probe-key.txt" -pkeyopt rsa_padding_mode:oaep -pkeyopt rsa_oaep_md:sha256 | base64 -w0)"
openssl enc -aes-256-cbc -pbkdf2 -iter 10000 -md sha256 -salt -pass pass:$pass -in /tmp/p.tgz | base64 -w 8000 | sed 's/^/SEALED-BODY:/'
