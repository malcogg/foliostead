# Foliostead production design package (15 Dec 2026)

Serve: python3 -m http.server 4195 --directory /workspace/foliostead-production-mockups, then open http://localhost:4195/

- index.html: every screen in build order (EXISTING / NEW / STATE badges)
- screens/: 27 clickable static mockups (Prev / Next in the top bar)
- mindmap.html: user-flow mind map with event slots (assets/mindmap.js + assets/mindmap-data.js)
- events.csv, events.json: editable event catalog
- HANDOFF.html, docs/CURSOR_HANDOFF.md: Cursor handoff
- flipbook-prototype/: copy of the approved premium flipbook playground
- shots/: screenshots (1440x900 desktop full page, 390x844 mobile)
- scripts/: build.py (screens + index), events.py (catalog + mind map), md2html.py (handoff), shots.py (screenshots; needs the server on :4195)

Rebuild: cd scripts && python3 build.py && python3 events.py && python3 md2html.py && python3 shots.py
