Prov av kompisspelet med flera webbläsare på samma dator. Kräver Playwright och `npm i --no-save peer`.

1. `python3 -m http.server 8123` i spelets mapp
2. `node test/peer.cjs` (egen liten server så att spelarna hittar varandra)
3. `node test/strid.cjs KORV901 10 krigare,magiker,jagare 60` (rum, nivå, klasser, fördröjning i ms)
4. `node test/jatte.cjs gammelrot TORN333` (jätte, rum)

Skärmbilder hamnar i mappen som `UT` pekar på.
