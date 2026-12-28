/* rentas.html · lo que falta de captura no se mezcla con los pendientes de códigos. Uso: node tests/rentas-capturas.test.js */
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const h=fs.readFileSync(path.join(__dirname,'..','rentas.html'),'utf8'),i=h.indexOf('const esCaptura='),j=h.indexOf('function fill(id',i);assert(i>0&&j>i);
const T=vm.runInNewContext(h.slice(i,j)+'\n({faltaCaptura,obsCodigo})'),n=o=>[T.faltaCaptura({observaciones:o}),T.obsCodigo({observaciones:o}).length];
const cap='Marcó SIN CÓDIGO, pero en tu informe no hay captura (evidencia) debajo de este CRC. Pégala…',cas='Marcó CRUCE REVISADO, pero la casilla sola ya no quita la alerta: escribe por qué en SUSTENTO CRUCE.',cod='Código 5 repetido';
assert.deepStrictEqual(n([cap]),[true,0]);assert.deepStrictEqual(n([cap,cas]),[true,0]);assert.deepStrictEqual(n([cod,cap,cas]),[true,2]);assert.deepStrictEqual(n([cod,cas]),[false,2]);assert.deepStrictEqual(n([]),[false,0]);
console.log('Todo OK');
