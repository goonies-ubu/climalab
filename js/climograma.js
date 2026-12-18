/* Climalab · dibujo de climogramas en SVG con escala de Gaussen (1 °C = 2 mm).
 * opciones: { titulo, etiqueta, marcarSecos, escalaFija: {tMin, tMax, pMax, pTop} | null, ratio, nBarras, nPuntos,
 *             amplitud, resaltarEje, onClick(mes, valorT, valorP) }
 */
(function (global) {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  var W = 640, H = 400, M = { l: 56, r: 64, t: 40, b: 44 };

  function el(name, attrs, parent, text) {
    var e = document.createElementNS(NS, name);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (text !== undefined) e.textContent = text;
    if (parent) parent.appendChild(e);
    return e;
  }

  // Escala común: el eje de P es siempre el doble que el de T (P = 2T).
  // Por encima de 100 mm (convención de los manuales) la escala de P se reduce en una franja
  // superior marcada, en lugar de recortar las barras o alargar el eje de T hasta 100 °C o más.
  function escala(T, P, fija, ratio) {
    ratio = ratio || 2;
    if (fija) return { tMin: fija.tMin || 0, tMax: fija.tMax, pMax: fija.pMax, pTop: fija.pTop || fija.pMax };
    var tMin = Math.min(0, Math.floor(Math.min.apply(null, T) / 5) * 5);
    var pMaxDato = Math.max.apply(null, P);
    // El eje de T se calcula siempre como si P = 2T, para que una escala incorrecta (Aprende, paso 4)
    // se vea sobre los mismos ejes; en ese caso las barras que no caben se recortan y se rotulan.
    var tMax = Math.max(Math.ceil(Math.max.apply(null, T) / 5) * 5, 30, Math.min(50, Math.ceil(pMaxDato / 2 / 10) * 10));
    tMax = Math.ceil(tMax / 10) * 10;
    var pMax = ratio * tMax;
    var pTop = (ratio === 2 && pMaxDato > pMax) ? Math.ceil(pMaxDato / 50) * 50 : pMax;
    return { tMin: tMin, tMax: tMax, pMax: pMax, pTop: pTop };
  }

  function dibujar(contenedor, T, P, op) {
    op = op || {};
    contenedor.innerHTML = '';
    var ratio = op.ratio || 2;
    var esc = escala(T.filter(isFinite), P.filter(isFinite), op.escalaFija, ratio);
    var pw = W - M.l - M.r, ph = H - M.t - M.b;
    var reducida = esc.pTop > esc.pMax;
    var extra = reducida ? (esc.tMax - esc.tMin) * 0.25 : 0;   // franja superior de escala reducida
    var uTop = esc.tMax + extra;
    var yU = function (u) { return M.t + ph * (1 - (u - esc.tMin) / (uTop - esc.tMin)); };
    var yT = yU;
    // P comparte el cero de T: P = 2T => la misma altura. Por encima de pMax, escala reducida.
    var yP = function (p) {
      if (p <= esc.pMax || !reducida) return yU(Math.min(p, esc.pTop) / ratio);
      return yU(esc.tMax + extra * (Math.min(p, esc.pTop) - esc.pMax) / (esc.pTop - esc.pMax));
    };
    var nB = op.nBarras === undefined ? 12 : op.nBarras, nP = op.nPuntos === undefined ? 12 : op.nPuntos;
    var xm = function (i) { return M.l + pw * (i + 0.5) / 12; };
    var bw = pw / 12 * 0.7;

    var svg = el('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', class: 'climograma',
      'aria-label': (op.etiqueta || op.titulo || 'Climograma') + ': barras de precipitación y línea de temperatura' }, contenedor);
    if (op.titulo) el('text', { x: W / 2, y: 22, 'text-anchor': 'middle', class: 'cg-titulo' }, svg, op.titulo);

    // El resalte va primero, para que no tape las cifras del eje.
    if (op.resaltarEje) el('rect', { x: op.resaltarEje === 'T' ? 0 : W - M.r, y: M.t - 10, width: op.resaltarEje === 'T' ? M.l : M.r, height: ph + 20, class: 'cg-resalte' }, svg);
    var secos = op.marcarSecos ? T.map(function (t, i) { return P[i] <= ratio * t ? i : -1; }).filter(function (i) { return i >= 0; }) : [];
    for (var s0 = 0; s0 < secos.length; s0++) el('rect', { x: M.l + pw * secos[s0] / 12, y: M.t, width: pw / 12, height: ph, class: 'cg-seco' }, svg);

    // Rejilla y ejes
    for (var t = esc.tMin; t <= esc.tMax; t += 5) {
      var y = yT(t);
      el('line', { x1: M.l, x2: W - M.r, y1: y, y2: y, class: t === 0 ? 'cg-cero' : 'cg-rejilla' }, svg);
      el('text', { x: M.l - 8, y: y + 4, 'text-anchor': 'end', class: 'cg-eje cg-eje-t' }, svg, t);
      if (t >= 0) el('text', { x: W - M.r + 8, y: y + 4, class: 'cg-eje cg-eje-p' + (ratio !== 2 ? ' cg-eje-mal' : '') }, svg, ratio * t);
    }
    if (reducida) {
      var paso = (esc.pTop - esc.pMax) <= 100 ? 25 : 50;
      for (var pp = esc.pMax + paso; pp <= esc.pTop; pp += paso) {
        var yy = yP(pp);
        el('line', { x1: M.l, x2: W - M.r, y1: yy, y2: yy, class: 'cg-rejilla' }, svg);
        el('text', { x: W - M.r + 8, y: yy + 4, class: 'cg-eje cg-eje-p' }, svg, pp);
      }
      el('line', { x1: M.l, x2: W - M.r, y1: yP(esc.pMax), y2: yP(esc.pMax), class: 'cg-corte' }, svg);
      el('text', { x: M.l, y: H - 4, class: 'cg-corte-txt' }, svg, '- - -  Por encima de ' + esc.pMax + ' mm la escala de precipitación se reduce');
    }
    el('text', { x: 14, y: M.t + ph / 2, transform: 'rotate(-90 14 ' + (M.t + ph / 2) + ')', 'text-anchor': 'middle', class: 'cg-eje cg-eje-t' }, svg, 'Temperatura (°C)');
    el('text', { x: W - 12, y: M.t + ph / 2, transform: 'rotate(90 ' + (W - 12) + ' ' + (M.t + ph / 2) + ')', 'text-anchor': 'middle', class: 'cg-eje cg-eje-p' }, svg, 'Precipitación (mm)');

    // Barras de precipitación
    for (var i = 0; i < 12; i++) {
      if (isFinite(P[i]) && i < nB) {
        var top = yP(P[i]), base = yP(0);
        var r = el('rect', { x: xm(i) - bw / 2, y: top, width: bw, height: Math.max(0, base - top), class: 'cg-barra' }, svg);
        el('title', {}, r, Clima.MESES[i] + ': ' + P[i].toFixed(1) + ' mm');
        if (P[i] > esc.pTop) el('text', { x: xm(i), y: M.t - 4, 'text-anchor': 'middle', class: 'cg-desborde' }, svg, Math.round(P[i]));
      }
      el('text', { x: xm(i), y: H - M.b + 18, 'text-anchor': 'middle', class: 'cg-mes' }, svg, Clima.MESES[i][0]);
    }
    // Línea de temperatura
    var pts = [];
    for (var j = 0; j < nP; j++) if (isFinite(T[j])) pts.push(xm(j) + ',' + yT(T[j]));
    if (pts.length > 1) el('polyline', { points: pts.join(' '), class: 'cg-linea' }, svg);
    for (var k = 0; k < nP; k++) if (isFinite(T[k])) {
      var c = el('circle', { cx: xm(k), cy: yT(T[k]), r: 4, class: 'cg-punto' }, svg);
      el('title', {}, c, Clima.MESES[k] + ': ' + T[k].toFixed(1) + ' °C');
    }

    if (op.amplitud) {
      var iF = T.indexOf(Math.min.apply(null, T)), iC = T.indexOf(Math.max.apply(null, T));
      var xa = W - M.r - 14;
      el('line', { x1: xm(iF), x2: xa, y1: yT(T[iF]), y2: yT(T[iF]), class: 'cg-guia' }, svg);
      el('line', { x1: xm(iC), x2: xa, y1: yT(T[iC]), y2: yT(T[iC]), class: 'cg-guia' }, svg);
      el('line', { x1: xa, x2: xa, y1: yT(T[iF]), y2: yT(T[iC]), class: 'cg-flecha' }, svg);
      el('text', { x: xa - 6, y: (yT(T[iF]) + yT(T[iC])) / 2, 'text-anchor': 'end', class: 'cg-amp' }, svg,
         'Amplitud ' + (Math.round((T[iC] - T[iF]) * 10) / 10).toLocaleString('es-ES') + ' °C');
    }
    if (op.onClick) {
      var capa = el('rect', { x: M.l, y: M.t, width: pw, height: ph, class: 'cg-capa' }, svg);
      capa.addEventListener('click', function (ev) {
        var pt = svg.createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY;
        var p = pt.matrixTransform(svg.getScreenCTM().inverse());
        var mes = Math.min(11, Math.max(0, Math.floor((p.x - M.l) / (pw / 12))));
        var t = esc.tMin + (1 - (p.y - M.t) / ph) * (uTop - esc.tMin);
        op.onClick(mes, Math.round(t * 2) / 2, Math.max(0, Math.round(t * 2)));
      });
    }
    return svg;
  }

  // Estilos para exportar el SVG fuera de la página (mismos colores que css/estilo.css).
  var ESTILOS = '.cg-titulo{font:600 15px sans-serif;fill:#1f2933}.cg-rejilla{stroke:#e6e9ee}.cg-cero{stroke:#9aa5b1}' +
    '.cg-eje{font:12px sans-serif}.cg-eje-t{fill:#b93d0b}.cg-eje-p{fill:#2f6fb5}.cg-mes{font:12px sans-serif;fill:#5f6b7a}' +
    '.cg-barra{fill:#2f6fb5;opacity:.85}.cg-linea{fill:none;stroke:#d9480f;stroke-width:3}.cg-punto{fill:#fff;stroke:#d9480f;stroke-width:2.5}' +
    '.cg-seco{fill:#fbd38d;opacity:.55}.cg-desborde{font:11px sans-serif;fill:#2f6fb5}.cg-corte{stroke:#5f6b7a;stroke-dasharray:6 4}' +
    '.cg-corte-txt{font:11px sans-serif;fill:#5f6b7a}';
  global.Climograma = { dibujar: dibujar, escala: escala, ESTILOS: ESTILOS };
})(this);
