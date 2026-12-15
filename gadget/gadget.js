/* ==========================================================
   Gadget de accesibilidad · UD5 DIW
   Botón flotante que abre un panel para adaptar la web.
   Uso: enlazar gadget.css en el <head> y este archivo con defer.
   Los ajustes se aplican como atributos data-a11y-* en <html>.
   ========================================================== */
(function () {
  'use strict';

  var CLAVE = 'gadget-accesibilidad';
  var html = document.documentElement;

  /* ---------- Opciones del panel ---------- */
  var GRUPOS = [
    { id: 'fuente', titulo: 'Tipografía', opciones: [
      { valor: 'normal', texto: 'Predeterminada' },
      { valor: 'atkinson', texto: 'Atkinson Hyperlegible' },
      { valor: 'opendyslexic', texto: 'OpenDyslexic' }
    ] },
    { id: 'texto', titulo: 'Tamaño del texto', opciones: [
      { valor: '0', texto: 'A' },
      { valor: '1', texto: 'A+' },
      { valor: '2', texto: 'A++' },
      { valor: '3', texto: 'A+++' }
    ] },
    { id: 'color', titulo: 'Color y contraste', opciones: [
      { valor: 'normal', texto: 'Normal' },
      { valor: 'contraste', texto: 'Alto contraste' },
      { valor: 'oscuro', texto: 'Modo oscuro' },
      { valor: 'grises', texto: 'Escala de grises' }
    ] }
  ];

  var AYUDAS = [
    { id: 'enlaces', texto: 'Resaltar enlaces' },
    { id: 'foco', texto: 'Foco reforzado' },
    { id: 'interlineado', texto: 'Interlineado amplio' },
    { id: 'animaciones', texto: 'Detener animaciones' }
  ];

  /* Modo revisión (solo para quien diseña): simula tipos de daltonismo.
     Se activa añadiendo ?revision=1 a la dirección. */
  var REVISION = /[?&]revision=1\b/.test(location.search);
  if (REVISION) {
    GRUPOS.push({ id: 'simulacion', titulo: 'Revisión: simular daltonismo', opciones: [
      { valor: 'no', texto: 'Sin simulación' },
      { valor: 'protanopia', texto: 'Protanopia' },
      { valor: 'deuteranopia', texto: 'Deuteranopia' },
      { valor: 'tritanopia', texto: 'Tritanopia' },
      { valor: 'acromatopsia', texto: 'Acromatopsia' }
    ] });
  }

  var PREDETERMINADO = { fuente: 'normal', texto: '0', color: 'normal', simulacion: 'no',
    enlaces: false, foco: false, interlineado: false, animaciones: false };

  /* ---------- Guardar y leer preferencias ---------- */
  function leer() {
    var datos = {};
    try { datos = JSON.parse(localStorage.getItem(CLAVE)) || {}; } catch (e) { datos = {}; }
    var estado = {};
    Object.keys(PREDETERMINADO).forEach(function (k) {
      estado[k] = (k in datos) ? datos[k] : PREDETERMINADO[k];
    });
    if (!REVISION) estado.simulacion = 'no';
    return estado;
  }

  function guardar(estado) {
    try {
      var copia = Object.assign({}, estado);
      delete copia.simulacion; // la simulación no se guarda
      localStorage.setItem(CLAVE, JSON.stringify(copia));
    } catch (e) { /* modo privado o almacenamiento bloqueado: se ignora */ }
  }

  var estado = leer();

  /* ---------- Aplicar ajustes ---------- */
  function hayAjustes() {
    return Object.keys(PREDETERMINADO).some(function (k) { return estado[k] !== PREDETERMINADO[k]; });
  }

  function aplicar() {
    Object.keys(PREDETERMINADO).forEach(function (k) {
      var v = estado[k];
      var atributo = 'data-a11y-' + k;
      if (v === PREDETERMINADO[k]) html.removeAttribute(atributo);
      else html.setAttribute(atributo, v === true ? '' : v);
    });
    if (boton) boton.classList.toggle('a11y-boton--activo', hayAjustes());
  }

  aplicar(); // antes de crear el panel, para que la página no "salte"

  /* ---------- Construir el botón y el panel ---------- */
  var boton, panel, cerrar;

  function crear(etiqueta, atributos, texto) {
    var el = document.createElement(etiqueta);
    Object.keys(atributos || {}).forEach(function (k) { el.setAttribute(k, atributos[k]); });
    if (texto) el.textContent = texto;
    return el;
  }

  function construir() {
    var contenedor = crear('div', { 'class': 'a11y-gadget' });

    boton = crear('button', {
      type: 'button', 'class': 'a11y-boton',
      'aria-label': 'Abrir opciones de accesibilidad',
      'aria-expanded': 'false', 'aria-controls': 'a11y-panel'
    });
    boton.innerHTML = '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" width="28" height="28">' +
      '<circle cx="12" cy="4" r="2" fill="currentColor"/>' +
      '<path fill="currentColor" d="M21 9h-6v13h-2v-6h-2v6H9V9H3V7h18v2z"/></svg>' +
      '<span class="a11y-boton__punto" aria-hidden="true"></span>';

    panel = crear('div', {
      id: 'a11y-panel', 'class': 'a11y-panel', role: 'dialog',
      'aria-modal': 'true', 'aria-labelledby': 'a11y-titulo', tabindex: '-1', hidden: ''
    });

    var cabecera = crear('div', { 'class': 'a11y-panel__cabecera' });
    cabecera.appendChild(crear('h2', { id: 'a11y-titulo', 'class': 'a11y-panel__titulo' }, 'Accesibilidad'));
    cerrar = crear('button', { type: 'button', 'class': 'a11y-cerrar', 'aria-label': 'Cerrar opciones de accesibilidad' });
    cerrar.innerHTML = '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" width="22" height="22">' +
      '<path fill="currentColor" d="M19 6.4 17.6 5 12 10.6 6.4 5 5 6.4 10.6 12 5 17.6 6.4 19 12 13.4 17.6 19 19 17.6 13.4 12z"/></svg>';
    cabecera.appendChild(cerrar);
    panel.appendChild(cabecera);

    var cuerpo = crear('div', { 'class': 'a11y-panel__cuerpo' });

    GRUPOS.forEach(function (g) {
      var fs = crear('fieldset', { 'class': 'a11y-grupo a11y-grupo--' + g.id });
      fs.appendChild(crear('legend', { 'class': 'a11y-grupo__titulo' }, g.titulo));
      var lista = crear('div', { 'class': 'a11y-opciones' });
      g.opciones.forEach(function (o) {
        var id = 'a11y-' + g.id + '-' + o.valor;
        var item = crear('div', { 'class': 'a11y-opcion' });
        var input = crear('input', { type: 'radio', id: id, name: 'a11y-' + g.id, value: o.valor });
        if (String(estado[g.id]) === o.valor) input.checked = true;
        input.addEventListener('change', function () {
          estado[g.id] = o.valor;
          aplicar(); guardar(estado);
        });
        var label = crear('label', { 'for': id, 'class': 'a11y-opcion__texto', 'data-valor': o.valor }, o.texto);
        item.appendChild(input); item.appendChild(label);
        lista.appendChild(item);
      });
      fs.appendChild(lista);
      cuerpo.appendChild(fs);
    });

    var fsAyudas = crear('fieldset', { 'class': 'a11y-grupo' });
    fsAyudas.appendChild(crear('legend', { 'class': 'a11y-grupo__titulo' }, 'Otras ayudas'));
    AYUDAS.forEach(function (a) {
      var b = crear('button', { type: 'button', 'class': 'a11y-interruptor', 'aria-pressed': String(!!estado[a.id]), 'data-ayuda': a.id });
      b.innerHTML = '<span class="a11y-interruptor__texto"></span><span class="a11y-interruptor__marca" aria-hidden="true"></span>';
      b.querySelector('.a11y-interruptor__texto').textContent = a.texto;
      b.addEventListener('click', function () {
        estado[a.id] = !estado[a.id];
        b.setAttribute('aria-pressed', String(estado[a.id]));
        aplicar(); guardar(estado);
      });
      fsAyudas.appendChild(b);
    });
    cuerpo.appendChild(fsAyudas);
    panel.appendChild(cuerpo);

    var pie = crear('div', { 'class': 'a11y-panel__pie' });
    var reset = crear('button', { type: 'button', 'class': 'a11y-reset' }, 'Restablecer todo');
    reset.addEventListener('click', restablecer);
    pie.appendChild(reset);
    pie.appendChild(crear('p', { 'class': 'a11y-aviso', role: 'status', 'aria-live': 'polite' }));
    panel.appendChild(pie);

    contenedor.appendChild(boton);
    contenedor.appendChild(panel);
    // El gadget va justo después del enlace «Saltar al contenido» (si existe),
    // para llegar a él con pocas pulsaciones de Tab
    var saltar = document.querySelector('body > a[href^="#"]');
    if (saltar) saltar.insertAdjacentElement('afterend', contenedor);
    else document.body.insertBefore(contenedor, document.body.firstChild);

    boton.addEventListener('click', function () { panel.hidden ? abrir() : cerrarPanel(); });
    cerrar.addEventListener('click', cerrarPanel);
    panel.addEventListener('keydown', teclado);
    aplicar();
  }

  /* ---------- Restablecer ---------- */
  function restablecer() {
    estado = Object.assign({}, PREDETERMINADO);
    aplicar(); guardar(estado);
    panel.querySelectorAll('input[type=radio]').forEach(function (r) {
      var grupo = r.name.replace('a11y-', '');
      r.checked = String(estado[grupo]) === r.value;
    });
    panel.querySelectorAll('.a11y-interruptor').forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
    panel.querySelector('.a11y-aviso').textContent = 'Se han restablecido todos los ajustes.';
  }

  /* ---------- Abrir, cerrar y foco ---------- */
  function abrir() {
    panel.hidden = false;
    boton.setAttribute('aria-expanded', 'true');
    panel.querySelector('.a11y-aviso').textContent = '';
    panel.focus();
    document.addEventListener('click', clicFuera, true);
  }

  function cerrarPanel() {
    panel.hidden = true;
    boton.setAttribute('aria-expanded', 'false');
    document.removeEventListener('click', clicFuera, true);
    boton.focus();
  }

  function clicFuera(e) {
    if (!panel.contains(e.target) && !boton.contains(e.target)) cerrarPanel();
  }

  function enfocables() {
    return Array.prototype.filter.call(
      panel.querySelectorAll('button, input[type=radio]:checked'),
      function (el) { return !el.disabled && el.offsetParent !== null; });
  }

  function teclado(e) {
    if (e.key === 'Escape') { e.preventDefault(); cerrarPanel(); return; }
    if (e.key !== 'Tab') return;
    // Mantiene el foco dentro del panel mientras está abierto
    var lista = enfocables();
    if (!lista.length) return;
    var primero = lista[0], ultimo = lista[lista.length - 1];
    if (e.shiftKey && (document.activeElement === primero || document.activeElement === panel)) {
      e.preventDefault(); ultimo.focus();
    } else if (!e.shiftKey && document.activeElement === ultimo) {
      e.preventDefault(); primero.focus();
    }
  }

  /* ---------- Filtros SVG para el modo revisión ---------- */
  function filtrosRevision() {
    if (!REVISION) return;
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false" style="position:absolute;width:0;height:0">' +
      '<filter id="a11y-protanopia"><feColorMatrix type="matrix" values="0.567 0.433 0 0 0 0.558 0.442 0 0 0 0 0.242 0.758 0 0 0 0 0 1 0"/></filter>' +
      '<filter id="a11y-deuteranopia"><feColorMatrix type="matrix" values="0.625 0.375 0 0 0 0.7 0.3 0 0 0 0 0.3 0.7 0 0 0 0 0 1 0"/></filter>' +
      '<filter id="a11y-tritanopia"><feColorMatrix type="matrix" values="0.95 0.05 0 0 0 0 0.433 0.567 0 0 0 0.475 0.525 0 0 0 0 0 1 0"/></filter>' +
      '</svg>';
    document.body.insertAdjacentHTML('beforeend', svg);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { construir(); filtrosRevision(); });
  } else { construir(); filtrosRevision(); }
})();
