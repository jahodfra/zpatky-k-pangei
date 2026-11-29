#!/bin/sh
# Sestaví samostatně otevíratelný index.html z page.html
cd "$(dirname "$0")"
{ printf '<!doctype html>\n<html lang="cs"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"></head><body>\n'; cat page.html; printf '</body></html>\n'; } > index.html
