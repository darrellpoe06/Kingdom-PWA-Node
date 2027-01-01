# The free eyes (DR-2630): Tesseract, Pillow and numpy, and nothing of ours. Built once on the house; the repository is read in, never copied.
FROM python:3.12-slim
RUN apt-get update -qq && apt-get install -y -qq --no-install-recommends tesseract-ocr tesseract-ocr-eng && rm -rf /var/lib/apt/lists/* \
 && pip install --no-cache-dir --quiet "pillow==11.3.0" "numpy==2.2.6"
