# Přegenerování data.js

Spouštět ze složky `tools` (Node 18+, Python 3):

```sh
mkdir -p dl/z_ContinentalPolygons
B=https://repo.gplates.org/webdav/pmm/merdith2021
curl -o dl/c.zip $B/Coastlines.zip && unzip -p dl/c.zip '*.gpmlz' | gzip -dc > dl/coast.gpml
curl -o dl/p.zip $B/ContinentalPolygons.zip && unzip -o dl/p.zip -d dl/z_ContinentalPolygons
python3 fetch.py   # rotace a hranice desek z GPlates Web Service
node build.js      # zapíše ../data.js
```
