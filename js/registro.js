/* Climalab · registro de actividad para la investigación (decisión D3, 2026-12-18).
 *
 * - Todo se guarda solo en este navegador; nada se envía a ningún servidor.
 * - Sin código de participante no se registra nada.
 * - El código dura solo mientras la pestaña está abierta (sessionStorage): en un ordenador
 *   compartido el siguiente alumno no hereda el código del anterior.
 * - El registro guardado pertenece a un único código. Si se escribe otro código y quedan
 *   datos del anterior, se avisa y hay que descargarlos o borrarlos antes de seguir.
 * - Cada fila lleva un identificador único (id), de modo que si se suben varias descargas
 *   acumuladas se pueden quitar los duplicados.
 * - Los datos son seudonimizados, no anónimos: quien tenga la lista de códigos puede
 *   saber de quién son.
 */
(function (global) {
  'use strict';
  var CLAVE = 'climalab_registro_v2', CLAVE_COD = 'climalab_codigo';
  var SESION = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  var COLS = ['id', 'codigo', 'sesion', 'fecha', 'modo', 'estacion', 'item', 'respuesta', 'correcta', 'acierto', 'extra'];
  var fallo = false;

  function leer() { try { return JSON.parse(localStorage.getItem(CLAVE)) || []; } catch (e) { return []; } }
  function guardar(l) {
    try { localStorage.setItem(CLAVE, JSON.stringify(l)); fallo = false; return true; }
    catch (e) { fallo = true; if (global.Registro && global.Registro.alFallar) global.Registro.alFallar(); return false; }
  }
  function codigo() { try { return sessionStorage.getItem(CLAVE_COD) || ''; } catch (e) { return ''; } }
  function limpiar(c) { return (c || '').trim().toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 20); }
  // Código de las filas guardadas (si hay), para detectar datos de otra persona.
  function codigoGuardado() { var l = leer(); return l.length ? l[0].codigo : ''; }

  // Devuelve {ok, codigo, conflicto}. Si hay datos de otro código, no cambia nada.
  function fijarCodigo(c) {
    c = limpiar(c);
    var previo = codigoGuardado();
    if (c && previo && previo !== c) return { ok: false, codigo: codigo(), conflicto: previo };
    try { if (c) sessionStorage.setItem(CLAVE_COD, c); else sessionStorage.removeItem(CLAVE_COD); } catch (e) { /* sin almacenamiento */ }
    return { ok: true, codigo: c };
  }

  // anotar('lee', '2422', 'amplitud', '18', '18.3', true, {intento: 1})
  function anotar(modo, estacion, item, respuesta, correcta, ok, extra) {
    var c = codigo();
    if (!c) return;                              // sin código no se registra nada
    var l = leer();
    if (l.length && l[0].codigo !== c) return;   // nunca mezclar códigos
    l.push({ id: SESION + '-' + l.length, codigo: c, sesion: SESION, fecha: new Date().toISOString(), modo: modo, estacion: estacion || '',
             item: item, respuesta: respuesta === undefined || respuesta === null ? '' : String(respuesta),
             correcta: correcta === undefined || correcta === null ? '' : String(correcta),
             acierto: ok === null || ok === undefined ? '' : (ok ? 1 : 0), extra: extra ? JSON.stringify(extra) : '' });
    if (guardar(l) && global.Registro.alCambiar) global.Registro.alCambiar(l.length);
  }

  // Punto y coma como separador, para que Excel en español abra el archivo en columnas.
  function csvCampo(v) { v = String(v); return /[",;\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }
  function csv() {
    return '\ufeff' + COLS.join(';') + '\n' + leer().map(function (r) {
      return COLS.map(function (c) { return csvCampo(r[c] === undefined ? '' : r[c]); }).join(';'); }).join('\n') + '\n';
  }
  // Borrar elimina el registro y también el código de esta pestaña.
  function borrar() {
    try { localStorage.removeItem(CLAVE); sessionStorage.removeItem(CLAVE_COD); } catch (e) { /* nada */ }
    if (global.Registro.alCambiar) global.Registro.alCambiar(0);
  }

  global.Registro = { anotar: anotar, csv: csv, borrar: borrar, total: function () { return leer().length; },
                      codigo: codigo, codigoGuardado: codigoGuardado, fijarCodigo: fijarCodigo,
                      falloAlmacenamiento: function () { return fallo; }, alCambiar: null, alFallar: null };
})(this);
