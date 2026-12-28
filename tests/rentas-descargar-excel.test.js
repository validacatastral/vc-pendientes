/* rentas.html · "Descargar Excel": RESUMEN, PENDIENTES DE CRUCE, LO QUE FALTA y REVISADOS A MANO; CRC como texto.
   Datos sintéticos. Uso: node tests/rentas-descargar-excel.test.js [salida.xlsx] */
'use strict';
var fs=require('fs'),path=require('path'),vm=require('vm'),zlib=require('zlib'),assert=require('assert');
var html=fs.readFileSync(path.join(__dirname,'..','rentas.html'),'utf8');
function cut(from,to){var i=html.indexOf(from),j=html.indexOf(to,i);assert(i>=0&&j>i,'no se halló: '+from);return html.slice(i,j);}
var T=vm.runInNewContext(cut('function xlsxCol(',"$('download-xlsx').onclick")+'\n({xlsxHojas,xlsxRentas,xlsxNombre});',{TextEncoder:TextEncoder});
var A={tecnico:'ANA',crc:'150110000000000000000011',smz:'01-002-003',predio:'CONFORME',contribuyente:'CONFORME',codigo:'123',correcto:'P: 0000000456\nC: 7'};
var v={dist:'COMAS',tec:'',tecs:['ANA','LUIS'],obs:[Object.assign({o:'Revisar <a> & "b"'},A),Object.assign({o:'Otra'},A)],pend:[{tecnico:'LUIS',crc:'150110000000000000000022',smz:'01-002-004',estado:'PENDIENTE',predio:'',contribuyente:'',codigo:'9'}],rev:[]};
var buf=Buffer.from(T.xlsxRentas(T.xlsxHojas(v))),files={},eocd=buf.length-22,total=buf.readUInt16LE(eocd+10),p=buf.readUInt32LE(eocd+16);
for(var i=0;i<total;i++){var crc=buf.readUInt32LE(p+16),size=buf.readUInt32LE(p+24),n=buf.readUInt16LE(p+28),l=buf.readUInt32LE(p+42),name=buf.toString('utf8',p+46,p+46+n),st=l+30+buf.readUInt16LE(l+26)+buf.readUInt16LE(l+28),d=buf.subarray(st,st+size);assert.strictEqual(zlib.crc32(d),crc,name);files[name]=d.toString('utf8');p+=46+n;}
['RESUMEN','PENDIENTES DE CRUCE','LO QUE FALTA','REVISADOS A MANO'].forEach(function(h){assert(files['xl/workbook.xml'].includes('name="'+h+'"'),h);});
var grid=function(k){return files['xl/worksheets/sheet'+k+'.xml'].split('<row ').slice(1).map(function(r){return (r.match(/<c [^>]*>[\s\S]*?<\/c>/g)||[]).map(function(c){return c.replace(/<[^>]+>/g,'').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');});});};
assert.deepStrictEqual(grid(1).slice(1),[['ANA','0','1','0'],['LUIS','1','0','0'],['TOTAL','1','1','0']],'dos alertas del mismo CRC cuentan como una unidad');
assert.deepStrictEqual(grid(2)[1],['ANA',A.crc,'01-002-003','CONFORME','CONFORME','123',A.correcto,'Revisar <a> & "b"','']);
assert.strictEqual(grid(2).length,3);assert.strictEqual(grid(3)[1][1],'150110000000000000000022');assert.strictEqual(grid(4).length,1);
assert.strictEqual(T.xlsxNombre('COMAS','',new Date(2026,11,23)),'rentas_COMAS_TODOS_261223.xlsx');
assert(html.includes('id="download-xlsx"'));
if(process.argv[2])fs.writeFileSync(process.argv[2],buf);
console.log('Todo OK');
