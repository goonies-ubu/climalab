/* Climalab · modo Aprende: explicación visual animada en 8 pasos sobre datos reales. */
(function (global) {
  'use strict';
  var BASE = '2422'; // Valladolid
  var FACTORES = {
    continentalidad: { a: '1387', b: '2422', titulo: 'Continentalidad: de A Coruña a Valladolid',
      txt: 'Al alejarnos del mar, el verano se calienta, el invierno se enfría y la amplitud térmica crece. También llueve menos: los frentes atlánticos pierden humedad al cruzar el relieve.' },
    altitud: { a: '3195', b: '2462', titulo: 'Altitud: de Madrid (667 m) al Puerto de Navacerrada (1.892 m)',
      txt: 'Al subir, toda la línea de temperatura baja (unos 0,6 °C cada 100 m) y las barras crecen: en la montaña el aire asciende, se enfría y descarga más precipitación.' },
    latitud: { a: '1111', b: '5783', titulo: 'Latitud (y algo más): de Santander a Sevilla',
      txt: 'Hacia el sur llega más radiación solar: la línea sube, sobre todo en verano. Las barras de verano casi desaparecen y aparecen muchos meses secos. Aquí influyen a la vez la latitud y la distancia a las borrascas atlánticas.' }
  };
  var PASOS = [
    { t: 'Dos ejes, dos escalas', h: 'Un climograma tiene <strong>dos ejes verticales</strong>: a la izquierda, en naranja, la <strong>temperatura</strong> (°C); a la derecha, en azul, la <strong>precipitación</strong> (mm). Abajo, los doce meses del año, de enero a diciembre. Vamos a construir el de <strong>Valladolid</strong> con sus datos reales de 1991-2020.' },
    { t: 'Las barras: la precipitación', h: 'Cada <strong>barra azul</strong> es la precipitación media de un mes. Fíjate en cómo cambian: en Valladolid llueve más en otoño y en primavera, y muy poco en julio y agosto.' },
    { t: 'La línea: la temperatura', h: 'La <strong>línea naranja</strong> une las temperaturas medias de cada mes. Forma una "montaña": sube hasta el verano y baja hasta el invierno.' },
    { t: '¿Por qué 1 °C = 2 mm?', h: 'Las dos escalas no se eligen al azar. Con la escala de <strong>Gaussen</strong>, cada grado equivale a <strong>2 mm</strong> (P = 2T). Pulsa el botón para comparar: con una escala incorrecta (1 °C = 1 mm) las barras parecen más altas y Valladolid "pierde" dos meses secos. <em>Si la escala no es la buena, el climograma engaña.</em>', boton: 'Cambiar de escala' },
    { t: 'Los meses secos', h: 'Cuando la <strong>barra queda por debajo de la línea</strong> (P ≤ 2T), el mes es <strong>seco</strong>: según el criterio de Gaussen, que es empírico, en ese mes falta agua para la vegetación. En Valladolid hay <strong id="ap-nsecos"></strong> meses secos, sombreados en amarillo. Es la sequía estival típica del clima mediterráneo.' },
    { t: 'La amplitud térmica', h: 'La <strong>amplitud térmica</strong> es la diferencia entre el mes más cálido y el más frío. En Valladolid es de <strong id="ap-amp"></strong>: es alta (más de 16 °C), señal de <strong>continentalidad</strong>, es decir, de lejanía del efecto suavizador del mar.' },
    { t: 'Los factores cambian la forma', h: 'Mueve el deslizador y mira cómo se transforma el climograma de un lugar a otro. Los dos se dibujan con <strong>la misma escala</strong>.', morph: true },
    { t: 'Los climas de España', h: 'Con estos factores se explican los <strong>seis tipos de clima</strong> de España que se estudian en la asignatura. Pulsa un tipo, o un punto del mapa, para ver su climograma, sus rasgos y su paisaje vegetal. Cada punto es una estación de Climalab, con el color de su tipo.', tipos: true }
  ];

  // Tipos de clima: color del mapa, estación representativa, subtipos y factores que los explican.
  var TIPOS_ES = [
    { tipo: 'Templado húmedo (oceánico)', corto: 'Oceánico', color: '#2b8a3e', rep: '1082',
      sub: [{ n: 'de transición', id: '1690A' }],
      donde: 'Galicia y la franja cantábrica, del País Vasco a Asturias.',
      rasgos: 'Lluvias abundantes (más de 800 mm) y repartidas todo el año, sin estación seca o casi; inviernos suaves y veranos frescos; amplitud térmica baja.',
      factores: 'La cercanía del <strong>mar</strong> suaviza las temperaturas y las <strong>borrascas atlánticas</strong> llegan de lleno. En las zonas de transición, la distancia al mar y el relieve reducen la lluvia y aparece algún mes seco.' },
    { tipo: 'Mediterráneo marítimo', corto: 'Mediterráneo marítimo', color: '#e8590c', rep: '6155A', sub: [],
      donde: 'Costa mediterránea, Baleares y litoral suratlántico.',
      rasgos: 'Inviernos suaves y veranos calurosos; precipitación moderada con una sequía estival marcada; amplitud térmica moderada.',
      factores: 'El <strong>mar</strong> modera las temperaturas, pero en verano el anticiclón de las Azores aleja las borrascas: de ahí la <strong>sequía estival</strong>, rasgo de todos los climas mediterráneos.' },
    { tipo: 'Mediterráneo continental', corto: 'Mediterráneo continental', color: '#b08900', rep: '2422', sub: [],
      donde: 'Interior peninsular: las dos Mesetas, el valle del Ebro y otras depresiones del interior.',
      rasgos: 'Inviernos fríos o frescos y veranos calurosos; amplitud térmica alta; precipitación escasa con máximos en primavera u otoño y sequía estival.',
      factores: 'La <strong>continentalidad</strong>: lejos del mar y rodeado de montañas que frenan su influencia, el interior se calienta y se enfría mucho. La <strong>altitud</strong> de la Meseta hace más fríos los inviernos.' },
    { tipo: 'Seco o árido', corto: 'Seco o árido', color: '#c92a2a', rep: '6325O', sub: [],
      donde: 'Sureste peninsular (Almería, Murcia, sur de Alicante).',
      rasgos: 'Menos de 300 mm al año y muchos meses secos; temperaturas altas y suaves en invierno en la costa.',
      factores: 'El <strong>relieve</strong> deja esta zona a sotavento de las borrascas del oeste, y está lejos de su recorrido: el aire llega seco. Por eso llueve tan poco.' },
    { tipo: 'Alta montaña', corto: 'Alta montaña', color: '#7048e8', rep: '2462', sub: [],
      donde: 'Pirineos, Cordillera Cantábrica, Sistema Central, Ibérico y Béticas, por encima de unos 1.200 m.',
      rasgos: 'Temperaturas bajas, inviernos largos y fríos y veranos cortos; precipitación abundante, a menudo en forma de nieve.',
      factores: 'La <strong>altitud</strong>: la temperatura baja unos 0,6 °C cada 100 m y el aire que asciende por las laderas se enfría y descarga su humedad.' },
    { tipo: 'Subtropical (Canarias)', corto: 'Canarias', color: '#1c7ed6', rep: 'C449C',
      sub: [{ n: 'de medianías', id: 'C447A' }, { n: 'de altitud', id: 'C430E' }],
      donde: 'Islas Canarias, con variedades costera, de medianías y de altitud.',
      rasgos: 'Temperaturas suaves todo el año y amplitud térmica muy baja; lluvias escasas, que cambian mucho según la isla, la vertiente y la altitud.',
      factores: 'La <strong>latitud</strong> subtropical, el <strong>mar</strong> (con la corriente fría de Canarias) y el <strong>alisio</strong>, que deja más humedad en las vertientes del norte. Con la <strong>altitud</strong> el clima cambia por pisos.' }
  ];

  var est = {}, lista = [], paso = 0, anim = null, ratio = 2, factor = 'continentalidad';
  var opciones = {}, mapa = null, capas = [], tipoSel = 0;
  var PENINSULA = [[35.8, -9.6], [43.9, 4.4]], CANARIAS = [[27.6, -18.2], [29.5, -13.3]];
  var $ = function (s) { return document.querySelector(s); };

  function parar() { if (anim) { clearInterval(anim); anim = null; } }
  function cg(opts) {
    var e = est[BASE];
    Climograma.dibujar($('#cg-aprende'), e.T, e.P, Object.assign({ titulo: 'Valladolid (734 m)' }, opts));
  }
  function animar(campo, extra) {
    var n = 0; parar();
    var tick = function () { var o = Object.assign({}, extra); o[campo] = n; cg(o); if (++n > 12) parar(); };
    tick(); anim = setInterval(tick, 280);
  }
  function lerp(a, b, t) { return a.map(function (x, i) { return x + (b[i] - x) * t; }); }
  function morph() {
    var F = FACTORES[factor], A = est[F.a], B = est[F.b], t = +$('#ap-rango').value / 100;
    var e = Climograma.escala(A.T.concat(B.T), A.P.concat(B.P));
    var T = lerp(A.T, B.T, t), P = lerp(A.P, B.P, t);
    var titulo = t === 0 ? A.nombre : (t === 1 ? B.nombre : 'de ' + A.nombre + ' a ' + B.nombre);
    Climograma.dibujar($('#cg-aprende'), T, P, { titulo: titulo, marcarSecos: true, amplitud: true, escalaFija: e });
    var ia = Clima.indices(A), ib = Clima.indices(B), f1 = function (x) { return (Math.round(x * 10) / 10).toLocaleString('es-ES'); };
    $('#ap-morph-datos').innerHTML = '<strong>' + F.titulo + '.</strong> ' + F.txt +
      '<br><span class="pequeno">' + A.nombre + ': Tm ' + f1(ia.Tm) + ' °C, amplitud ' + f1(ia.amp) + ' °C, ' + Math.round(ia.Pa) + ' mm, ' + ia.secos.length + ' meses secos · ' +
      B.nombre + ': Tm ' + f1(ib.Tm) + ' °C, amplitud ' + f1(ib.amp) + ' °C, ' + Math.round(ib.Pa) + ' mm, ' + ib.secos.length + ' meses secos.</span>';
    $('#ap-ext-a').textContent = A.nombre; $('#ap-ext-b').textContent = B.nombre;
  }

  // ---------- Paso 8: los climas de España ----------
  function f1(x) { return (Math.round(x * 10) / 10).toLocaleString('es-ES'); }
  function txt(s) { var d = document.createElement('div'); d.textContent = s; return d.innerHTML; }
  function iniciarMapa() {
    if (mapa || !global.L) { if (mapa) setTimeout(function () { mapa.invalidateSize(); }, 50); return; }
    mapa = L.map('ap-mapa', { scrollWheelZoom: false, attributionControl: true }).fitBounds(PENINSULA);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 8,
      attribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">colaboradores de OpenStreetMap</a>' }).addTo(mapa);
    lista.forEach(function (e) {
      var ind = Clima.indices(e), k = TIPOS_ES.map(function (t) { return t.tipo; }).indexOf(ind.tipo);
      if (k < 0) return;
      var m = L.circleMarker([e.lat, e.lon], { radius: 6, color: '#fff', weight: 1.5, fillColor: TIPOS_ES[k].color, fillOpacity: 0.95 })
        .addTo(mapa).bindTooltip(txt(e.nombre) + ' · ' + txt(ind.tipo + (ind.variedad ? ' (' + ind.variedad + ')' : '')));
      m.on('click', function () { verTipo(k, e.id); });
      capas.push(m);
    });
    setTimeout(function () { mapa.invalidateSize(); }, 50);
  }
  function verTipo(k, idEst) {
    var T = TIPOS_ES[k], e = est[idEst || T.rep];
    if (!e) return;
    tipoSel = k;
    document.querySelectorAll('#ap-botones-tipos button').forEach(function (b, j) {
      b.classList.toggle('activo', j === k); b.setAttribute('aria-pressed', j === k ? 'true' : 'false'); });
    var ind = Clima.indices(e);
    if (mapa) mapa.fitBounds(e.zona === 'canarias' ? CANARIAS : PENINSULA);
    Climograma.dibujar($('#cg-aprende'), e.T, e.P, { titulo: e.nombre + ' (' + e.alt + ' m)', marcarSecos: true, amplitud: true });
    var subs = T.sub.filter(function (s) { return est[s.id]; });
    var botonesSub = '<button type="button" class="sec mini" data-est="' + T.rep + '">' + txt(est[T.rep] ? est[T.rep].nombre : '') + '</button>' +
      subs.map(function (s) { return '<button type="button" class="sec mini" data-est="' + s.id + '">' + txt(s.n) + ': ' + txt(est[s.id].nombre) + '</button>'; }).join('');
    $('#ap-tipo-info').innerHTML =
      '<h4><span class="punto-tipo" style="background:' + T.color + '"></span>' + txt(T.tipo) + (ind.tipo === T.tipo && ind.variedad ? ' · ' + txt(ind.variedad) : '') + '</h4>' +
      '<p><strong>Dónde:</strong> ' + T.donde + '</p>' +
      '<p><strong>Rasgos:</strong> ' + T.rasgos + '</p>' +
      '<p class="pequeno"><strong>En ' + txt(e.nombre) + ':</strong> media ' + f1(ind.Tm) + ' °C · amplitud ' + f1(ind.amp) + ' °C · ' +
        Math.round(ind.Pa).toLocaleString('es-ES') + ' mm · ' + ind.secos.length + ' meses secos · invierno ' + ind.invierno.split(' (')[0] + ', verano ' + ind.verano.split(' (')[0] + '.</p>' +
      '<p><strong>¿Por qué?</strong> ' + T.factores + '</p>' +
      '<p class="ap-subtipos">' + botonesSub + '</p>' +
      (opciones.vegetacion ? opciones.vegetacion(T.tipo) : '');
    document.querySelectorAll('#ap-tipo-info [data-est]').forEach(function (b) { b.addEventListener('click', function () { verTipo(k, b.dataset.est); }); });
    if (global.Registro) Registro.anotar('aprende', e.id, 'tipo_clima', T.tipo, '', null);
  }

  function mostrarPaso(i, silencioso) {
    parar(); paso = i; ratio = 2;
    var P = PASOS[i], ind = Clima.indices(est[BASE]);
    $('#ap-titulo').textContent = (i + 1) + ' · ' + P.t;
    $('#ap-texto').innerHTML = P.h;
    $('#ap-boton').style.display = P.boton ? '' : 'none';
    if (P.boton) $('#ap-boton').textContent = P.boton;
    $('#ap-morph').style.display = P.morph ? '' : 'none';
    $('#ap-tipos').style.display = P.tipos ? '' : 'none';
    if (!P.tipos) $('#ap-tipo-info').innerHTML = '';
    document.querySelectorAll('.aprende-pasos button').forEach(function (s, j) { s.classList.toggle('actual', j === i); if (j === i) s.setAttribute('aria-current', 'step'); else s.removeAttribute('aria-current'); });
    $('#ap-ant').disabled = i === 0; $('#ap-sig').textContent = i === PASOS.length - 1 ? 'Ir a Construye →' : 'Siguiente →';
    if (i === 0) {
      var lado = 'T', cuenta = 0; cg({ nBarras: 0, nPuntos: 0, resaltarEje: lado });
      anim = setInterval(function () { lado = lado === 'T' ? 'P' : 'T'; cg({ nBarras: 0, nPuntos: 0, resaltarEje: lado }); if (++cuenta > 5) parar(); }, 1200);
    } else if (i === 1) animar('nBarras', { nPuntos: 0 });
    else if (i === 2) animar('nPuntos', {});
    else if (i === 3) { ratio = 1; cg({ ratio: 1, marcarSecos: true, titulo: 'Valladolid · escala INCORRECTA (1 °C = 1 mm)' }); }
    else if (i === 4) { $('#ap-nsecos').textContent = ind.secos.length + ' (' + ind.secos.map(function (m) { return Clima.MESES[m]; }).join(', ') + ')'; cg({ marcarSecos: true }); }
    else if (i === 5) { $('#ap-amp').textContent = (Math.round(ind.amp * 10) / 10).toLocaleString('es-ES') + ' °C'; cg({ amplitud: true }); }
    else if (i === 6) morph();
    else if (i === 7) { iniciarMapa(); verTipo(tipoSel); }
    if (global.Registro && !silencioso) Registro.anotar('aprende', BASE, 'paso_' + (i + 1), '', '', null);
  }

  function iniciar(estaciones, irA, op) {
    opciones = op || {};
    lista = opciones.mapa || estaciones;
    estaciones.forEach(function (e) { est[e.id] = e; });
    $('#ap-botones-tipos').innerHTML = TIPOS_ES.map(function (t, k) {
      return '<button type="button" class="sec" aria-pressed="false" data-k="' + k + '"><span class="punto-tipo" style="background:' + t.color + '"></span>' + txt(t.corto) + '</button>'; }).join('');
    document.querySelectorAll('#ap-botones-tipos button').forEach(function (b) { b.addEventListener('click', function () { verTipo(+b.dataset.k); }); });
    $('#ap-ver-pen').addEventListener('click', function () { if (mapa) mapa.fitBounds(PENINSULA); });
    $('#ap-ver-can').addEventListener('click', function () { if (mapa) mapa.fitBounds(CANARIAS); });
    $('#ap-puntos').innerHTML = PASOS.map(function (p, i) { return '<button type="button" title="' + p.t + '" aria-label="Paso ' + (i + 1) + ': ' + p.t + '">' + (i + 1) + '</button>'; }).join('');
    document.querySelectorAll('.aprende-pasos button').forEach(function (s, j) { s.addEventListener('click', function () { mostrarPaso(j); }); });
    $('#ap-ant').addEventListener('click', function () { if (paso > 0) mostrarPaso(paso - 1); });
    $('#ap-sig').addEventListener('click', function () { if (paso < PASOS.length - 1) mostrarPaso(paso + 1); else irA('construye'); });
    $('#ap-boton').addEventListener('click', function () {
      ratio = ratio === 2 ? 1 : 2;
      cg({ ratio: ratio, marcarSecos: true, titulo: 'Valladolid · escala ' + (ratio === 2 ? 'CORRECTA (1 °C = 2 mm)' : 'INCORRECTA (1 °C = 1 mm)') });
    });
    $('#ap-rango').addEventListener('input', morph);
    document.querySelectorAll('#ap-factores button').forEach(function (b) {
      b.addEventListener('click', function () {
        factor = b.dataset.f; $('#ap-rango').value = 0; morph();
        document.querySelectorAll('#ap-factores button').forEach(function (x) { x.classList.toggle('sec', x !== b); });
      });
    });
    mostrarPaso(0, true);
  }
  global.Aprende = { iniciar: iniciar, parar: parar };
})(this);
