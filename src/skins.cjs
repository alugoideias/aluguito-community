const defaultSkin = {id:'capivara',name:'Capivara (Comunidade)',file:'capivara-comunidade.png',format:'static',animated:false};
const frontalSkin = {id:'frontal',name:'Frontal (estilo 3D)',file:'aluguito-frontal-atlas.png',format:'atlas24',frontalMotion:true,coffeeFile:'aluguito-frontal-cafe.png'};
const builtins = [
 defaultSkin, frontalSkin,
 {id:'pixel',name:'Clássico (pixel)',file:'aluguito.png',format:'original',coffeeRow:0},
 {id:'cartoon',name:'Clássico (sem pixel)',file:'aluguito-cartoon-frente.png',format:'atlas24',softPalette:true,coffeeRow:1},
 {id:'aventureiro',name:'Aventureiro',file:'aluguito-aventureiro-frente.png',format:'atlas24',frontalMotion:true,coffeeFile:'aluguito-aventureiro-cafe.png'},
 {id:'natal',name:'Natal',file:'aluguito-natal-frente.png',format:'atlas24',frontalMotion:true,coffeeFile:'aluguito-natal-cafe.png'},
 {id:'cientista',name:'Cientista',file:'aluguito-cientista-atlas.png',format:'atlas24',frontalMotion:true,coffeeFile:'aluguito-cientista-cafe.png'}
];
function skinList(data){return[...builtins,...(data.skins||[])].map(({id,name})=>({id,name}));}
function activeSkinId(data) {
 const {skinId} = data;
 // The former implicit choice was also saved as "default" by older versions.
 return skinId !== 'default' && skinList(data).some(skin => skin.id === skinId)
  ? skinId
  : defaultSkin.id;
}
function imageFormat({width,height}){if(width===1536&&[1872,2288].includes(height))return'original';if(width===1536&&height===1024)return'atlas24';return'static';}
const coffeeDuration = 7200;
module.exports={builtins,skinList,activeSkinId,imageFormat,coffeeDuration};
