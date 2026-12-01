import sharp from 'sharp'; import fs from 'fs';
const map={ 'La-Kasa-Crea-1-scaled.jpg':'hero-laser','LaKasaCrea-21-1-scaled.jpg':'luces-pista','LaKasaCrea-34-1-scaled.jpg':'pista-laser','LaKasaCrea-84-1-scaled.jpg':'dj-cabina','LaKasaCrea-36-1-scaled.jpg':'banda-escenario','LaKasaCrea-01-1-scaled.jpg':'pista-humo','LaKasaCrea-06-1-scaled.jpg':'pista-gobos','LaKasaCrea-64-1-scaled.jpg':'pareja-baile','LaKasaCrea-11-1-scaled.jpg':'artista-vinilo','grabacion-de-sonido-2-scaled.jpg':'estudio-grabacion','IMG-20210912-WA0052.jpg':'show-cueva','IMG_3210-scaled.jpg':'festival-tarima','IMG_3284-scaled.jpg':'cantante-azul','IMG_3354-scaled.jpg':'banda-festival','IMG_3435-scaled.jpg':'acordeon','IMG_3440-scaled.jpg':'clarinete','IMG_3445-1-scaled.jpg':'vientos','IMG_3448-1-scaled.jpg':'bateria','IMG_3151-scaled.jpg':'cantante','IMG_3099-scaled.jpg':'festival-noche','IMG_3133-scaled.jpg':'fogata','IMG_3054-scaled.jpg':'feria-kreativa','IMG_3069-scaled.jpg':'feria-kreativa-2'};
const out='../src/assets/img'; fs.mkdirSync(out,{recursive:true});
for(const [f,n] of Object.entries(map)){
  for(const w of [1600,800]) await sharp('fotos/'+f).rotate().resize({width:w,withoutEnlargement:true}).webp({quality:w>1000?72:70}).toFile(`${out}/${n}-${w}.webp`);
  await sharp('fotos/'+f).rotate().resize(1200,630,{fit:'cover'}).jpeg({quality:78}).toFile(`${out}/og-${n}.jpg`);
}
console.log('ok');
