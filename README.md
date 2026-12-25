# Fyrkantien

Ett äventyrsspel i en öppen värld byggd av klossar. Det körs direkt i webbläsaren, i mobilen eller på datorn, ensam eller med upp till tre kompisar.

Spela: https://calzune.github.io/fyrkantien/

- Elva klasser med egna färdighetsträd, vapen som går att bygga om kloss för kloss, djur att tämja och rida på
- Byar, grottor, uppdrag, tio jättar i berättelsen, hårdare världar efteråt och tre superjättar
- Kompisspel: tryck på figurerna uppe till höger, skapa ett rum och skicka länken
- Går att lägga till på hemskärmen och fungerar då även utan nät (ensam)

## Så är det byggt

Vanliga ES-moduler utan byggsteg. Öppna en webbserver i mappen, till exempel `python3 -m http.server`, och gå till `index.html`.

| Fil | Innehåll |
| --- | --- |
| `src/main.js` | Start, slinga, bildkvalitet, sparning |
| `src/game.js` | Spelets kärna: spelaren, monster, byten |
| `src/kraft.js`, `src/boss.js`, `src/halor.js`, `src/faror.js` | Strid, jättar, grottor, monster |
| `src/varldar.js`, `src/superjattar.js` | Hårdare världar, jättarnas starkare former, superjättar |
| `src/rival.js`, `src/jattekraft.js` | Rivaler, tappade mynt, gemensam jättekraft |
| `src/efterlyst.js`, `src/efterplatser.js`, `src/eftermodeller.js` | De efterlysta jättarna: attacker, platser, figurer |
| `src/djurniva.js` | Följeslagarens nivåer och konster |
| `src/djuphal.js`, `src/dyk.js` | Djuphål i vattnet (platser och vrak) och dykningen: luft, maneter, pärlor |
| `src/fiske.js` | Fiskarna, spöet, dragkampen och fiskeboken |
| `src/kompis.js`, `src/nat.js`, `src/vanner.js` | Kompisspelet: världen, nätet, skärmen |
| `src/flik.js` | Bara en flik åt gången spelar och sparar |
| `src/sallskap.js` | Sällskap: figurer som bara spelas ihop, med gemensam erfarenhet |
| `src/ihop.js` | Peka ut på kartan, dela uppdrag, resultat efter jätten, väntetid på resor |
| `src/grottor.js`, `src/virr.js` | Ritningar till grottorna och virrhålen med nya regler varje gång |
| `src/tvaplan.js`, `src/tva.js`, `src/portvakt.js` | Tvillinggrottorna för två eller fler: ritning, rummen där man hjälper varandra, Portvakten |
| `src/jakt.js` | Legendjakten: ledtrådarna, spåret man delar med kompisar, vapnens första ägare |
| `src/havet.js` | Storhavet: farvatten, öar och platserna där de stora odjuren väntar |
| `src/skepp.js` | Skeppet: styra, gå på däck, kanoner, läckor, och hur alla ombord ser samma sak |
| `src/havsdjur.js` | Sjöodjuren, äntringar, vrakgods och de fyra stora |
| `src/hamn.js` | Kapten Sillgren i Halmbo: lägga ut, kliva ombord hos en kompis, bygga ut skeppet |
| `src/world.js`, `src/terrain.js`, `src/worker.js` | Världen |

Telefonerna pratar direkt med varandra (WebRTC). PeerJS gratisserver används bara för att de ska hitta varandra.

Ny version: lägg den överst i `src/version.js`, så byter spelet nummer och listan Nyheter får en rad till. Före varje uppladdning: `node tools/version.js`. Då får sparade telefoner den nya versionen. Ändras nätspråket i `src/nat.js` eller `src/kompis.js` ska `VER` i `src/nat.js` höjas.

## Tack till

[three.js](https://threejs.org) och [PeerJS](https://peerjs.com) (MIT), typsnitten Jersey 15 och Rubik (SIL Open Font License). Licenserna ligger bredvid filerna.
