const{test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');const{builtins,skinList,activeSkinId,imageFormat}=require('../src/skins.cjs');
test('all bundled skins exist and use the expected animation grid',()=>{assert.deepEqual(skinList({}).map(s=>s.name),['Capivara (Comunidade)','Frontal (estilo 3D)','Clássico (pixel)','Clássico (sem pixel)','Aventureiro','Natal','Cientista']);for(const skin of builtins){const png=fs.readFileSync(path.join(__dirname,'../assets',skin.file));assert.equal(png.subarray(1,4).toString(),'PNG');const width=png.readUInt32BE(16),height=png.readUInt32BE(20);assert.equal(imageFormat({width,height}),skin.format);}assert.equal(imageFormat({width:1280,height:1280}),'static');assert.equal(imageFormat({width:1536,height:1024}),'atlas24');});
test('Capivara is the default for new profiles and profiles using the old default',()=>{
 for(const skinId of [undefined, 'default', 'missing']) assert.equal(activeSkinId({skinId}),'capivara');
});
test('explicit bundled and imported skin choices are preserved',()=>{
 for(const {id} of builtins) assert.equal(activeSkinId({skinId:id}),id);
 assert.equal(activeSkinId({skinId:'imported',skins:[{id:'imported',name:'Personalizado'}]}),'imported');
});
test('coffee animation contains six frames for each of four costume rows',()=>{const png=fs.readFileSync(path.join(__dirname,'../assets/aluguito-coffee-cores.png'));assert.equal(png.readUInt32BE(16),1536);assert.equal(png.readUInt32BE(20),1024);assert.equal(png[25],6);});
test('classic skins use their original coffee poses and frontal skins have dedicated artwork',()=>{
 assert.deepEqual(builtins.filter(skin=>skin.coffeeRow !== undefined).map(skin=>[skin.id,skin.coffeeRow]),[['pixel',0],['cartoon',1]]);
 assert.deepEqual(builtins.filter(skin=>skin.frontalMotion).map(skin=>[skin.id,skin.coffeeFile]),[
  ['frontal','aluguito-frontal-cafe.png'],
  ['aventureiro','aluguito-aventureiro-cafe.png'],
  ['natal','aluguito-natal-cafe.png'],
  ['cientista','aluguito-cientista-cafe.png']
 ]);
});
test('dedicated coffee artwork has six transparent poses in a 3-by-2 grid',()=>{
 for(const skin of builtins.filter(item=>item.coffeeFile)){
  const png=fs.readFileSync(path.join(__dirname,'../assets',skin.coffeeFile));
  assert.equal(png.readUInt32BE(16),1536,skin.id);
  assert.equal(png.readUInt32BE(20),1024,skin.id);
  assert.equal(png[25],6,skin.id);
 }
});
