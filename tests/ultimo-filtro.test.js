/* rentas.html · Último filtro: existe el apartado, está oculto si el script no manda datos y conoce todos los estados. Uso: node tests/ultimo-filtro.test.js */
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const h=fs.readFileSync(path.join(__dirname,'..','rentas.html'),'utf8'),i=h.indexOf('const FILTRO='),j=h.indexOf('function celFiltro',i);assert(i>0&&j>i);
const T=vm.runInNewContext(h.slice(i,j)+'\n({FILTRO,abierto,leToca,textoEstado})');
['excel','sicun','cruce','confirmar','marcar','respondio','manual','listo'].forEach(e=>assert(T.FILTRO[e],e));
assert.strictEqual(T.abierto({estado:'listo'}),false);assert.strictEqual(T.abierto({estado:'excel'}),true);
assert(/id="sec-filtro"[^>]*hidden/.test(h));assert(h.includes("$('sec-filtro').hidden=!fil"));
assert.strictEqual(T.leToca({estado:'respondio'}),false);assert.strictEqual(T.abierto({estado:'respondio'}),true);assert.strictEqual(T.leToca({estado:'confirmar'}),true);
assert.strictEqual(T.textoEstado({estado:'excel',hacer:'En SICUN, agrega 1.'}),'Falta corregir SICUN y el Excel');assert.strictEqual(T.textoEstado({estado:'excel',hacer:'Cambia la marca.'}),T.FILTRO.excel);
console.log('Todo OK');
