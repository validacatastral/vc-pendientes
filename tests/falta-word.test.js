/* rentas.html · Falta en tu Word: oculto si el script no manda datos; lo resuelto no se lista. Uso: node tests/falta-word.test.js */
'use strict';
const fs=require('fs'),path=require('path'),assert=require('assert');
const h=fs.readFileSync(path.join(__dirname,'..','rentas.html'),'utf8');
assert(/id="sec-word"[^>]*hidden/.test(h));assert(h.includes("$('sec-word').hidden=!wor"));
assert(h.includes('worRows=worMios.filter(f=>!f.listo)'));assert(h.includes('data-copy="word"')&&h.includes('word:[...new Set(worRows'));
console.log('Todo OK');
