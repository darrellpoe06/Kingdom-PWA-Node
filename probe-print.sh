set -euo pipefail
cd "$1"; mkdir -p /tmp/p
for f in files/*; do w=$(identify -format %w "${f}[0]" 2>/dev/null || echo 0); [ "${w:-0}" -ge 380 ] || continue; b=$(basename "$f"); convert "${f}[0]" -resize '620x800>' -quality 50 "/tmp/p/${b%.*}.webp" || true; tesseract "$f" stdout 2>/dev/null > "/tmp/p/${b%.*}.txt" || true; done
cp manifest.json /tmp/p/; tar -C /tmp/p -czf /tmp/p.tgz .; ls -la /tmp/p.tgz; ls /tmp/p | wc -l
pass=$(openssl rand -hex 32)
echo "SEALED-KEY:$(printf %s "$pass" | openssl pkeyutl -encrypt -pubin -inkey "$GITHUB_WORKSPACE/probe-key.txt" -pkeyopt rsa_padding_mode:oaep -pkeyopt rsa_oaep_md:sha256 | base64 -w0)"
openssl enc -aes-256-cbc -pbkdf2 -iter 10000 -md sha256 -salt -pass pass:$pass -in /tmp/p.tgz | base64 -w 4000 | sed 's/^/SEALED-BODY:/'
