// Datos sintéticos. Uso: node tests/copiar-mensaje.test.js
'use strict';
var fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
var html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
function cut(from,to){var i=html.indexOf(from),j=html.indexOf(to,i);assert(i>=0&&j>i,'no se halló: '+from);return html.slice(i,j);}
var T=vm.runInNewContext([cut('const str = value','\nfunction node('),cut('function nombrePestana(','function rowValues('),cut('const MSG_FALSO','async function copy(')].join('\n')+'\n({category,pending,messageRows,buildMessage,messageMotivo});');
var POL='999000001',FALSO='⚠ Sin cambio en SICUN · el dato ya cumple la regla: posible falso error, si es así marcar NO APLICA';
var MAL='◐ Cambió pero sigue mal: dice POSEEDOR pero tiene escritura pública. Con escritura es propietario: cambiar la condición (R2P)';
function f(o){return Object.assign({poligono:POL,tecnico:'ANA',validador:'VAL_A',fi:'',codigo:'000000000000000000000001',smz:'01-001-001',piso:'',estado:'APLICA',resultado:'⚠ SIN CAMBIO EN SICUN',campos:'',obs:'',nota:''},o);}

// 1. clasificación
[[FALSO,'APLICA','sinCambio'],[FALSO,'NO APLICA','sinCambio'],['Sin cambio en SICUN: NO APLICA según regla','APLICA','sinCambio'],
 ['ℹ NO APLICA pero SICUN cambió','NO APLICA','noAplica'],['◐ NO APLICA pero sigue mal','NO APLICA','noAplica'],
 ['⚠ SIN CAMBIO EN SICUN','APLICA','sinCambio'],['✔ Revisado a mano · Sin cambio en SICUN','APLICA','revisado']
].forEach(function(c){assert.strictEqual(T.category({resultado:c[0],estado:c[1]}),c[2],c[0]);});
assert.strictEqual(T.pending({resultado:FALSO,estado:'APLICA'}),true);

// 2. un técnico: formato exacto
var rows=[
 f({validador:'VAL_TITULAR_INSCRIPCION',resultado:MAL,smz:'20-064-015',codigo:'150117200640150101010011'}),
 f({validador:'VAL_CATEGORIAS-AREAS_2',resultado:'◐ Cambió otra unidad del lote · Posible renumeración: 150117200220260101010099',smz:'20-022-026',piso:'2',codigo:'CRC-X'})
];
var esperado=['ANA, pendientes del polígono '+POL+':','','POR CORREGIR','VAL_TITULAR_INSCRIPCION (1)',
 'Sigue mal: dice POSEEDOR pero tiene escritura pública. Con escritura es propietario: cambiar la condición','- 20-064-015 · 150117200640150101010011','',
 'POR CONFIRMAR','VAL_CATEGORIAS-AREAS_2 (1)','Cambió otra unidad del lote','- 20-022-026 · piso 2 · CRC-X','','Si ya lo corregiste, revisa que se haya guardado en SICUN.'].join('\n');
assert.strictEqual(T.buildMessage(rows,POL),esperado);
assert(!/[⚠ℹ◐✔]|\(R\d/.test(T.buildMessage(rows,POL)),'sin íconos ni códigos de regla');

// 3. posible falso error va en POR CONFIRMAR; lote en lugar de CRC; sin piso
var m=T.buildMessage([f({resultado:FALSO,codigo:'',fi:'FI.30.06'}),f({validador:'VAL_B',codigo:'000000000000000000000002'})],POL);
var iConf=m.indexOf('POR CONFIRMAR'),iCorr=m.indexOf('POR CORREGIR');
assert(iCorr>=0&&iConf>iCorr);
assert(m.indexOf('No se ve el cambio en SICUN. Si sí lo hiciste, revisa que se haya guardado; si no hacía falta, marca NO APLICA')>iConf);
assert(m.indexOf('código ilegible en el Excel')>iConf&&!m.slice(0,iConf).includes('código ilegible'));
assert(!m.includes('FI.30.06'),'fi no es el lote: nunca se usa');
assert(T.buildMessage([f({codigo:'15011720'})],POL).includes('- 01-001-001 · 15011720'));
assert(!m.includes('piso'));
assert(m.slice(iCorr,iConf).includes('VAL_B'));
var soloFalso=T.buildMessage([f({resultado:FALSO})],POL);assert(!soloFalso.includes('POR CORREGIR')&&soloFalso.includes('POR CONFIRMAR'));

// 4. todos los técnicos y SIN ASIGNAR
var multi=T.buildMessage([f({tecnico:'LUIS',codigo:'000000000000000000000003'}),f({tecnico:'',codigo:'000000000000000000000004'}),f({tecnico:'ANA'}),f({tecnico:'  ',codigo:'000000000000000000000005'})],POL);
var heads=multi.split('\n').filter(l=>/, pendientes del polígono/.test(l));
assert.deepStrictEqual(heads,['ANA, pendientes del polígono '+POL+':','LUIS, pendientes del polígono '+POL+':','SIN ASIGNAR, pendientes del polígono '+POL+':']);
var sin=multi.slice(multi.indexOf('SIN ASIGNAR,'));assert(sin.includes('000000000000000000000004')&&sin.includes('000000000000000000000005')&&!sin.includes('000000000000000000000003'));
assert.strictEqual(multi.split('Si ya lo corregiste').length-1,3);

// 5. sin verificadas ni revisadas a mano
var excl=[f({resultado:'✔ VERIFICADO',codigo:'VERIF1'}),f({resultado:'✔ Revisado a mano · ver columna REVISIÓN',resultadoSicun:'⚠ SIN CAMBIO EN SICUN',codigo:'REVIS1'}),f({resultado:'otra cosa',codigo:'NEUTRO1'})];
assert.strictEqual(T.messageRows(excl).length,0);assert.strictEqual(T.buildMessage(excl,POL),'');
var mez=T.buildMessage(excl.concat(f({codigo:'QUEDA1'})),POL);assert(mez.includes('QUEDA1')&&!/VERIF1|REVIS1|NEUTRO1/.test(mez));

// 6. sin observación ni nota
var priv=T.buildMessage([f({obs:'JUAN PEREZ DNI 00000000',nota:'nota secreta',campos:'CAMPO_PRIVADO'})],POL);
assert(!/JUAN|DNI|secreta|CAMPO_PRIVADO/.test(priv));

// 7. botón desactivado sin filas por atender
assert.strictEqual(T.messageRows([]).length,0);
assert(/\$\('copy-message'\)\.disabled=!messageRows\(rows\)\.length/.test(html),'el botón se desactiva sin filas por atender');

// 8. sin repetir filas idénticas
var dup=T.buildMessage([f(),f(),f({codigo:'000000000000000000000009'})],POL);
assert.strictEqual(dup.split('000000000000000000000001').length-1,1);assert(dup.includes('VAL_A (2)'));
// 9. filas conformes (✔) fuera del mensaje
['✔ NO APLICA CONFIRMADO','✔ CAMBIÓ (otra unidad del lote)','  ✔ VERIFICADO'].forEach(function(r){
 assert.strictEqual(T.messageRows([f({resultado:r,estado:'NO APLICA'})]).length,0,r);assert.strictEqual(T.buildMessage([f({resultado:r})],POL),'',r);});
assert.strictEqual(T.category({resultado:'✔ NO APLICA CONFIRMADO',estado:'NO APLICA'}),'noAplica','category() no cambia');

// 10. texto simple (solo mensaje)
function mot(r,o){return T.messageMotivo(f(Object.assign({resultado:r},o||{})));}
assert.strictEqual(mot('⚠ Sin cambio en SICUN · no se corrigió, sigue mal: dice POSEEDOR · qué hacer: cambiar la condición'),'Sigue mal: dice POSEEDOR. Qué hacer: cambiar la condición');
assert.strictEqual(mot('⚠ Sin cambio en SICUN · sigue igual: CON · Fecha Construcción — revisa que se haya guardado'),'Sigue igual: Fecha Construcción');
assert.strictEqual(mot('⚠ Sin cambio en SICUN · sigue igual: TIT · RUC, TIT · Razón Social, TIT · Tipo de Titular — revisa que se haya guardado'),'Sigue igual: RUC, Razón Social, Tipo de Titular');
assert.strictEqual(mot('⚠ Sin cambio en SICUN · sigue igual: UA · A, OBR · B, REC · C, ING · D, CON · E'),'Sigue igual: A, B, C, D, E');
assert.strictEqual(mot('⚠ Sin cambio en SICUN · La observación dice que el uso es comercio'),'La observación dice que el uso es comercio');
assert.strictEqual(mot('⚠ SIN CAMBIO EN SICUN'),'No se ve el cambio en SICUN');
assert.strictEqual(mot('ℹ NO APLICA pero SICUN cambió',{estado:'NO APLICA'}),'Marcaste NO APLICA, pero en SICUN sí hubo un cambio. Confirma la marca');
var uso='Sigue mal: uso genérico de suelo. Qué hacer: usar 0101 · CIIU 4711 (Comercio al por menor)';
assert.strictEqual(mot('⚠ Sin cambio en SICUN · no se corrigió, sigue mal: uso genérico de suelo · qué hacer: usar 0101 · CIIU 4711 (Comercio al por menor)'),uso);
assert.strictEqual(mot('◐ Cambió, revisar: uso genérico (R8B) · qué hacer: confirmar uso 0101 CIIU 4711'),'Cambió, revisar: uso genérico. Qué hacer: confirmar uso 0101 CIIU 4711');
assert.strictEqual(mot(FALSO),'No se ve el cambio en SICUN. Si sí lo hiciste, revisa que se haya guardado; si no hacía falta, marca NO APLICA');

// 11. una línea en blanco entre validadores
var vv=T.buildMessage([f({validador:'VAL_A'}),f({validador:'VAL_B',codigo:'000000000000000000000002'})],POL);
assert(vv.includes('- 01-001-001 · 000000000000000000000001\n\nVAL_B (1)'));assert(!/\n\n\n/.test(vv));
console.log('copiar-mensaje: OK');
