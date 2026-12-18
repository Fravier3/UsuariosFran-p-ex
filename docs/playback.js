const key = value => String(value || '').normalize('NFC').trim().replace(/\s+/gu,' ').toLowerCase();
const letters = new Map();
const windows1252 = '€\u0081‚ƒ„…†‡ˆ‰Š‹Œ\u008dŽ\u008f\u0090‘’“”•–—˜™š›œ\u009džŸ';
for(const letter of 'ÁÉÍÓÚÜÑáéíóúüñ¿¡«»‘’“”…–—'){
  const bytes = new TextEncoder().encode(letter);
  letters.set(String.fromCharCode(...bytes),letter);
  letters.set(Array.from(bytes,b=>b>=128 && b<160?windows1252[b-128]:String.fromCharCode(b)).join(''),letter);
}
const brokenLetters = new RegExp([...letters.keys()].join('|'),'gu');
export function playbackTitle(title){
  const decoded=String(title||'').replace(brokenLetters,m=>letters.get(m));
  const [name]=decoded.split(' / ',1);
  const cleaned=name.replace(/\s*\/\s*(?:https?:\/\/)?(?:[\p{L}\p{N}-]+\.)+[\p{L}]{2,63}\.?(?:\/\S*)?\s*$/iu,'').trim();
  return cleaned||'Título desconocido';
}
export function playbackRows(accounts,sessions){
  const result=new Map();
  for(const s of sessions){
    const user=key(s.user);
    if(!user)continue;
    let matches=accounts.filter(a=>key(a.username)===user);
    if(!matches.length)matches=accounts.filter(a=>key(a.assigned)===user);
    if(matches.length!==1)continue;
    const id=matches[0].id;
    const prefix={playing:'Viendo',paused:'En pausa',buffering:'Cargando'}[s.state]||'Sesión activa';
    const label=prefix+' · '+playbackTitle(s.title)+' ('+(s.route==='direct'?'Directo':s.route==='relay'?'Indirecto':'Ruta sin confirmar')+')';
    const labels=result.get(id)||[];
    labels.push(label);
    result.set(id,labels);
  }
  return result;
}

