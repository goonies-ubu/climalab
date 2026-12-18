/* Climalab · modo Aprende: explicación visual animada en 7 pasos sobre datos reales. */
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
    { t: 'Los factores cambian la forma', h: 'Mueve el deslizador y mira cómo se transforma el climograma de un lugar a otro. Los dos se dibujan con <strong>la misma escala</strong>.', morph: true }
  ];

  var est = {}, paso = 0, anim = null, ratio = 2, factor = 'continentalidad';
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

  function mostrarPaso(i, silencioso) {
    parar(); paso = i; ratio = 2;
    var P = PASOS[i], ind = Clima.indices(est[BASE]);
    $('#ap-titulo').textContent = (i + 1) + ' · ' + P.t;
    $('#ap-texto').innerHTML = P.h;
    $('#ap-boton').style.display = P.boton ? '' : 'none';
    if (P.boton) $('#ap-boton').textContent = P.boton;
    $('#ap-morph').style.display = P.morph ? '' : 'none';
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
    if (global.Registro && !silencioso) Registro.anotar('aprende', BASE, 'paso_' + (i + 1), '', '', null);
  }

  function iniciar(estaciones, irA) {
    estaciones.forEach(function (e) { est[e.id] = e; });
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
