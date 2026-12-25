// Fler pixelbilder: druidens och munkens vapen och förmågor. Samma bokstäver som i icons.js.
export const I2 = {
  gren: ['......kkk...', '.....keeek..', '.kkk.kaakkk.', 'keeekkakeeek', 'kkeeeakkeekk', '..kkkakkkkk.', '...kaak.....', '..kaAk......', '.kaAk.......', 'kaAk........', 'kAk.........', '.k..........'],
  slunga: ['.kk......kk.', 'kaak....kaak', 'kaAk....kaAk', 'kaAkrrrrkaAk', '.kaAkrrkaAk.', '.kaaAkkaaAk.', '..kaaaaaAk..', '...kkaaAkk..', '....kaAk....', '....kaAk....', '....kaAk....', '....kkkk....'],
  nave: ['............', '..kkkkkkkk..', '.kaakaakaak.', 'kaaakaakaaak', 'kaaakaakaaak', 'kakkkkkkkaak', 'kaaaaaakaaAk', 'kaaaaaaaaaAk', '.kaaaaaaaAk.', '..kAAAAAAk..', '..kwwwwwwk..', '..kkkkkkkk..'],
  bostav: ['.........kkk', '........kggk', '.......kaagk', '......kaakk.', '.....kaAk...', '....krAk....', '...krrk.....', '..kaAk......', 'kkaAk.......', 'kgaak.......', 'kggk........', 'kkk.........'],
  varg: ['kk........kk', 'kSk......kSk', 'kSskkkkkksSk', 'kSssssssssSk', 'kssssssssssk', 'kskysssskysk', 'kssssssssssk', '.kwwsssswwk.', '..kwwkkwwk..', '...kwkkwk...', '...kwwwwk...', '....kkkk....'],
  bjorn: ['.kk......kk.', 'kbbk....kbbk', 'kbtbkkkkbtbk', 'kbbbbbbbbbbk', '.kbbbbbbbbk.', 'kbbkbbbbkbbk', 'kbbkbbbbkbbk', 'kbbbttttbbbk', 'kbbttkkttbbk', '.kbttkkttbk.', '..kbttttbk..', '...kkkkkk...'],
  orn: ['...kkkkkk...', '..kwwwwwwk..', '.kwwwwwwwwk.', '.kwwwkgwwwkk', 'kwwwwwwwkggk', 'kwwwwwwkgggk', 'kbwwwwwkggGk', 'kbbwwwwwkGGk', 'kbbbwwwwk.kk', '.kbbbwbwk...', '..kbbbbbk...', '...kkkkk....'],
  rotter: ['.....k......', '..k.kwk...k.', '.kwkkbk..kwk', '.kbkkbkk.kbk', '.kbbkbbk.kbk', '..kbkkbkkbbk', '..kbbkbbkbk.', '...kbkbbkbk.', '.kkkbbbbbkkk', 'kBBBBBBBBBBk', 'kEEeEEEeEEEk', 'kkkkkkkkkkkk'],
  lregn: ['....kkkk....', '..kksssskk..', '.kssswwsssk.', 'kssswwssssSk', 'kSssssssssSk', '.kkkkkkkkkk.', '............', '.ek..ek..ek.', 'eek.eek.eek.', '.k...k...k..', '...ek..ek...', '..eek.eek...'],
  fot: ['............', '.kkk........', 'kuuuk.......', 'kuuuukk.....', '.kuuuuukk...', '..kkuuuuukk.', '....kkuuuuuk', '..yy..kkttwk', '.yyyy..kkttk', '..yy...kttk.', '........kk..', '............'],
  vag: ['....kkkk....', '..kkccccckk.', '.kcccwwwcck.', 'kk.kcwwwwcck', 'cckkwwwwwwck', '.cckwwwwwwck', 'cckkwwwwwwck', 'kk.kcwwwwcck', '.kcccwwwcck.', '..kkccccckk.', '....kkkk....', '............'],
  andas: ['....kkkk....', '...kttttk...', '...kttttk...', '....kttk....', '..kkoooookk.', '.koookoooook', '.kokkoookkok', 'kttkooookttk', '.kkkooookkk.', '.kooooooook.', 'kooookkooook', '.kkkk..kkkk.'],
  puls: ['.....kk.....', '.k..kSSk..k.', 'kSk.kSSk.kSk', 'kSk.kSgk.kSk', 'kSkkkSSkkkSk', 'kSkSkSSkSkSk', 'kSkSkSSkSkSk', 'kkkkkkkkkkkk', '.kggggggggk.', 'kgkkkggkkkgk', 'kggggggggggk', '.kkkkkkkkkk.'],
};
for (const k in I2) if (I2[k].some(r => r.length !== 12)) console.warn('bild', k);
