/* Nombre de la pestaña del Excel (row.hoja sin el paréntesis final). Datos inventados.
   Uso: node tests/nombre-pestana.test.js */
'use strict';
var fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
var html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
function cut(from,to){var i=html.indexOf(from),j=html.indexOf(to,i);assert(i>=0&&j>i,'no se halló: '+from);return html.slice(i,j);}
var T=vm.runInNewContext([cut('const str = value','\nfunction node('),cut('const COLUMNS=','function observacion('),cut('const MSG_FALSO','async function copy(')].join('\n')+'\n({nombrePestana,rowValues,COLUMNS,buildMessage,category});',{});
var POL='999000001';
function f(o){return Object.assign({poligono:POL,tecnico:'ANA',validador:'VAL_TITULARES',hoja:'VAL_TITULARES_3-(NIKOL)',fi:'',codigo:'000000000000000000000001',smz:'01-001-001',piso:'',estado:'APLICA',resultado:'⚠ SIN CAMBIO EN SICUN',campos:'',obs:'',nota:''},o);}

// 1) Ejemplos
assert.strictEqual(T.nombrePestana({hoja:'VAL_TITULARES_3-(NIKOL)',validador:'VAL_TITULARES'}),'VAL_TITULARES_3');
assert.strictEqual(T.nombrePestana({hoja:'VAL_CATEGORIAS-AREAS_2-(NIKOL)',validador:'VAL_CATEGORIAS-AREAS'}),'VAL_CATEGORIAS-AREAS_2');
assert.strictEqual(T.nombrePestana({hoja:'VAL_USO_CIIU-(COMPARTIDO)',validador:'VAL_USO_CIIU'}),'VAL_USO_CIIU');
assert.strictEqual(T.nombrePestana({validador:'VAL_X'}),'VAL_X','sin hoja');
assert.strictEqual(T.nombrePestana({hoja:'',validador:'VAL_X'}),'VAL_X');
assert.strictEqual(T.nombrePestana({hoja:'no va',validador:'VAL_X'}),'VAL_X','hoja rara');
assert.strictEqual(T.nombrePestana({hoja:'(NIKOL)',validador:'VAL_X'}),'VAL_X','queda vacío');

// 2) Dos pestañas del mismo validador salen separadas en el mensaje
var r2=f({hoja:'VAL_TITULARES_2-(ANA)',codigo:'000000000000000000000002'}),r3=f();
var m=T.buildMessage([r2,r3],POL);
assert(m.includes('VAL_TITULARES_2 (1)')&&m.includes('VAL_TITULARES_3 (1)'),m);
assert(!m.includes('NIKOL')&&!m.includes('(ANA)'),'sin el nombre del paréntesis');

// 3) El Excel lleva el nombre de pestaña con su número; row.validador no cambia
assert.strictEqual(T.rowValues(r3)[1],'VAL_TITULARES_3');assert.strictEqual(r3.validador,'VAL_TITULARES');
assert.strictEqual(T.rowValues(f({hoja:'no va'}))[1],'VAL_TITULARES');

// 4) Filtro: opciones y comparación usan el nombre de la pestaña; la tabla usa rowValues
assert(/new Set\(data\.filas\.map\(nombrePestana\)\)/.test(html),'opciones del filtro');
assert(/\(!validator\|\|nombrePestana\(r\)===validator\)/.test(html),'comparación del filtro');
var rows=[r2,r3],sel=[...new Set(rows.map(T.nombrePestana))].sort();
assert.deepStrictEqual(sel,['VAL_TITULARES_2','VAL_TITULARES_3']);
assert.deepStrictEqual(rows.filter(function(r){return T.nombrePestana(r)==='VAL_TITULARES_3';}),[r3]);

// 5) No se muestra la hoja completa y no se toca row.validador al clasificar
assert(!/\.hoja\b/.test(html.replace(/str\(row\.hoja\)/,'')),'row.hoja solo se usa dentro de nombrePestana');
console.log('ok nombrePestana');
