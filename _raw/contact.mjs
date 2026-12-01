import sharp from 'sharp'; import fs from 'fs';
const files=fs.readdirSync('fotos').filter(f=>/\.jpe?g$/i.test(f)).sort();
const W=300,H=200,cols=6,rows=Math.ceil(files.length/cols);
const comps=[];
for(const [i,f] of files.entries()){
 const buf=await sharp('fotos/'+f).resize(W,H,{fit:'cover'}).toBuffer();
 const label=Buffer.from(`<svg width="${W}" height="22"><rect width="100%" height="100%" fill="black"/><text x="4" y="16" font-size="13" fill="yellow" font-family="Arial">${i}:${f.slice(0,28)}</text></svg>`);
 comps.push({input:buf,left:(i%cols)*W,top:Math.floor(i/cols)*(H+22)+22});
 comps.push({input:label,left:(i%cols)*W,top:Math.floor(i/cols)*(H+22)});
}
await sharp({create:{width:W*cols,height:rows*(H+22),channels:3,background:'#222'}}).composite(comps).jpeg({quality:70}).toFile(process.env.OUT);
console.log(files.length);
