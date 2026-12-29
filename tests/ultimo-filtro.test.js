/* rentas.html · Último filtro: existe el apartado, está oculto si el script no manda datos y conoce todos los estados. Uso: node tests/ultimo-filtro.test.js */
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const h=fs.readFileSync(path.join(__dirname,'..','rentas.html'),'utf8'),i=h.indexOf('const FILTRO='),j=h.indexOf('function celFiltro',i);assert(i>0&&j>i);
const T=vm.runInNewContext(h.slice(i,j)+'\n({FILTRO,abierto})');
['excel','sicun','cruce','confirmar','manual','listo'].forEach(e=>assert(T.FILTRO[e],e));
assert.strictEqual(T.abierto({estado:'listo'}),false);assert.strictEqual(T.abierto({estado:'excel'}),true);
assert(/id="sec-filtro"[^>]*hidden/.test(h));assert(h.includes("$('sec-filtro').hidden=!fil"));
console.log('Todo OK');
