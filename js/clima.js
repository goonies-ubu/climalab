/* Climalab · motor de cálculo climático.
 *  - Meses secos de Gaussen: P <= 2T (Bagnouls y Gaussen, 1952).
 *  - Köppen-Geiger con los criterios de AEMET (Chazarra et al., 2024), límite C/D en 0 °C.
 *  - Tipos de clima de la asignatura (6 tipos). Regla de aridez:
 *    Pa < 300 mm o (Köppen B y >= 8 meses secos).
 */
(function (global) {
  'use strict';

  var MESES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
  var VERANO = [3, 4, 5, 6, 7, 8];      // abril-septiembre (índices 0-11)
  var INVIERNO = [9, 10, 11, 0, 1, 2];  // octubre-marzo

  var TIPOS = [
    'Templado húmedo (oceánico)',
    'Mediterráneo marítimo',
    'Mediterráneo continental',
    'Seco o árido',
    'Alta montaña',
    'Subtropical (Canarias)'
  ];

  function suma(a) { return a.reduce(function (s, x) { return s + x; }, 0); }
  function media(a) { return suma(a) / a.length; }
  function pick(a, idx) { return idx.map(function (i) { return a[i]; }); }

  function mesesSecos(T, P) {
    var out = [];
    for (var i = 0; i < 12; i++) if (P[i] <= 2 * T[i]) out.push(i);
    return out;
  }

  function koppen(T, P) {
    var Tm = media(T), Pa = suma(P), Tf = Math.min.apply(null, T), Tc = Math.max.apply(null, T);
    var pw = Pa > 0 ? suma(pick(P, INVIERNO)) / Pa : 0;
    var ps = Pa > 0 ? suma(pick(P, VERANO)) / Pa : 0;
    // Umbral de aridez de Köppen: fórmula de AEMET en cm, aquí en mm (x10).
    var Pu = pw >= 0.7 ? 20 * Tm : (ps >= 0.7 ? 20 * (Tm + 14) : 20 * (Tm + 7));
    if (Tc < 10) return Tc > 0 ? 'ET' : 'EF';
    if (Pa < Pu) return (Pa < Pu / 2 ? 'BW' : 'BS') + (Tm > 18 ? 'h' : 'k');
    if (Tf >= 18) return 'A';
    var first = Tf > 0 ? 'C' : 'D';
    var minVer = Math.min.apply(null, pick(P, VERANO));
    var maxInv = Math.max.apply(null, pick(P, INVIERNO));
    var minInv = Math.min.apply(null, pick(P, INVIERNO));
    var maxVer = Math.max.apply(null, pick(P, VERANO));
    var s = minVer < 40 && minVer < maxInv / 3;
    var w = minInv < maxVer / 10;
    var second = s ? 's' : (w ? 'w' : 'f');
    var n10 = T.filter(function (t) { return t > 10; }).length;
    var third = Tc >= 22 ? 'a' : (n10 >= 4 ? 'b' : (n10 >= 1 ? 'c' : 'd'));
    if (first === 'D' && Tf < -38) third = 'd';
    return first + second + third;
  }

  var KOPPEN_NOMBRE = {
    Cfa: 'templado sin estación seca, verano caluroso', Cfb: 'templado sin estación seca, verano templado',
    Csa: 'templado con verano seco y caluroso, el mediterráneo típico', Csb: 'templado con verano seco y templado',
    BSh: 'estepa cálida (semiárido)', BSk: 'estepa fría (semiárido)', BWh: 'desierto cálido', BWk: 'desierto frío',
    Dfb: 'frío sin estación seca', Dfc: 'frío sin estación seca, verano corto', Dsb: 'frío con verano seco', Dsc: 'frío con verano seco y corto',
    ET: 'tundra', EF: 'hielos perpetuos', A: 'tropical', Cwb: 'templado con invierno seco'
  };

  function bandaAmplitud(a) {
    if (a < 8) return { id: 'muybaja', txt: 'muy baja (< 8 °C): fuerte influencia del mar, como en Canarias' };
    if (a < 13) return { id: 'baja', txt: 'baja (8-13 °C): influencia oceánica' };
    if (a < 16) return { id: 'moderada', txt: 'moderada (13-16 °C): típica de la fachada mediterránea' };
    return { id: 'alta', txt: 'alta (> 16 °C): continentalidad, lejos del efecto regulador del mar' };
  }

  function bandaHumedad(Pa) {
    if (Pa > 800) return 'España húmeda (> 800 mm)';
    if (Pa >= 300) return 'España seca o de transición (300-800 mm)';
    return 'España árida (< 300 mm)';
  }

  // Asignación a los tipos de clima de la asignatura.
  function tipoPPT(est, ind) {
    if (est.zona === 'canarias') {
      var v = est.alt < 300 ? 'costera' : (est.alt < 1500 ? 'de medianías' : 'de altitud');
      return { tipo: 'Subtropical (Canarias)', variedad: v };
    }
    if (est.alt >= 1200) return { tipo: 'Alta montaña', variedad: '' };
    if (ind.Pa < 300 || (ind.koppen[0] === 'B' && ind.secos.length >= 8)) {
      var calido = est.zona === 'costa' || /h$/.test(ind.koppen);
      return { tipo: 'Seco o árido', variedad: calido ? 'cálido de costa' : 'frío de interior' };
    }
    if (est.zona === 'norte') {
      return (ind.secos.length <= 1 && ind.Pa >= 800)
        ? { tipo: 'Templado húmedo (oceánico)', variedad: '' }
        : { tipo: 'Templado húmedo (oceánico)', variedad: 'de transición' };
    }
    if (est.zona === 'costa') return { tipo: 'Mediterráneo marítimo', variedad: '' };
    return { tipo: 'Mediterráneo continental', variedad: '' };
  }

  function indices(est) {
    var T = est.T, P = est.P;
    var ind = {
      Tm: media(T), Pa: suma(P),
      Tf: Math.min.apply(null, T), Tc: Math.max.apply(null, T),
      mesFrio: T.indexOf(Math.min.apply(null, T)), mesCalido: T.indexOf(Math.max.apply(null, T)),
      mesLluvioso: P.indexOf(Math.max.apply(null, P)),
      secos: mesesSecos(T, P), koppen: koppen(T, P)
    };
    ind.amp = ind.Tc - ind.Tf;
    ind.banda = bandaAmplitud(ind.amp);
    ind.humedad = bandaHumedad(ind.Pa);
    ind.invierno = ind.Tf < 6 ? 'frío (mes más frío < 6 °C)' : 'suave (mes más frío ≥ 6 °C)';
    ind.verano = ind.Tc >= 22 ? 'caluroso (mes más cálido ≥ 22 °C)' : 'suave (mes más cálido < 22 °C)';
    var est3 = { invierno: suma(pick(P, [11, 0, 1])), primavera: suma(pick(P, [2, 3, 4])),
                 verano: suma(pick(P, [5, 6, 7])), otono: suma(pick(P, [8, 9, 10])) };
    ind.maxEstacional = Object.keys(est3).reduce(function (a, b) { return est3[a] >= est3[b] ? a : b; });
    var t = tipoPPT(est, ind);
    ind.tipo = t.tipo; ind.variedad = t.variedad;
    return ind;
  }

  function distanciaKm(lat1, lon1, lat2, lon2) {
    var R = 6371, r = Math.PI / 180;
    var dLat = (lat2 - lat1) * r, dLon = (lon2 - lon1) * r;
    var a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * r) * Math.cos(lat2 * r) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return 2 * R * Math.asin(Math.sqrt(a));
  }

  var api = { MESES: MESES, TIPOS: TIPOS, KOPPEN_NOMBRE: KOPPEN_NOMBRE, mesesSecos: mesesSecos,
              koppen: koppen, indices: indices, tipoPPT: tipoPPT, distanciaKm: distanciaKm,
              bandaAmplitud: bandaAmplitud };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else global.Clima = api;
})(this);
