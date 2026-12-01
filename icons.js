const glyph = {
  home:'<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  leaf:'<path d="M20 4c-10-1-16 3-16 10a5 5 0 0 0 5 5c7 0 11-5 11-15ZM4 21l9-9"/>',
  bug:'<path d="M8 7 6 4m10 3 2-3M5 11H2m3 5H2m17-5h3m-3 5h3M12 8v12"/><rect x="5" y="7" width="14" height="14" rx="7"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18m-13 5 2 2 5-5"/>',
  note:'<path d="M12 20h9M5 16l-1 4 4-1L20 7l-3-3zM15 6l3 3"/>',
  image:'<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8" r="1.5"/><path d="m21 16-5-5L5 21"/>',
  book:'<path d="M12 6v15M3 4c4-1 6 0 9 2 3-2 5-3 9-2v15c-4-1-6 0-9 2-3-2-5-3-9-2z"/>',
  box:'<path d="M4 8h16v12H4zM3 4h18v4H3zm6 8h6"/>',
  bulb:'<path d="M9 18h6m-5 4h4M8 15c0-2-3-3-3-7a7 7 0 1 1 14 0c0 4-3 5-3 7"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/>',
  chevron:'<path d="m9 18 6-6-6-6"/>',
  check:'<path d="m5 12 4 4L19 6"/>',
  close:'<path d="m6 6 12 12M18 6 6 18"/>',
  menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
  settings:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/><circle cx="12" cy="12" r="7"/>',
  list:'<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
  history:'<path d="M3 12a9 9 0 1 1 2.5 6.2M3 5v7h7m2-5v5l4 2"/>',
  link:'<path d="M10 13a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-2 2m3 5a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l2-2"/>',
  upload:'<path d="M12 16V4m-5 5 5-5 5 5M4 16v4h16v-4"/>'
};
export const icon=(name,size=20)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${glyph[name]??glyph.leaf}</svg>`;

const forms={
 alocasia:['M53 55C30 49 13 31 16 14c13-3 27 1 37 11C65 11 82 9 94 14c1 16-18 37-41 41Z','M44 67C23 65 8 53 9 40c13-5 27 4 35 16Z','M61 63C64 48 78 43 98 44c1 15-17 26-37 19Z'],
 maranta:['M51 52C32 50 18 36 19 23c0-15 34-11 32 29Z','M55 47C51 28 57 12 70 10c15 1 10 28-15 37Z','M45 68C22 70 9 58 12 48c7-13 29-6 33 20Z','M61 65C64 47 84 36 94 44c10 13-11 28-33 21Z'],
 pothos:['M37 45C16 43 10 29 17 23c5-5 11-2 14 2 2-8 10-8 14-4 7 6 0 17-8 24Z','M60 34C46 20 47 11 55 8c6-2 10 1 12 6 6-6 12-5 15 1 3 8-6 16-22 19Z','M71 53c1-17 12-24 21-18 5 4 3 9-1 13-8 7-20 5-20 5Z','M68 69c5-9 17-13 23-7 7 7-2 16-16 15Z','M31 67C16 69 6 63 8 55c2-6 13-8 23 12Z'],
 philo:['M52 61C37 51 34 28 45 14c5-6 16-8 19 1 11-4 19 4 14 13C74 42 63 53 52 61Z','M44 64C23 65 9 50 13 38 19 29 31 34 34 42c8-4 15 6 10 22Z','M68 70c3-19 16-29 26-22 10 8-2 23-26 22Z'],
 begonia:['M47 48C23 45 15 33 22 24c5-8 15-8 21-3 5-5 12-1 13 5 1 7-5 17-9 22Z','M57 54c-3-18 11-43 25-37 12 7 6 26-25 37Z','M43 70C21 70 10 60 14 51c5-11 22-10 29 19Z','M64 70c3-19 18-25 26-18 9 10-6 22-26 18Z'],
 jade:['M39 52C19 55 15 38 21 30c6-8 22 3 18 22Z','M51 34C37 15 46 5 55 9c10 5 6 20-4 25Z','M64 45c0-18 17-22 23-15 6 10-10 17-23 15Z','M37 68C19 70 9 59 15 51c5-7 18 0 22 17Z','M64 64c8-17 26-17 30-7 2 10-16 14-30 7Z'],
 snake:['M46 75C30 54 24 22 34 8c14 14 17 45 12 67Z','M54 76C48 50 48 20 58 4c10 18 10 48-4 72Z','M60 77c4-28 17-54 29-62 0 23-13 54-29 62Z','M40 76C22 62 14 43 16 31c17 13 25 29 24 45Z'],
 papyrus:['M55 25C43 18 30 18 23 23c6-12 19-13 30-7-7-7-7-11-4-14 5 4 6 11 6 15 3-10 8-15 14-14-1 7-7 11-10 15 11-7 23-8 29-3-14 2-21 6-33 10Z','M32 44C20 37 10 41 5 44c3-11 15-13 25-7-4-8 0-12 3-15 4 5 4 11 0 16 12-7 24-6 28-2-10 0-18 2-29 8Z','M76 51c-10-7-20-6-24-2 3-9 13-10 23-4-5-6-5-12-1-16 4 7 5 11 4 16 6-8 17-10 25-6-12 2-19 7-27 12Z'],
 cactus:['M45 76V46H34C21 46 17 36 17 28V18c0-8 11-8 11 0v9c0 5 3 9 10 9h7V14c0-13 18-13 18 0v37h7c5 0 8-3 8-8v-7c0-8 11-8 11 0v8c0 12-7 19-20 19h-6v13Z'],
 oxalis:['M46 40C37 20 21 16 16 26c-5 10 10 18 30 14Z','M46 40C48 23 44 13 39 11c-8-2-12 12 7 29Z','M46 40c5-18 17-24 24-18 7 10-10 17-24 18Z','M65 54C57 39 58 31 65 30c6 0 10 11 0 24Z','M65 54c11-17 25-16 27-8 3 9-11 13-27 8Z','M65 54c11 0 20 7 18 13-4 8-15 1-18-13Z','M33 61C24 46 10 46 9 53 6 60 18 65 33 61Z'],
 fern:['M55 73C48 41 49 20 62 8c4 21-1 45-7 65Z','M52 73C30 49 15 29 10 24c23 0 39 17 42 49Z','M59 73c5-31 21-51 37-54-2 19-18 41-37 54Z','M45 74C19 67 8 57 7 48c18-1 34 12 38 26Z','M63 72c9-16 23-19 37-18-8 10-18 16-37 18Z'],
 aloe:['M56 76C44 54 43 22 56 7c11 24 10 53 0 69Z','M47 76C26 63 18 42 14 28c17 6 35 26 33 48Z','M62 76c0-24 12-41 29-52-4 25-15 43-29 52Z','M44 77C28 74 15 65 8 54c18 1 32 8 36 23Z','M63 76c8-14 24-20 36-20-12 15-26 20-36 20Z'],
 succulent:['M49 75C28 79 13 65 13 59c12-4 26 2 36 16Z','M58 75c8-18 23-20 37-16-7 14-22 19-37 16Z','M50 73C31 63 25 44 29 38c13 2 22 17 21 35Z','M59 73c-2-18 10-35 23-38 1 17-8 28-23 38Z','M54 68c-10-12-14-40-3-49 14 10 16 37 3 49Z'],
 herb:['M49 41C32 43 18 31 20 20c12-6 27 7 29 21Z','M57 46C56 29 68 13 83 14c9 9-6 26-26 32Z','M45 62C27 65 15 56 12 47c13-6 29 2 33 15Z','M60 65c5-15 21-23 33-18 2 12-16 20-33 18Z']
};
const style={
 alocasia:['alocasia','#326b52','#e2ac87'], maranta:['maranta','#568956','#bd77a2'], pothos:['pothos','#6f9843','#e2ac87'],
 philo:['philo','#3c775b','#d3918f'], begonia:['begonia','#4a805d','#b19bc7'], jade:['jade','#5f955f','#d19e68'],
 papyrus:['papyrus','#538554','#c7a37b'], snake:['snake','#548350','#d6a05f'], tradescantia:['pothos','#88659b','#d69588'],
 oxalis:['oxalis','#815788','#bd946f'], soleirolia:['jade','#6c9d48','#a8b5ce'], dracaena:['snake','#4a7e55','#d28f75'],
 fern:['fern','#4b975e','#bfac83'], ficus:['jade','#347653','#8ca6b6'], spider:['aloe','#77a16a','#c9a3c5'],
 lantana:['herb','#528363','#e1a779'], christmas:['jade','#538465','#d88483'], bearpaw:['succulent','#7e9e70','#cf9b79'],
 aloe:['aloe','#65916b','#be866e'], succulent:['succulent','#73988a','#d2ad87'], cactus:['cactus','#619361','#cd956c'],
 basil:['herb','#6a9b4e','#c99276'], thai:['herb','#587b58','#ba8ea5'], mint:['herb','#538c61','#9eb9a0'],
 chives:['papyrus','#569050','#c5a5ca'], parsley:['fern','#6a9c50','#e1b677'], sage:['herb','#809980','#a3b3ce'],
 viet:['philo','#64845c','#c89e7c'], rosemary:['fern','#57837a','#b98c67'], coriander:['fern','#6f9c50','#dfaa85'], lettuce:['succulent','#8ca958','#c4957c']
};
export const artNames=Object.keys(style);
export function plantArt(name='basil'){
 const [form,green,pot]=style[name]??style.basil;
 const veins={alocasia:'M53 53 53 26m0 18L26 23m28 21 31-21',maranta:'M48 48 26 24m31 19 14-24M42 65 19 52m45 10 21-13',begonia:'M24 32h.1m14-3h.1m2 9h.1m30-6h.1m8-7h.1m-17 22h.1m-39 7h.1m8 6h.1m47 1h.1',snake:'M35 26l7 3m-5 9 8 3m9-20 7 1m-6 12h7m11 9 9-8',pothos:'M35 41 26 29m38 0 10-10m1 29 12-7',fern:'M52 69 60 16M50 68 20 32m43 30 23-35'};
 return `<svg class="plant-art" viewBox="0 0 108 109" fill="none" aria-hidden="true"><ellipse cx="54" cy="101" rx="38" ry="5" fill="#314d32" opacity=".09"/><path d="M54 82V30m0 50L31 42m23 38 24-34M53 81 28 58m26 22 26-19" stroke="#516d46" stroke-width="2" stroke-linecap="round"/>${forms[form].map((d,i)=>`<path d="${d}" fill="${i%3===1?'#91ac66':green}" stroke="#365b3d" stroke-width="1.3" stroke-linejoin="round"/>`).join('')}<path d="${veins[form]??'M48 67 30 54m32 10 20-11M53 48l8-21'}" stroke="#e9edb2" opacity=".72" stroke-width="${form==='begonia'?3:1.3}" stroke-linecap="round"/><path d="M32 77h44l-6.5 21.5a5 5 0 0 1-4 3H43a5 5 0 0 1-4-3Z" fill="${pot}" stroke="#8a6950" stroke-width="1.2"/><rect x="29" y="74" width="50" height="7" rx="3.5" fill="${pot}" stroke="#8a6950" stroke-width="1.2"/><path d="m42 83 3 14m5-14 1.2 14m7-14-.4 14m7-14-2 14" stroke="#fff5dc" opacity=".44" stroke-width="1.4" stroke-linecap="round"/></svg>`;
}

export function plantListIcon(type){
  const shapes={
    alocasia:'<rect width="28" height="28" rx="7" fill="#e7efe3"/><path d="M14 22v-5" stroke="#3c6350" stroke-width="1.4" stroke-linecap="round"/><path d="M14 20C9 17 5 12 6 7c4-1 6 0 8 3 2-3 5-4 8-3 1 5-3 10-8 13Z" fill="#416d56"/><path d="M14 19v-8m0 5-5-4m5 4 5-4" stroke="#b3c8a5" stroke-width="1" stroke-linecap="round"/>',
    jade:'<rect width="28" height="28" rx="7" fill="#f2eee1"/><path d="M14 22V8m0 9-5-4m5 4 5-4" stroke="#58744c" stroke-width="1.4" stroke-linecap="round"/><ellipse cx="14" cy="8.3" rx="2.7" ry="3.9" fill="#75945d"/><ellipse cx="9" cy="13" rx="3.6" ry="2.6" transform="rotate(33 9 13)" fill="#89a56c"/><ellipse cx="19" cy="13" rx="3.6" ry="2.6" transform="rotate(-33 19 13)" fill="#89a56c"/><path d="M11 22h6" stroke="#a9845d" stroke-width="1.4" stroke-linecap="round"/>'
  };
  return Object.hasOwn(shapes,type)?`<svg class="plant-list-icon sample-icon" width="28" height="28" viewBox="0 0 28 28" aria-hidden="true">${shapes[type]}</svg>`:`<span class="plant-list-icon neutral-icon">${icon('leaf',17)}</span>`;
}
