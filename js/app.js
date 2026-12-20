/* Climalab · lógica de los modos. Sin servidor: todo ocurre en el navegador. */
(function () {
  'use strict';
  var EST = [], POR_ID = {}, VEG = { tipos: {} };
  // Edición para el estudio (?estudio en la URL): oculta las estaciones reservadas para las pruebas.
  var ESTUDIO = /[?&]estudio\b/.test(location.search), RESERVADAS = [];
  function disponibles() { return EST.filter(function (e) { return RESERVADAS.indexOf(e.id) < 0; }); }
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var f1 = function (x) { return (Math.round(x * 10) / 10).toLocaleString('es-ES'); };
  var f0 = function (x) { return Math.round(x).toLocaleString('es-ES'); };
  var NOMBRE_EST = { invierno: 'invierno', primavera: 'primavera', verano: 'verano', otono: 'otoño' };

  function esc(s) { var d = document.createElement('div'); d.textContent = s; return d.innerHTML; }
  function azar(lista, excluir) {
    var l = lista.filter(function (e) { return !excluir || excluir.indexOf(e.id) < 0; });
    if (!l.length) l = lista;
    return l[Math.floor(Math.random() * l.length)];
  }
  function nombreTipo(ind) { return ind.tipo + (ind.variedad ? ' (' + ind.variedad + ')' : ''); }
  function listaMeses(idx) { return idx.length ? idx.map(function (i) { return Clima.MESES[i]; }).join(', ') : 'ninguno'; }

  // ---------- Paisaje vegetal ----------
  var LICENCIAS = {
    'CC BY 2.0': 'https://creativecommons.org/licenses/by/2.0/deed.es', 'CC BY 3.0': 'https://creativecommons.org/licenses/by/3.0/deed.es',
    'CC BY 4.0': 'https://creativecommons.org/licenses/by/4.0/deed.es', 'CC BY-SA 2.0': 'https://creativecommons.org/licenses/by-sa/2.0/deed.es',
    'CC BY-SA 2.1 es': 'https://creativecommons.org/licenses/by-sa/2.1/es/deed.es', 'CC BY-SA 2.5': 'https://creativecommons.org/licenses/by-sa/2.5/deed.es', 'CC BY-SA 3.0': 'https://creativecommons.org/licenses/by-sa/3.0/deed.es',
    'CC BY-SA 4.0': 'https://creativecommons.org/licenses/by-sa/4.0/deed.es', 'CC0': 'https://creativecommons.org/publicdomain/zero/1.0/deed.es'
  };
  function htmlCredito(s) {
    var lic = LICENCIAS[s.licencia] ? '<a href="' + LICENCIAS[s.licencia] + '" target="_blank" rel="noopener">' + esc(s.licencia) + '</a>' : esc(s.licencia || '');
    return esc(s.autor || '') + (s.web ? ' (' + esc(s.web) + ')' : '') + ' · ' + lic +
      (s.fuente ? ' · <a href="' + esc(s.fuente) + '" target="_blank" rel="noopener">archivo original</a>' : '');
  }
  function htmlVegetacion(tipo) {
    var v = VEG.tipos[tipo]; if (!v) return '';
    return '<div class="veg"><h4>Paisaje vegetal: ' + esc(v.region) + '</h4><div class="veg-tarjetas">' + v.especies.map(function (s) {
      var img = s.foto ? '<img src="' + esc(s.foto) + '" alt="' + esc(s.nombre) + '" loading="lazy">' +
        '<span class="veg-cred">' + htmlCredito(s) + '</span>'
        : '<div class="veg-sinfoto">foto pendiente</div>';
      return '<figure class="veg-tarjeta">' + img + '<figcaption><strong>' + esc(s.nombre) + '</strong>' +
        (s.cientifico ? ' <em>(' + esc(s.cientifico) + ')</em>' : '') + '<br>' + esc(s.texto) + '</figcaption></figure>';
    }).join('') + '</div></div>';
  }

  function creditos() {
    var vistas = {}, filas = [];
    Object.keys(VEG.tipos || {}).forEach(function (t) { VEG.tipos[t].especies.forEach(function (s) {
      if (s.foto && !vistas[s.foto]) { vistas[s.foto] = 1; filas.push('<li><strong>' + esc(s.nombre) + '</strong>: ' + htmlCredito(s) + '</li>'); } }); });
    $('#creditos-fotos').innerHTML = filas.join('') || '<li>Sin fotos.</li>';
  }

  // ---------- Pestañas ----------
  var mapaIniciado = false;
  function mostrar(modo) {
    if (modo !== 'aprende' && window.Aprende) Aprende.parar();
    $$('.pestanas button').forEach(function (b) {
      var on = b.dataset.modo === modo;
      b.classList.toggle('activa', on); b.setAttribute('aria-selected', on ? 'true' : 'false'); b.tabIndex = on ? 0 : -1;
    });
    $$('.modo').forEach(function (s) { s.classList.toggle('activo', s.id === 'modo-' + modo); });
    if (modo === 'donde') { iniciarMapa(); setTimeout(function () { mapa.invalidateSize(); }, 50); }
    if (location.hash !== '#' + modo) history.replaceState(null, '', location.pathname + location.search + '#' + modo);
  }

  // ---------- Inicio ----------
  function inicio() {
    $('#n-estaciones').textContent = disponibles().length;
    var v = EST.filter(function (e) { return e.id === '2422'; })[0] || EST[0];
    Climograma.dibujar($('#cg-inicio'), v.T, v.P, { titulo: v.nombre + ' (' + v.alt + ' m)', marcarSecos: true });
  }

  function opcionesTipos() {
    $$('.sel-tipos').forEach(function (s) {
      s.innerHTML = '<option value="">— elige —</option>' + Clima.TIPOS.map(function (t) { return '<option>' + esc(t) + '</option>'; }).join('');
    });
  }
  function opcionesEstaciones(sel) {
    var orden = disponibles().sort(function (a, b) { return a.nombre.localeCompare(b.nombre, 'es'); });
    sel.innerHTML = orden.map(function (e) { return '<option value="' + e.id + '">' + esc(e.nombre) + ' (' + esc(e.provincia) + ')</option>'; }).join('');
  }

  // ---------- 1 · Construye ----------
  var cons = { est: null, T: [], P: [], tMax: 0 };
  function consNueva() {
    // Solo estaciones completas y sin meses de más de 100 mm, para que la escala P = 2T quepa entera.
    cons.est = azar(disponibles().filter(function (e) { return !e.nota && Math.max.apply(null, e.P) <= 100; }), cons.est ? [cons.est.id] : null);
    cons.T = new Array(12).fill(NaN); cons.P = new Array(12).fill(NaN);
    var e = Climograma.escala(cons.est.T, cons.est.P);
    // En Construye el eje debe abarcar todas las barras (sin recorte) para poder dibujarlas.
    cons.tMin = e.tMin;
    cons.tMax = e.tMax;   // como P máx ≤ 100 mm, el eje cabe sin escala reducida (máx. 50 °C)
    $('#cons-nombre').textContent = cons.est.nombre + ' (' + cons.est.alt + ' m)';
    $('#cons-tmax').textContent = cons.tMax;
    $('#cons-pmax').value = ''; ['#cons-fb1', '#cons-fb2', '#cons-fb3'].forEach(function (s) { $(s).innerHTML = ''; });
    $('#cons-paso2').classList.add('oculto'); $('#cons-paso3').classList.add('oculto'); $('#cg-cons-ref').classList.add('oculto');
    var t = '<tr><th></th>' + Clima.MESES.map(function (m) { return '<th>' + m + '</th>'; }).join('') + '</tr>';
    t += '<tr><th>T (°C)</th>' + cons.est.T.map(function (x) { return '<td>' + f1(x) + '</td>'; }).join('') + '</tr>';
    t += '<tr><th>P (mm)</th>' + cons.est.P.map(function (x) { return '<td>' + f1(x) + '</td>'; }).join('') + '</tr>';
    $('#cons-tabla').innerHTML = t;
    $('#cons-meses').innerHTML = Clima.MESES.map(function (m, i) { return '<button type="button" aria-pressed="false" data-mes="' + i + '">' + m + '</button>'; }).join('');
    $$('#cons-meses button').forEach(function (b) { b.addEventListener('click', function () {
      var on = b.classList.toggle('marcado'); b.setAttribute('aria-pressed', on ? 'true' : 'false'); }); });
    // Alternativa con teclado: casillas numéricas por mes.
    $('#cons-teclado').innerHTML = '<tr><th></th>' + Clima.MESES.map(function (m) { return '<th>' + m + '</th>'; }).join('') + '</tr>' +
      ['T', 'P'].map(function (v) {
        return '<tr><th>' + (v === 'T' ? 'T (°C)' : 'P (mm)') + '</th>' + Clima.MESES.map(function (m, i) {
          return '<td><input type="number" step="' + (v === 'T' ? '0.5' : '1') + '" data-var="' + v + '" data-mes="' + i + '" aria-label="' +
            (v === 'T' ? 'Temperatura de ' : 'Precipitación de ') + m + '"></td>'; }).join('') + '</tr>'; }).join('');
    $$('#cons-teclado input').forEach(function (inp) { inp.addEventListener('change', function () {
      var v = parseFloat(inp.value.replace(',', '.')), i = +inp.dataset.mes;
      if (inp.dataset.var === 'T') cons.T[i] = isFinite(v) ? v : NaN; else cons.P[i] = isFinite(v) ? Math.max(0, v) : NaN;
      consDibujar(); }); });
  }
  function consDibujar() {
    Climograma.dibujar($('#cg-cons'), cons.T, cons.P, {
      titulo: cons.est.nombre, escalaFija: { tMin: cons.tMin, tMax: cons.tMax, pMax: 2 * cons.tMax },
      onClick: function (mes, t, p) {
        var capa = $('input[name=cons-capa]:checked').value;
        if (capa === 'T') cons.T[mes] = t; else cons.P[mes] = p;
        var inp = $('#cons-teclado input[data-var="' + capa + '"][data-mes="' + mes + '"]'); if (inp) inp.value = capa === 'T' ? t : p;
        consDibujar();
      }
    });
  }
  function consEscala() {
    var v = parseFloat($('#cons-pmax').value);
    Registro.anotar('construye', cons.est.id, 'escala', v, 2 * cons.tMax, v === 2 * cons.tMax);
    if (v === 2 * cons.tMax) {
      $('#cons-fb1').innerHTML = '<span class="ok">Correcto.</span> En un climograma de Gaussen cada grado de temperatura equivale a 2 mm de precipitación (P = 2T). Así, cuando la barra queda por debajo de la línea, el mes es seco.';
      $('#cons-paso2').classList.remove('oculto'); consDibujar();
    } else {
      $('#cons-fb1').innerHTML = '<span class="mal">Revisa la escala.</span> Pista: en el climograma de Gaussen, 1 °C equivale a 2 mm. Si la escala no guarda esa proporción no podremos ver los meses secos.';
    }
  }
  function consComprobar() {
    var faltan = [], malT = [], malP = [];
    for (var i = 0; i < 12; i++) {
      if (!isFinite(cons.T[i]) || !isFinite(cons.P[i])) { faltan.push(Clima.MESES[i]); continue; }
      if (Math.abs(cons.T[i] - cons.est.T[i]) > 1) malT.push(Clima.MESES[i]);
      if (Math.abs(cons.P[i] - cons.est.P[i]) > Math.max(5, 0.1 * cons.est.P[i])) malP.push(Clima.MESES[i]);
    }
    Registro.anotar('construye', cons.est.id, 'dibujo', '', '', !faltan.length && !malT.length && !malP.length, { faltan: faltan, malT: malT, malP: malP });
    var h = '';
    if (faltan.length) h += '<p class="mal">Faltan valores en: ' + faltan.join(', ') + '.</p>';
    if (malT.length) h += '<p class="mal">Revisa la temperatura de: ' + malT.join(', ') + ' (tolerancia ±1 °C).</p>';
    if (malP.length) h += '<p class="mal">Revisa la precipitación de: ' + malP.join(', ') + ' (tolerancia ±10 %, o ±5 mm en los meses con poca lluvia).</p>';
    if (!h) {
      h = '<p class="ok">¡Climograma bien construido!</p><p class="pequeno">Abajo tienes el climograma con los datos exactos: a partir de aquí se trabaja con él, porque tu dibujo puede diferir unas décimas.</p>';
      $('#cons-paso3').classList.remove('oculto');
      consReferencia(false);
    }
    $('#cons-fb2').innerHTML = h;
  }
  // Tras validar el dibujo se muestra el climograma de referencia (datos exactos), para que el
  // sombreado de los meses secos y la corrección usen los mismos valores.
  function consReferencia(secos) {
    Climograma.dibujar($('#cg-cons-ref'), cons.est.T, cons.est.P, { titulo: cons.est.nombre + ' · datos exactos', marcarSecos: secos,
      escalaFija: { tMin: cons.tMin, tMax: cons.tMax, pMax: 2 * cons.tMax } });
    $('#cg-cons-ref').classList.remove('oculto');
  }
  function consSecos() {
    var real = Clima.mesesSecos(cons.est.T, cons.est.P);
    var marcados = $$('#cons-meses button.marcado').map(function (b) { return +b.dataset.mes; });
    var sobran = marcados.filter(function (m) { return real.indexOf(m) < 0; });
    var faltan = real.filter(function (m) { return marcados.indexOf(m) < 0; });
    Registro.anotar('construye', cons.est.id, 'meses_secos', marcados.join('|'), real.join('|'), !sobran.length && !faltan.length);
    var h;
    if (!sobran.length && !faltan.length) h = '<p class="ok">Correcto: ' + real.length + ' meses secos (' + listaMeses(real) + ').</p>';
    else {
      h = '<p class="mal">No del todo.</p><ul>';
      if (faltan.length) h += '<li>También son secos: ' + listaMeses(faltan) + '.</li>';
      if (sobran.length) h += '<li>No son secos: ' + listaMeses(sobran) + ' (la precipitación supera el doble de la temperatura).</li>';
      h += '</ul>';
    }
    if (real.length) {
      var m0 = real[0];
      h += '<p class="explica">Un mes es seco cuando P ≤ 2T. Por ejemplo, en ' + Clima.MESES[m0] + ': ' + f1(cons.est.P[m0]) +
        ' mm frente a 2 × ' + f1(cons.est.T[m0]) + ' °C = ' + f1(2 * cons.est.T[m0]) + ' mm.</p>';
    } else {
      h += '<p class="explica">Un mes es seco cuando P ≤ 2T. En esta estación ningún mes lo cumple: no hay estación seca.</p>';
    }
    consReferencia(true);
    $('#cons-fb3').innerHTML = h;
  }

  // ---------- 2 · Lee ----------
  function leeMostrar() {
    var e = POR_ID[$('#lee-sel').value];
    Climograma.dibujar($('#cg-lee'), e.T, e.P, { titulo: e.nombre + ' (' + e.alt + ' m)' + (e.nota ? ' · serie parcial' : '') });
    $('#lee-form').reset(); $('#lee-fb').innerHTML = '';
  }
  function leeComprobar(ev) {
    ev.preventDefault();
    var e = POR_ID[$('#lee-sel').value], ind = Clima.indices(e), F = $('#lee-form').elements, items = [];
    function num(n) { var v = parseFloat(F[n].value); return isFinite(v) ? v : null; }
    var nItem = 0, claves = ['tc', 'tf', 'amp', 'pa', 'secos', 'maxest', 'tipo'];
    var correctas = [ind.Tc, ind.Tf, ind.amp, ind.Pa, ind.secos.length, ind.maxEstacional, ind.tipo];
    function item(ok, txt, explica) { var k = claves[nItem]; Registro.anotar('lee', e.id, k, F[k].value, typeof correctas[nItem] === 'number' ? Math.round(correctas[nItem] * 10) / 10 : correctas[nItem], ok); nItem++; items.push('<li class="' + (ok ? 'ok' : 'mal') + '">' + (ok ? '✓ ' : '✗ ') + txt + (explica ? ' <span class="pequeno">' + explica + '</span>' : '') + '</li>'); }
    var tc = num('tc'), tf = num('tf'), amp = num('amp'), pa = num('pa'), secos = num('secos');
    item(tc !== null && Math.abs(tc - ind.Tc) <= 1, 'Mes más cálido: ' + Clima.MESES[ind.mesCalido] + ', ' + f1(ind.Tc) + ' °C.', 'Verano ' + ind.verano + '.');
    item(tf !== null && Math.abs(tf - ind.Tf) <= 1, 'Mes más frío: ' + Clima.MESES[ind.mesFrio] + ', ' + f1(ind.Tf) + ' °C.', 'Invierno ' + ind.invierno + '; es una pista orientativa, no una regla.');
    item(amp !== null && Math.abs(amp - ind.amp) <= 1, 'Amplitud térmica: ' + f1(ind.amp) + ' °C.', 'Amplitud ' + ind.banda.txt + '.');
    item(pa !== null && Math.abs(pa - ind.Pa) <= Math.max(50, 0.15 * ind.Pa), 'Precipitación anual: ' + f0(ind.Pa) + ' mm.', ind.humedad + '.');
    // Meses límite: P a menos de 3 mm de 2T. En el gráfico no se distinguen, así que se acepta ±1 por cada uno.
    var limite = e.T.map(function (t, i) { return Math.abs(e.P[i] - 2 * t) < 3 ? i : -1; }).filter(function (i) { return i >= 0; });
    // Los meses límite que cuentan como secos pueden leerse como húmedos (bajan la cuenta), y al revés.
    var limSecos = limite.filter(function (i) { return e.P[i] <= 2 * e.T[i]; }).length, limHum = limite.length - limSecos;
    item(secos !== null && secos >= ind.secos.length - limSecos && secos <= ind.secos.length + limHum, 'Meses secos (P ≤ 2T): ' + ind.secos.length + ' (' + listaMeses(ind.secos) + ').',
      limite.length ? 'Ojo: en ' + listaMeses(limite) + ' la barra y la línea casi coinciden (menos de 3 mm de diferencia), así que se acepta un mes más o menos.' : '');
    item(F.maxest.value === ind.maxEstacional, 'Estación más lluviosa: ' + NOMBRE_EST[ind.maxEstacional] + '.');
    item(F.tipo.value === ind.tipo, 'Tipo de clima: ' + nombreTipo(ind) + '.');
    var h = '<ul>' + items.join('') + '</ul>';
    h += '<div class="explica"><strong>Además:</strong> en la clasificación de Köppen esta estación es <strong>' + ind.koppen + '</strong> (' +
      (Clima.KOPPEN_NOMBRE[ind.koppen] || '') + ').' + (ind.koppen[0] === 'B' && ind.tipo !== 'Seco o árido'
        ? ' Fíjate: Köppen la considera ' + (ind.koppen[1] === 'W' ? 'árida (desierto)' : 'semiárida (estepa)') + ', aunque en la clasificación escolar es ' +
          ind.tipo.toLowerCase() + '. Las clasificaciones usan criterios distintos' + (ind.koppen[1] === 'S' ? ', y en las últimas décadas los climas semiáridos se han extendido en España (AEMET, 2022)' : '') + '.'
        : '') + '</div>';
    h += htmlVegetacion(ind.tipo);
    $('#lee-fb').innerHTML = h;
  }


  // ---------- 3 · Compara ----------
  var PARES = [
    { a: '3195', b: '2462', p: 'Madrid y el Puerto de Navacerrada están a unos 50 km. ¿Por qué Navacerrada es mucho más fría y lluviosa?', f: 'altitud' },
    { a: '5783', b: '6155A', p: 'Sevilla y Málaga están casi a la misma latitud. ¿Por qué Sevilla tiene veranos más calurosos e inviernos más fríos?', f: 'continentalidad' },
    { a: '0076', b: '9434', p: 'Barcelona y Zaragoza no están lejos del Mediterráneo. ¿Por qué Zaragoza tiene mucha más amplitud térmica?', f: 'continentalidad' },
    { a: '1082', b: '2331', p: 'Bilbao y Burgos están separadas por la Cordillera Cantábrica. ¿Qué efecto tiene la montaña sobre la lluvia?', f: 'relieve' },
    { a: '1387', b: '1690A', p: 'A Coruña y Ourense son gallegas. ¿Por qué Ourense tiene veranos más calurosos y algún mes seco más?', f: 'continentalidad' },
    { a: '6155A', b: '6325O', p: 'Málaga y Almería son costeras y andaluzas. ¿Por qué Almería recibe tan poca lluvia?', f: 'relieve' },
    { a: '2422', b: '3195', p: 'Valladolid y Madrid son ciudades del interior. ¿Qué explica las diferencias de temperatura entre ellas?', f: 'latitud' },
    { a: 'C449C', b: 'C447A', p: 'Santa Cruz de Tenerife y el aeropuerto de Tenerife Norte están en la misma isla. ¿Por qué Tenerife Norte es más fresco y más lluvioso?', f: 'altitud' }
  ];
  var EXPLICA = {
    altitud: 'La temperatura baja unos 0,6 °C por cada 100 m de altitud, y las montañas reciben más precipitación porque obligan al aire a ascender, enfriarse y condensar.',
    continentalidad: 'El mar suaviza las temperaturas: se calienta y se enfría despacio. Lejos de la costa, o cuando el relieve impide que entre su influencia, los veranos son más calurosos y los inviernos más fríos (más continentalidad, más amplitud térmica).',
    relieve: 'Las montañas frenan las borrascas: llueve más a barlovento, la ladera que mira al viento, y mucho menos a sotavento, el lado protegido. Al descender, además, el aire se calienta y se seca (efecto Foehn).',
    latitud: 'Hacia el sur llega más radiación solar y la temperatura media sube; a la vez, la altitud la hace bajar. Hay que mirar los dos factores juntos.'
  };
  function compMostrar() {
    var A = POR_ID[$('#comp-a').value], B = POR_ID[$('#comp-b').value];
    var fija = Climograma.escala(A.T.concat(B.T), A.P.concat(B.P));
    Climograma.dibujar($('#cg-comp-a'), A.T, A.P, { titulo: A.nombre + ' (' + A.alt + ' m)', marcarSecos: true, escalaFija: fija });
    Climograma.dibujar($('#cg-comp-b'), B.T, B.P, { titulo: B.nombre + ' (' + B.alt + ' m)', marcarSecos: true, escalaFija: fija });
    var par = PARES.filter(function (x) { return x.a === A.id && x.b === B.id; })[0];
    $('#comp-pregunta').textContent = A.id === B.id ? 'Has elegido la misma estación en A y en B: elige dos estaciones distintas.' :
      (par ? par.p : 'Compara los dos climogramas: temperaturas, amplitud, precipitación y meses secos. ¿Qué factor explica las diferencias?');
    $('#comp-fb').classList.add('oculto'); $('#comp-tabla').innerHTML = '';
  }
  function compExplicar() {
    var A = POR_ID[$('#comp-a').value], B = POR_ID[$('#comp-b').value], a = Clima.indices(A), b = Clima.indices(B);
    if (A.id === B.id) return;
    var filas = [['Altitud (m)', A.alt, B.alt, 0], ['Temperatura media (°C)', a.Tm, b.Tm, 1], ['Mes más frío (°C)', a.Tf, b.Tf, 1],
      ['Mes más cálido (°C)', a.Tc, b.Tc, 1], ['Amplitud térmica (°C)', a.amp, b.amp, 1], ['Precipitación anual (mm)', a.Pa, b.Pa, 0],
      ['Meses secos', a.secos.length, b.secos.length, 0]];
    var h = '<table class="tabla-datos"><tr><th></th><th>' + esc(A.nombre) + '</th><th>' + esc(B.nombre) + '</th><th>Diferencia (B − A)</th></tr>' +
      filas.map(function (r) { var fm = r[3] ? f1 : f0; return '<tr><th>' + r[0] + '</th><td>' + fm(r[1]) + '</td><td>' + fm(r[2]) + '</td><td>' + fm(r[2] - r[1]) + '</td></tr>'; }).join('') +
      '<tr><th>Tipo de clima</th><td>' + esc(nombreTipo(a)) + '</td><td>' + esc(nombreTipo(b)) + '</td><td></td></tr>' +
      '<tr><th>Köppen</th><td>' + a.koppen + '</td><td>' + b.koppen + '</td><td></td></tr></table>';
    $('#comp-tabla').innerHTML = h;
    Registro.anotar('compara', A.id + '|' + B.id, 'ver_explicacion', '', '', null);
    var par = PARES.filter(function (x) { return x.a === A.id && x.b === B.id; })[0];
    var t = '';
    if (par) t += '<p>' + EXPLICA[par.f] + '</p>';
    var dAlt = B.alt - A.alt;
    if (Math.abs(dAlt) >= 300) {
      t += '<p>Comprobación con el gradiente térmico: la diferencia de altitud es de ' + f0(Math.abs(dAlt)) + ' m, así que esperaríamos unos ' +
        f1(Math.abs(dAlt) * 0.006) + ' °C de diferencia por la altitud. La diferencia real de temperatura media es ' + f1(Math.abs(b.Tm - a.Tm)) +
        ' °C; el resto lo explican otros factores, como la latitud o la distancia al mar.</p>';
    }
    if (Math.abs(b.amp - a.amp) >= 3) t += '<p>La amplitud térmica cambia ' + f1(Math.abs(b.amp - a.amp)) + ' °C: ' + (b.amp > a.amp ? esc(B.nombre) : esc(A.nombre)) + ' es más continental.</p>';
    if (Math.max(a.Pa, b.Pa) / Math.min(a.Pa, b.Pa) >= 1.5) t += '<p>' + (b.Pa > a.Pa ? esc(B.nombre) : esc(A.nombre)) + ' recibe ' + f1(Math.max(a.Pa, b.Pa) / Math.min(a.Pa, b.Pa)) + ' veces más precipitación.</p>';
    $('#comp-fb').innerHTML = '<div class="explica">' + (t || '<p>Las diferencias son pequeñas: los dos lugares comparten los factores principales.</p>') + '</div>';
    $('#comp-fb').classList.remove('oculto');
  }

  // ---------- 4 · ¿Dónde estoy? ----------
  var PENINSULA = [[35.8, -9.6], [43.9, 4.4]], CANARIAS = [[27.6, -18.2], [29.5, -13.3]];
  var mapa, marcaAlumno, marcaReal, donde = { est: null, vistos: [], puntos: 0, clic: null, resuelto: false };
  function iniciarMapa() {
    if (mapaIniciado) return; mapaIniciado = true;
    mapa = L.map('mapa-donde', { scrollWheelZoom: false }).fitBounds(PENINSULA);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 9,
      attribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">colaboradores de OpenStreetMap</a>' }).addTo(mapa);
    mapa.on('click', function (ev) {
      if (donde.resuelto) return;
      donde.clic = ev.latlng;
      if (marcaAlumno) marcaAlumno.setLatLng(ev.latlng); else marcaAlumno = L.marker(ev.latlng).addTo(mapa);
      $('#donde-clic').textContent = 'Marca colocada. Puedes moverla haciendo clic en otro punto.';
    });
    dondeNueva();
  }
  function dondeNueva() {
    donde.est = azar(disponibles().filter(function (e) { return !e.nota; }), donde.vistos);
    donde.vistos.push(donde.est.id); donde.clic = null; donde.resuelto = false;
    if (marcaAlumno) { mapa.removeLayer(marcaAlumno); marcaAlumno = null; }
    if (marcaReal) { mapa.removeLayer(marcaReal); marcaReal = null; }
    $('#donde-tipo').value = ''; $$('.pistas input').forEach(function (c) { c.checked = false; });
    $('#donde-fb').innerHTML = ''; $('#donde-clic').textContent = 'Haz clic en el mapa para colocar tu marca.';
    Climograma.dibujar($('#cg-donde'), donde.est.T, donde.est.P, { titulo: 'Climograma misterioso' });
    if (mapa) mapa.fitBounds(PENINSULA);
  }
  function dondeComprobar() {
    if (!donde.clic) { $('#donde-fb').innerHTML = '<p class="mal">Primero haz clic en el mapa.</p>'; return; }
    if (donde.resuelto) return;
    if (!$('#donde-tipo').value) { $('#donde-fb').innerHTML = '<p class="mal">Elige también el tipo de clima.</p>'; return; }
    var e = donde.est, ind = Clima.indices(e);
    var km = Clima.distanciaKm(donde.clic.lat, donde.clic.lng, e.lat, e.lon);
    var tipoOk = $('#donde-tipo').value === ind.tipo;
    var pistas = $$('.pistas input:checked').map(function (c) { return c.value; });
    // Las pistas marcadas se registran pero no puntúan: marcarlas no demuestra que se hayan usado bien.
    var pts = (tipoOk ? 50 : 0) + Math.max(0, Math.round(50 * (1 - km / 400)));
    Registro.anotar('donde', e.id, 'reto', $('#donde-tipo').value, ind.tipo, tipoOk, { km: Math.round(km), pistas: pistas, puntos: pts });
    donde.puntos += pts; donde.resuelto = true; $('#donde-puntos').textContent = donde.puntos;
    marcaReal = L.circleMarker([e.lat, e.lon], { radius: 9, color: '#1e7b45', weight: 3 }).addTo(mapa).bindPopup(esc(e.nombre)).openPopup();
    if (e.zona === 'canarias') mapa.fitBounds(CANARIAS); else mapa.fitBounds(PENINSULA);
    var h = '<p><strong>' + esc(e.nombre) + '</strong> (' + esc(e.provincia) + ', ' + e.alt + ' m). Tu marca estaba a <strong>' + f0(km) + ' km</strong>. +' + pts + ' puntos.</p>';
    h += '<p class="' + (tipoOk ? 'ok' : 'mal') + '">' + (tipoOk ? '✓' : '✗') + ' Tipo de clima: ' + nombreTipo(ind) + '.</p>';
    h += '<div class="explica"><strong>Las pistas que había:</strong><ul>' +
      '<li>Amplitud térmica ' + f1(ind.amp) + ' °C: ' + ind.banda.txt + '.</li>' +
      '<li>Precipitación anual ' + f0(ind.Pa) + ' mm: ' + ind.humedad + '.</li>' +
      '<li>' + ind.secos.length + ' meses secos (' + listaMeses(ind.secos) + ').</li>' +
      '<li>Invierno ' + ind.invierno + '; verano ' + ind.verano + '.</li>' +
      '<li>Máximo de lluvias en ' + NOMBRE_EST[ind.maxEstacional] + '.</li>' +
      (e.alt >= 1200 ? '<li>La altitud (' + e.alt + ' m) baja la temperatura unos 0,6 °C cada 100 m.</li>' : '') +
      '</ul>Köppen: ' + ind.koppen + ' (' + (Clima.KOPPEN_NOMBRE[ind.koppen] || '') + ').</div>';
    $('#donde-fb').innerHTML = h;
  }

  // ---------- 5 · Mi localidad ----------
  function locMostrar() {
    var e = POR_ID[$('#loc-sel').value], ind = Clima.indices(e);
    Climograma.dibujar($('#cg-loc'), e.T, e.P, { titulo: e.nombre + ' (' + e.alt + ' m)', marcarSecos: true });
    $('#loc-ficha').innerHTML = '<dl>' +
      '<dt>Temperatura media anual</dt><dd>' + f1(ind.Tm) + ' °C</dd>' +
      '<dt>Mes más frío / más cálido</dt><dd>' + Clima.MESES[ind.mesFrio] + ' ' + f1(ind.Tf) + ' °C / ' + Clima.MESES[ind.mesCalido] + ' ' + f1(ind.Tc) + ' °C</dd>' +
      '<dt>Amplitud térmica</dt><dd>' + f1(ind.amp) + ' °C, ' + ind.banda.txt + '</dd>' +
      '<dt>Precipitación anual</dt><dd>' + f0(ind.Pa) + ' mm · ' + ind.humedad + '</dd>' +
      '<dt>Meses secos</dt><dd>' + ind.secos.length + ' (' + listaMeses(ind.secos) + ')</dd>' +
      '<dt>Tipo de clima</dt><dd>' + esc(nombreTipo(ind)) + '</dd>' +
      '<dt>Köppen</dt><dd>' + ind.koppen + ' (' + (Clima.KOPPEN_NOMBRE[ind.koppen] || '') + ')</dd>' +
      '</dl>' + (e.nota ? '<p class="nota-serie">Serie parcial: ' + esc(e.nota) + '.</p>' : '') +
      '<p class="fuente">Fuente: AEMET OpenData, medias 1991-2020 (cálculo propio de Climalab).</p>' + htmlVegetacion(ind.tipo);
  }
  function locGeo() {
    if (!navigator.geolocation) return alert('Tu navegador no permite obtener la ubicación.');
    navigator.geolocation.getCurrentPosition(function (p) {
      var mejor = disponibles().reduce(function (a, e) {
        var d = Clima.distanciaKm(p.coords.latitude, p.coords.longitude, e.lat, e.lon);
        return d < a.d ? { e: e, d: d } : a;
      }, { e: null, d: Infinity });
      $('#loc-sel').value = mejor.e.id; locMostrar();
    }, function () { alert('No se ha podido obtener la ubicación. Elige la estación en la lista.'); });
  }
  function descargar(nombre, contenido, tipo) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([contenido], { type: tipo }));
    a.download = nombre; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  }
  function locDescargar() {
    var e = POR_ID[$('#loc-sel').value], ind = Clima.indices(e), F = $('#loc-form').elements;
    var txt = '# ' + (F.titulo.value || 'Situación de aprendizaje: el clima de mi localidad') + '\n\n' +
      'Ciclo: ' + F.ciclo.value + '\nEstación climática: ' + e.nombre + ' (' + e.provincia + ', ' + e.alt + ' m)\n\n' +
      '## Datos (AEMET, medias 1991-2020)\n\nMes | T (°C) | P (mm)\n--- | --- | ---\n' +
      Clima.MESES.map(function (m, i) { return m + ' | ' + f1(e.T[i]) + ' | ' + f0(e.P[i]); }).join('\n') +
      '\n\nTemperatura media ' + f1(ind.Tm) + ' °C · amplitud ' + f1(ind.amp) + ' °C · precipitación ' + f0(ind.Pa) + ' mm · ' +
      ind.secos.length + ' meses secos · tipo: ' + nombreTipo(ind) + ' · Köppen ' + ind.koppen + '\n\n' +
      '## El clima de mi localidad explicado con mis palabras\n' + F.explicacion.value +
      '\n\n## Reto inicial\n' + F.reto.value + '\n\n## Objetivo (qué sabrá hacer el alumnado)\n' + F.objetivo.value +
      '\n\n## Saberes básicos\n' + F.saberes.value + '\n\n## Actividades\n' + F.actividades.value +
      '\n\n## Materiales y recursos\n' + F.materiales.value + '\n\n## Evaluación\n' + F.evaluacion.value +
      '\n\n## Atención a la diversidad\n' + F.diversidad.value + '\n';
    // No se anota la estación: junto con el grupo podría identificar al alumno.
    Registro.anotar('localidad', '', 'ficha_descargada', F.ciclo.value, '', null);
    descargar('situacion-aprendizaje-' + e.id + '.md', txt, 'text/markdown');
  }
  function locSvg() {
    var svg = $('#cg-loc svg');
    var clon = svg.cloneNode(true);
    var estilos = Climograma.ESTILOS;
    var st = document.createElementNS('http://www.w3.org/2000/svg', 'style'); st.textContent = estilos;
    clon.insertBefore(st, clon.firstChild); clon.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    descargar('climograma-' + $('#loc-sel').value + '.svg', new XMLSerializer().serializeToString(clon), 'image/svg+xml');
  }

  // ---------- Arranque ----------
  fetch('datos/vegetacion.json').then(function (r) { return r.json(); }).then(function (v) { VEG = v; }).catch(function () {})
  .then(function () {
    if (!ESTUDIO) return;
    return fetch('datos/reservadas.json').then(function (r) { return r.json(); }).then(function (x) { RESERVADAS = x.ids || []; }).catch(function () {});
  })
  .then(function () { return fetch('datos/estaciones.json'); }).then(function (r) { return r.json(); }).then(function (d) {
    EST = d.estaciones; EST.forEach(function (e) { POR_ID[e.id] = e; });
    opcionesTipos(); opcionesEstaciones($('#lee-sel')); opcionesEstaciones($('#loc-sel'));
    opcionesEstaciones($('#comp-a')); opcionesEstaciones($('#comp-b'));
    PARES = PARES.filter(function (x) { return POR_ID[x.a] && POR_ID[x.b] && RESERVADAS.indexOf(x.a) < 0 && RESERVADAS.indexOf(x.b) < 0; });
    $('#comp-par').innerHTML = '<option value="">— elige una pareja o compara libremente —</option>' + PARES.map(function (x, i) {
      return '<option value="' + i + '">' + esc(POR_ID[x.a].nombre) + ' / ' + esc(POR_ID[x.b].nombre) + '</option>'; }).join('');
    $('#comp-a').value = PARES[0].a; $('#comp-b').value = PARES[0].b; $('#comp-par').value = '0';
    $('#lee-sel').value = '2422'; $('#loc-sel').value = '2422';
    // En la edición para el estudio, el mapa de tipos de Aprende no muestra las estaciones reservadas.
    Aprende.iniciar(EST, mostrar, { vegetacion: htmlVegetacion, mapa: disponibles() });
    $$('[data-ir]').forEach(function (b) { b.addEventListener('click', function () { mostrar(b.dataset.ir); }); });
    inicio(); consNueva(); leeMostrar(); locMostrar(); compMostrar();
    $$('.pestanas button').forEach(function (b) { b.addEventListener('click', function () { mostrar(b.dataset.modo); }); });
    $('#cons-otra').addEventListener('click', consNueva);
    $('#cons-esc').addEventListener('click', consEscala);
    $('#cons-comprobar').addEventListener('click', consComprobar);
    $('#cons-borrar').addEventListener('click', function () {
      cons.T.fill(NaN); cons.P.fill(NaN); $$('#cons-teclado input').forEach(function (i) { i.value = ''; });
      $('#cons-paso3').classList.add('oculto'); $('#cg-cons-ref').classList.add('oculto');
      consDibujar(); $('#cons-fb2').innerHTML = '';
    });
    $('#cons-secos').addEventListener('click', consSecos);
    $('#lee-sel').addEventListener('change', leeMostrar);
    $('#lee-azar').addEventListener('click', function () { $('#lee-sel').value = azar(disponibles()).id; leeMostrar(); });
    $('#lee-form').addEventListener('submit', leeComprobar);
    $('#comp-par').addEventListener('change', function () { var x = PARES[+this.value]; if (x) { $('#comp-a').value = x.a; $('#comp-b').value = x.b; } compMostrar(); });
    $('#comp-a').addEventListener('change', function () { $('#comp-par').value = ''; compMostrar(); });
    $('#comp-b').addEventListener('change', function () { $('#comp-par').value = ''; compMostrar(); });
    $('#comp-ver').addEventListener('click', compExplicar);
    $('#donde-comprobar').addEventListener('click', dondeComprobar);
    $('#donde-sig').addEventListener('click', dondeNueva);
    $('#donde-canarias').addEventListener('click', function () { iniciarMapa(); mapa.fitBounds(CANARIAS); });
    $('#donde-peninsula').addEventListener('click', function () { iniciarMapa(); mapa.fitBounds(PENINSULA); });
    $('#loc-sel').addEventListener('change', locMostrar);
    $('#loc-geo').addEventListener('click', locGeo);
    $('#loc-descargar').addEventListener('click', locDescargar);
    $('#loc-svg').addEventListener('click', locSvg);
    $('#loc-imprimir').addEventListener('click', function () { window.print(); });
    // ---------- Registro ----------
    function estadoReg() {
      var c = Registro.codigo(), n = Registro.total(), g = Registro.codigoGuardado();
      $('#reg-codigo').value = c;
      $('#reg-total').textContent = c ? 'Registrando con el código ' + c + ': ' + n + ' acciones.' :
        (g ? 'Hay ' + n + ' acciones guardadas del código ' + g + '. Descárgalas o bórralas antes de usar otro código.' : 'Sin código: no se registra nada.');
      $('#reg-resumen').textContent = c ? 'Registro: ' + c + ' (' + n + ')' : 'Registro: sin código';
    }
    Registro.alCambiar = estadoReg;
    Registro.alFallar = function () { $('#reg-aviso').textContent = 'Atención: el navegador no deja guardar el registro (almacenamiento lleno o bloqueado). Avisa a tu docente.'; };
    estadoReg();
    $('#reg-guardar').addEventListener('click', function () {
      var r = Registro.fijarCodigo($('#reg-codigo').value);
      $('#reg-aviso').textContent = r.ok ? '' : 'Este navegador guarda acciones de otro código (' + r.conflicto + '). Si son tuyas, escribe ese código. Si no, descárgalas o bórralas primero.';
      estadoReg();
    });
    $('#reg-descargar').addEventListener('click', function () {
      var c = Registro.codigoGuardado() || Registro.codigo();
      if (!c) { $('#reg-aviso').textContent = 'No hay nada que descargar.'; return; }
      descargar('climalab_registro_' + c + '.csv', Registro.csv(), 'text/csv');
      $('#reg-aviso').textContent = 'Descargado. El archivo incluye todo lo anterior: sube a Moodle solo el último que descargues.';
    });
    $('#reg-borrar').addEventListener('click', function () {
      if (confirm('¿Borrar el registro y el código de este navegador?')) { Registro.borrar(); $('#reg-aviso').textContent = ''; estadoReg(); }
    });
    if (ESTUDIO) { $('#aviso-estudio').classList.remove('oculto'); $('#info-docentes').classList.add('oculto'); $('#barra-registro').classList.add('oculto'); }
    function desdeHash() {
      var h = location.hash.replace('#', '');
      if (['inicio', 'aprende', 'construye', 'lee', 'compara', 'donde', 'localidad'].indexOf(h) >= 0) mostrar(h);
    }
    window.addEventListener('hashchange', desdeHash); desdeHash();
    // Pestañas con flechas del teclado
    $('.pestanas').addEventListener('keydown', function (ev) {
      if (ev.key !== 'ArrowRight' && ev.key !== 'ArrowLeft') return;
      var bs = $$('.pestanas button'), i = bs.indexOf(document.activeElement);
      if (i < 0) return;
      var j = (i + (ev.key === 'ArrowRight' ? 1 : bs.length - 1)) % bs.length;
      bs[j].focus(); mostrar(bs[j].dataset.modo); ev.preventDefault();
    });
    creditos();
  }).catch(function (err) {
    document.querySelector('main').innerHTML = '<p>No se han podido cargar los datos. Si has abierto el archivo directamente, usa un servidor local o GitHub Pages.</p>';
    console.error(err);
  });
})();
