import test from 'node:test';
import assert from 'node:assert/strict';
import {playbackRows} from '../docs/playback.js';
test('username takes priority; unique full names match and ambiguous names do not',()=>{
 const accounts=[{id:'2',username:'Fvstream02',assigned:'Vizio Fran'},{id:'3',username:'test',assigned:'Shared'},{id:'4',username:'another',assigned:'Shared'}];
 const row=(user,title,state='playing')=>({user,title,state});
 const result=playbackRows(accounts,[row(' VIZIO  FRAN ','El Ã¡rbol muy muy lejano'),row('fvstream02','Otra película','paused'),row('Shared','Sin asignar')]);
 assert.deepEqual([...result],[['2',['Viendo · El árbol muy muy lejano (Ruta sin confirmar)','En pausa · Otra película (Ruta sin confirmar)']]]);
});
