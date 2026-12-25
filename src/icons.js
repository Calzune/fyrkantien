// Pixelbilder ritade som text. Varje bokstav är en färg.
const P = { '.': null, k: '#1d2028', w: '#ffffff', s: '#d3dde8', S: '#93a3b6', g: '#ffd34d', G: '#c98f1f', b: '#8a5a34', B: '#5b3a22', r: '#e8404a', R: '#a8242e', o: '#ff9a3c', y: '#ffe27a', u: '#4aa8ee', U: '#2a6fb8', c: '#bfeeff', e: '#7fd45a', E: '#4a8f38', p: '#b07ae0', P: '#7a48b0', t: '#c8a070', a: 'A', A: 'B' };
const I = {
  heart: ['.kkk.kkk.', 'krrrkrrrk', 'krwrrrrrk', 'krwrrrrRk', 'krrrrrrRk', '.krrrrRk.', '..krrRk..', '...kRk...', '....k....'],
  drop: ['....k....', '...kuk...', '..kuuuk..', '..kucuk..', '.kucuuuk.', '.kucuuUk.', '.kuuuuUk.', '..kuUUk..', '...kkk...'],
  coin: ['..kkkk..', '.kggggk.', 'kgywggGk', 'kgyggGGk', 'kgyggGGk', 'kgggGGGk', '.kGGGGk.', '..kkkk..'],
  sword: ['.........kkk', '........kswk', '.......kswsk', '......kswsk.', '.....kswsk..', '....kswsk...', 'kk.kswsk....', 'kgkswsk.....', '.kgksk......', '..kgk.......', '.kbkgk......', 'kbk.kk......', 'kk..........'],
  slam: ['......kk....', '.....kgyk...', '....kgyok...', '...kgyok....', '..kgyookkk..', '.kgyyyyyyok.', '..kkkkyyok..', '....kyyok...', '...kyyok....', '..kyyok.....', '..kyok......', '..kkk.......'],
  roll: ['......kkk...', '.....kwwwk..', '.....kwwwk..', '..kkkkkkk...', '.kwwwwwk....', 'kwkkwwwkkk..', 'kk.kwwwwwwk.', '..kwwwkkkk..', '.kwwkwwk....', 'kwwk.kwwk...', 'kwk...kwk...', '.k.....k....'],
  jump: ['.....kk.....', '....kwwk....', '...kwwwwk...', '..kwwwwwwk..', '.kwwwwwwwwk.', '.kkkwwwwkkk.', '...kwwwwk...', '...kwwwwk...', '...kkkkkk...', '..kSSSSSSk..', '..kkkkkkkk..'],
  wing: ['.kk......kk.', 'kwwkk..kkwwk', 'kwwwwkkwwwwk', 'kwswwwwwwswk', '.kwswwwwswk.', '.kwwswwswwk.', '..kwwwwwwk..', '...kkwwkk...', '.....kk.....'],
  fire: ['.....kk.....', '....kok.....', '...kook.k...', '..kooookok..', '..koyoooook.', '.kooyyooyok.', '.koyyyyoyook', '.koywwyyyook', '.koywwwyyok.', '..koywwyok..', '...koookk...', '....kkk.....'],
  arrows: ['kkk..kkk....', 'ksk..ksk.kkk', 'kskk.kskkksk', '.kbk..kbkksk', '..kbk..kbkbk', '...kbk..kbkb', 'kkk.kbk..kbk', 'ksk..kbk..k.', 'kskk..kbk...', '.kbk...kwk..', '..kbk...kk..', '...kk.......'],
  spin: ['...kkkkkk...', '..kwwwwwwk..', '.kwwkkkkwwk.', 'kwwk...kkkk.', 'kwk....kwwwk', 'kwk.....kwk.', '.kwk.....kwk', 'kwwwk....kwk', '.kkkk...kwwk', '.kwwkkkkwwk.', '..kwwwwwwk..', '...kkkkkk...'],
  step: ['.......kkk..', '......kpppk.', '......kpppk.', '..kkkkkpPk..', '.kpppppppk..', '..kkkpppPkk.', 'kkk.kpppppPk', 'kpkkpppkkkk.', '.kkpppkpk...', '..kpPk.kpk..', '.kpPk..kpk..', '.kkk....kk..'],
  smoke: ['...kkkk.....', '..kssssk.kk.', '.kswssskkssk', '.ksssssssssk', 'kkssSssswssk', 'kssssssssSk.', 'kswssSsssk..', 'kssssssssskk', '.kSssswsssSk', '..kkssssSkk.', '....kkkkk...'],
  trap: ['.....kk.....', '....krrk....', '....krrk....', '.kk..kk..kk.', 'kskkSSSSkksk', 'kssSSSSSSssk', '.kskSssSksk.', 'kSSSSssSSSSk', 'kSkSkSSkSkSk', '.kkkkkkkkkk.'],
  leap: ['..kkk....kk.', '.kwwwk..kwwk', '.kwwwk.kwwk.', '..kkkkkwwk..', '.kwwwwwwk...', 'kwkwwwkk....', 'kk.kwwwk....', '....kwwwk...', '.kk..kwwwk..', 'kyyk.kkkwk..', 'kyyyykk.kk..', '.kkkkyyk....'],
  water: ['.....kk.....', '....kuuk....', '...kucuuk...', '...kcuuuk...', '..kucuuuuk..', '..kcuuuuUk..', '..kuuuuUUk..', '.k.kuuUUk.k.', 'kuk.kkkk.kuk', 'kuuk....kuuk', '.kuukkkkuuk.', '..kkuuuukk..'],
  potion: ['....kkkk....', '....kbbk....', '...kkkkkk...', '....kcck....', '....kcck....', '...kcccck...', '..krrrrrck..', '.krrwrrrrrk.', '.krwrrrrrRk.', '.krrrrrrRRk.', '..krrrRRRk..', '...kkkkkk...'],
  bag: ['....kkkk....', '...kBkkBk...', '.kkkkkkkkkk.', 'ktttttttttbk', 'ktttttttttbk', 'kBBBkggkBBBk', 'kttttkktttbk', 'ktttttttttbk', 'kbkkkkkkkkbk', 'kbkttttttkbk', 'kbkbbbbbbkbk', '.kkkkkkkkkk.'],
  menu: ['kkkkkkkkkkk', 'kwwwwwwwwwk', 'kkkkkkkkkkk', '...........', 'kkkkkkkkkkk', 'kwwwwwwwwwk', 'kkkkkkkkkkk', '...........', 'kkkkkkkkkkk', 'kwwwwwwwwwk', 'kkkkkkkkkkk'],
  skull: ['.kkkkkk.', 'kwwwwwwk', 'kwkwwkwk', 'kwkwwkwk', 'kwwkkwwk', '.kwwwwk.', '.kwkwkk.', '.kkkkk..'],
  quest: ['.kkkk.', 'kggggk', 'kgkkgk', '.kkggk', '..kgk.', '..kgk.', '..kkk.', '..kgk.', '..kkk.'],
  bolt: ['......kkkk..', '.....kyyyk..', '....kyygk...', '...kyygk....', '..kyygkkkk..', '.kyyyyyygk..', '.kkkkyygk...', '...kyygk....', '..kyygk.....', '..kygk......', '..kgk.......', '..kk........'],
  rage: ['.k..k..k..k.', 'kok.kokkokok', 'kook.kokookk', '.koookooook.', 'kooyoooyoook', 'koyyyoyyyook', 'kokkyyykkook', 'kokwkykwkook', 'koykkykkyok.', '.kyyyyyyyk..', '..kykkkyk...', '...kkkkk....'],
  shield: ['.kkkkkkkkkk.', 'kssssgSSSSSk', 'kswwsgSSSSSk', 'kswssgSSSSSk', 'kssssgSSSSSk', 'kggggggggggk', 'kSSSSgssssSk', '.kSSSgsssSk.', '.kSSSgsssSk.', '..kSSgssSk..', '...kSgsSk...', '....kkkk....'],
  star: ['.....kk.....', '....kyyk....', '....kyyk....', '...kyywgk...', 'kkkkywygkkkk', 'kyyyywyyyygk', '.kyyyyyyygk.', '..kyyyyygk..', '..kyyyyygk..', '.kyyygkyyyk.', '.kygkkkkygk.', '..kk....kk..'],
  van: ['...kkk......', '..kwwwk.kkk.', '..kwwwkksssk', '..kwwwkksssk', '...kkk..kkk.', '.kkwwwkksssk', 'kwwwwwwwkssk', 'kwwwwwwwkssk', 'kwwwwwwwkssk', 'kkkkkkkkkkkk'],
  paw: ['..kk...kk...', '.kook.kook..', '.kook.kookkk', '..kk...kkook', '.kk.kkk.kook', 'kookoookkkk.', 'kookooook...', '.kkooooook..', '..koooooook.', '..koooooook.', '...kookkook.', '....kk..kk..'],
  flake: ['.....kk.....', '..kkkcckkk..', '..kckcckck..', '.kkkkcckkkk.', 'kckckcckckck', '.kcccccccck.', '.kcccccccck.', 'kckckcckckck', '.kkkkcckkkk.', '..kckcckck..', '..kkkcckkk..', '.....kk.....'],
  clone: ['...kkk......', '..kwwwk.....', '..kwwwkkkk..', '...kkkkpppk.', '..kwwwkpppk.', '.kwwwwwkkk..', '.kwwwwwkppk.', '.kkwwwkpppk.', '..kwwwkpppk.', '..kwkwkppPk.', '..kwkwkpkPk.', '..kkkkkkkkk.'],
  tree: ['....kkkk....', '..kkeeeekk..', '.keeeeEeeek.', '.kewweeeEek.', 'keeweeeeeEEk', 'keeeEeeeeeEk', '.keeeeeEEEk.', '..kkEkbkkk..', '....kkbkk...', '.....kbk....', '....kbbBk...', '....kkkkk...'],
  book: ['.kkkkkkkkk..', 'kprrrrrrrrk.', 'kprryyyrrrk.', 'kpryrrryrrk.', 'kprrrryrrrk.', 'kprrryrrrrk.', 'kprrrrrrrrk.', 'kprrryrrrrk.', 'kprrrrrrrrk.', 'kwwwwwwwwwk.', '.kwwwwwwwwk.', '..kkkkkkkkk.'],
  sko: ['.kkkk.kkkk..', '.kssk.kssk..', 'kssk...kssk.', 'kksk...kskk.', 'kssk...kssk.', 'kssk...kssk.', 'kksk...kskk.', 'kSSk...kSSk.', '.kSSkkkSSk..', '.kSkSSSkSk..', '..kSSkSSk...', '...kkkkk....'],
  agg: ['....kkk.....', '...kwwwk....', '..kwwwwwk...', '..kweewwk...', '.kwweewwwk..', '.kwwwwwwsk..', '.kewwweesk..', '.keewweesk..', '.kwwwwwwsk..', '..kwewwsk...', '...kssskk...', '....kkk.....'],
  kloss: ['.....kk.....', '...kkaakk...', '.kkaaaaaakk.', 'kwaaaaaaaaAk', 'kawwaaaaAAAk', 'kaaawwAAAAAk', 'kaaaaAkAAAAk', 'kaaaaAkAAAAk', '.kkaaAkAAkk.', '...kkAkkk...', '.....kk.....'],
  karta: ['kkk.....kkk.', 'kttkkkkkttek', 'kteettttkeek', 'kteettrtkeek', 'ktttrtttkttk', 'kuuttrttktrk', 'kuuuttttktrk', 'ktuuttrtkttk', 'kttutttrktek', 'kttttttrktek', '.kkkttttkkk.', '....kkkk....'],
  bage: ['...kkkkk....', '..kaaaaakk..', '...kkkkaaak.', '.....ks.kak.', '....ks...kak', '...ks....kak', '..ks.....kAk', '.ks......kAk', 'ks......kAk.', 'kkkkkkkkAAk.', '.kAAAAAAkk..', '..kkkkkk....'],
  stav: ['....kkkk....', '...kaaaak...', '..kawaaAAk..', '..kaaaaAAk..', '..kaaaAAAk..', '...kAAAAk...', '..kbkkkkbk..', '..kbbbbbbk..', '....kbk.....', '....kbk.....', '....kbk.....', '....kkk.....'],
  svard: ['.........kkk', '........kawk', '.......kawak', '......kawak.', '.....kawak..', '....kawak...', 'kk.kawak....', 'kAkawak.....', '.kAkak......', '..kAk.......', '.kbkAk......', 'kbk.kk......', 'kk..........'],
  dolk: ['kk......kk..', 'kakk..kkak..', '.kaak.kaak..', '..kakkkak...', '..kaakaak...', '...kakak....', '..kAkkkAk...', '.kAAk.kAAk..', 'kbkk...kkbk.', 'kbk.....kbk.', '.k.......k..'],
  hjalm: ['...kkkkkk...', '..kaaaaaak..', '.kawaaaaaAk.', '.kwaaaaaaAk.', 'kaaaaaaaaaAk', 'kAAAAAAAAAAk', 'kaakkkkkkaAk', 'kaak....kaAk', 'kaak....kaAk', '.kk......kk.'],
  rustning: ['kkk......kkk', 'kaakkkkkkaak', 'kaaakaakaaAk', 'kaaaaaaaaaAk', '.kaaaaaaaAk.', '.kAAAAAAAAk.', '.kaaggaaaAk.', '.kaaaaaaaAk.', '.kaaaaaaaAk.', '.kAAAAAAAAk.', '..kkkkkkkk..'],
  handskar: ['..kkk.kkk...', '.kaakkaakkk.', '.kaakkaakaak', '.kaakkaakaak', 'kkaaaaaaaaak', 'kaaaaaaaaaAk', 'kaaaaaaaaaAk', '.kaaaaaaaAk.', '..kaaaaaAk..', '..kAAAAAAk..', '..kkkkkkkk..'],
  skor: ['..kkkkk.....', '..kaaaAk....', '..kaaaAk....', '..kaaaAk....', '..kaaaAk....', '..kaaaaAkkk.', '..kaaaaaaaAk', '..kaaaaaaaAk', '..kAAAAAAAAk', '..kkkkkkkkkk'],
  nyckel: ['..kkkkk....', '.kgygggk...', 'kgykkkggk..', 'kggk.kgGk..', 'kggk.kgGk..', 'kgggkggGk..', '.kggggGk...', '..kkgGkk...', '...kgGk....', '...kgGkkk..', '...kgGGGk..', '...kgGkk...', '...kgGGGk..', '...kkkkkk..'],
  karta: ['.kkkkkkkkkk.', 'kyyyyyyyyytk', 'kyeyyyyyyytk', 'kyeeykyyrytk', 'kyyykykrrrtk', 'kyuuyyyyrytk', 'kyyuuyykyytk', 'kyyyuykyyytk', 'kyyyyyyyyytk', 'kttttttttttk', '.kkkkkkkkkk.'],
  skarm: ['....kkkk....', '..kkaBBakk..', '.kaaaBBaaak.', 'kaaaaBBaaaak', 'kaAAaBBaAAak', 'kAk.kbbk.kAk', '.k...kk...k.', '....kbbk....', '....kbbk....', '.....kk.....'],
  amulett: ['.kk......kk.', 'kgk......kgk', 'kgk......kgk', '.kgk....kgk.', '..kgk..kgk..', '...kgkkgk...', '....kggk....', '...kaaaAk...', '..kawaaaAk..', '..kaaaaAAk..', '...kaaAAk...', '....kkkk....'],
};
const cache = new Map();
export function icon(n, a = '#d3dde8', b = '#93a3b6') {
  const k = n + a + b; let u = cache.get(k); if (u) return u; const m = I[n], w = Math.max(...m.map(r => r.length)), c = document.createElement('canvas'); c.width = w; c.height = m.length; const g = c.getContext('2d');
  m.forEach((r, y) => [...r].forEach((ch, x) => { let q = P[ch]; if (!q) return; if (q === 'A') q = a; else if (q === 'B') q = b; g.fillStyle = q; g.fillRect(x, y, 1, 1); })); u = c.toDataURL(); cache.set(k, u); return u;
}
export const LC = { tyg: ['#3f7fc0', '#2f6296'], lappar: ['#a8966c', '#6d5e42'], skinn: ['#b87848', '#6f4326'], jarn: ['#c2cfdd', '#7d8ea4'], guld: ['#ffd04f', '#b07c26'], runa: ['#8c92f0', '#4b50a0'], rot: ['#7fc85a', '#5d4330'], rost: ['#b8875f', '#7e5236'], tra: ['#b98248', '#7a5029'], eld: ['#ffb04a', '#e8542c'], is: ['#bfeeff', '#5fb4e8'], koppar: ['#e08a50', '#a05530'], bla: ['#6aa8f0', '#3a62a8'], ros: ['#ff8ab0', '#c04a78'], natt: ['#9a78e8', '#3a2f68'], blixt: ['#ffe66a', '#3b5fae'], gift: ['#a4e84a', '#4f7a2a'], ur: ['#ff7a6a', '#8a2436'], geting: ['#ffd23c', '#3a2c28'], hona: ['#fff6e4', '#e8404a'], regn: ['#ff9ad8', '#6ab8ff'], disko: ['#e8f4ff', '#c07af0'], vind: ['#d8f4ee', '#6fb8ae'], bagge: ['#ffd04f', '#8a4a1e'], sno: ['#ffffff', '#7fb4d8'], horn: ['#c9a6ff', '#4a3f78'], trask: ['#a8d85a', '#4f7a2a'], vrak: ['#ff8a6a', '#7a4c2a'], sand: ['#f0d8a0', '#a8743f'], kola: ['#ff9ac8', '#c8304a'], magma: ['#ff9a3c', '#4a3038'], parla: ['#ffffff', '#9a86e0'], eldset: ['#c04a34', '#ff9a3c'], snoset: ['#eef6fc', '#6fb0e0'], askset: ['#4f68b0', '#ffe14a'], storset: ['#f4ead2', '#e8505a'] };
export const itemIcon = it => icon(it.slot === 'vapen' ? it.kind : it.slot, ...(LC[it.look] || LC.jarn));
