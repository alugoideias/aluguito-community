const defaultSkin = {id:'capivara',name:'Capivara (Comunidade)',file:'capivara-comunidade.png',format:'static',animated:false};
const builtins = [defaultSkin];
function skinList(data){return[...builtins,...(data.skins||[])].map(({id,name})=>({id,name}));}
function activeSkinId(data) {
 const {skinId} = data;
 // The former implicit choice was also saved as "default" by older versions.
 return skinId !== 'default' && skinList(data).some(skin => skin.id === skinId)
  ? skinId
  : defaultSkin.id;
}
function imageFormat({width,height}){if(width===1536&&[1872,2288].includes(height))return'original';if(width===1536&&height===1024)return'atlas24';return'static';}
const coffeeDuration = 4000;
module.exports={builtins,skinList,activeSkinId,imageFormat,coffeeDuration};
