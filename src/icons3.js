// Pixelbilder till paladinen och warlocken. Samma bokstäver som i icons.js.
export const I3 = {
  jk: ['.....kk.....', '....kyyk....', '....kyyk....', 'kkkkyyyykkkk', 'kyyyywwyyyyk', '.kyyywwyyyk.', '..kyyyyyyk..', '..kyyyyyyk..', '.kyyyggyyyk.', '.kyygkkgyyk.', 'kyygk..kgyyk', 'kkkk....kkkk'],
  hammare: ['..kkkkkkkk..', '.kaaaaaaaak.', 'kwaaaaaaaaAk', 'kaaaaaaaaaAk', 'kaaaaaaaaaAk', '.kAAAAAAAAk.', '..kkkbbkkk..', '....kbbk....', '....kbBk....', '....kbBk....', '....kggk....', '....kkkk....'],
  skold: ['kkkkkkkkkkkk', 'kaaaawwaaaak', 'kaaaawwaaaak', 'kaaaawwaaaak', 'kawwwwwwwwak', 'kawwwwwwwwak', 'kaaaawwaaaak', '.kaaawwaaAk.', '.kaaawwaaAk.', '..kaawwaAk..', '...kawwAk...', '....kkkk....'],
  orb: ['....kkkk....', '..kkaaaakk..', '.kaaaaaaaAk.', '.kawwaaaaAk.', 'kaawwaaaaaAk', 'kaaaaaaaaaAk', '.kaaaaaaaAk.', '.kAaaaaaAAk.', '..kkAAAAkk..', '...kkkkkk...', '..kggggggk..', '..kkkkkkkk..'],
  piska: ['...kkkkkk...', '..kaaaaaak..', '.kaakkkkaak.', '.kak....kak.', '.kak.kk.kak.', '.kaakaakaak.', '..kaakkaak..', '...kk.kbbk..', '.....kbBk...', '....kbBk....', '...kggk.....', '...kkk......'],
  ljus: ['.....kk.....', '....kook....', '....kook....', '...koyyok...', '...koyyok...', '....kook....', '.....kk.....', '...kwwwwk...', '...kwwwsk...', '...kwwwsk...', '.kkkwwwskkk.', '.kggggggggk.'],
  cirkel: ['............', '...kkkkkk...', '.kkyyyyyykk.', 'kyyyywwyyyyk', 'kyyyywwyyyyk', 'kywwwwwwwwyk', 'kywwwwwwwwyk', 'kyyyywwyyyyk', 'kyyyywwyyyyk', '.kkyyyyyykk.', '...kkkkkk...', '............'],
  stral: ['kggyywwyyggk', '.kgyywwyygk.', '.kgyywwyygk.', '..kyywwyyk..', '..kyywwyyk..', '..kyywwyyk..', '..kyywwyyk..', '..kyywwyyk..', '.kyyywwyyyk.', 'kyyywwwwyyyk', '.kggggggggk.', '..kkkkkkkk..'],
  soln: ['.....kk.....', '.kk.kggk.kk.', '.kgkkkkkkgk.', '..kkyyyykk..', '..kyywwyyk..', 'kgkywwwwykgk', 'kgkywwwwykgk', '..kyywwyyk..', '..kkyyyykk..', '.kgkkkkkkgk.', '.kk.kggk.kk.', '.....kk.....'],
  knott: ['k..........k', 'kwk......kwk', 'krwkkkkkkwrk', '.krrrrrrrrk.', 'krrrrrrrrrrk', 'krgkrrrrgkrk', 'krggrrrrggrk', '.krrrrrrrrk.', '.krkkkkkkrk.', '.kRkwkkwkRk.', '..kRRRRRRk..', '...kkkkkk...'],
  demon: ['kk........kk', 'kSk......kSk', 'kSSkkkkkkSSk', '.kSSppppSSk.', '.kppppppppk.', 'kppggppggppk', 'kppkgppgkppk', 'kpppppppppPk', '.kpkwkkwkPk.', '.kpkkkkkkPk.', '..kPPPPPPk..', '...kkkkkk...'],
  forb: ['...kkkkkk...', '..kppppppk..', '.kpppppppPk.', 'kpkkkppkkkPk', 'kpkekppkekPk', 'kpkkkppkkkPk', 'kppppkkpppPk', '.kpppppppPk.', '..kpkpkpPk..', '..kpkpkpPk..', '...kkkkkk...', '............'],
  dranera: ['.........kkk', '........krrk', '...kkk.krrrk', '..keeekkkrrk', '.kek.kek.kk.', '.kek..kek...', 'kek....kek..', 'kek.kk..kek.', 'kek.kek..kek', '.kekkek.kek.', '..keek.kek..', '...kk...k...'],
  eldregn: ['........kkk.', '.......koook', '..kkk.kooggk', '.koookogwgk.', 'kooggkkoggk.', 'kogwgk.kkk..', 'koggk....kkk', '.kkk...kkook', '......koooggk'.slice(0, 12), '.....koogwgk', '.....koogggk', '......kkkkk.'],
  golem: ['..kkkkkkkk..', '.kSSSSSSSSk.', '.kSeeSSeeSk.', '.kSSSSSSSSk.', 'kkkSkkkkSkkk', 'kSSkSSSSkSSk', 'kSekSeeSkeSk', 'kSSkSeeSkSSk', 'kSSkSSSSkSSk', 'kkkkSkkSkkkk', '..kSSkkSSk..', '..kkkkkkkk..'],
};
for (const k in I3) if (I3[k].length !== 12 || I3[k].some(r => r.length !== 12)) console.warn('bild', k);
