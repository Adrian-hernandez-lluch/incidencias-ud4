# Gadget de accesibilidad

Botón flotante que abre un panel para que cada persona adapte la web a sus necesidades. Actividad UD5 de Diseño de Interfaces Web (2º DAW, IES Camp de Morvedre).

Autor: Adrián Hernández Lluch (trabajo individual: estructura y diálogo, texto y tipografía, color y ayudas).

## Qué incluye

| Grupo | Opciones |
|---|---|
| Tipografía | Predeterminada, Atkinson Hyperlegible y OpenDyslexic |
| Tamaño del texto | A (100 %), A+ (112,5 %), A++ (125 %) y A+++ (150 %) |
| Color y contraste | Normal, alto contraste, modo oscuro y escala de grises |
| Otras ayudas | Resaltar enlaces, foco reforzado, interlineado amplio y detener animaciones |
| General | Restablecer todo y preferencias guardadas en `localStorage` |

Modo revisión: añadiendo `?revision=1` a la dirección aparece un grupo extra que simula protanopia, deuteranopia, tritanopia y acromatopsia. Es solo para quien diseña la web: sirve para comprobar la paleta, no ayuda a una persona daltónica. Esta opción no se guarda.

## Archivos

```
gadget/
├── gadget.js     comportamiento del botón, del panel y de cada opción
├── gadget.css    estilos del gadget y reglas de cada ajuste
├── fuentes/      Atkinson Hyperlegible y OpenDyslexic en .woff2 (con sus licencias OFL)
└── README.md
```

## Cómo integrarlo en cualquier web

1. Copia la carpeta `gadget/` en la raíz de tu proyecto.
2. En el `<head>`, después de tu hoja de estilos:

```html
<link rel="stylesheet" href="gadget/gadget.css">
<script src="gadget/gadget.js" defer></script>
```

3. No hace falta añadir nada al HTML: el script crea el botón y el panel al final del `<body>`.

Requisitos para que funcione bien:

- Usa `rem` en los tamaños de tu CSS. El tamaño del texto cambia el `font-size` de `<html>`.
- No pongas `filter` ni `transform` en `html` o `body`: romperían el `position: fixed` del botón.
- Si tu web tiene colores con significado (errores, avisos), puedes conservarlos en los modos de color con reglas como `html[data-a11y-color="oscuro"] body .error { color: #ff8a80 !important; }`.

## Cómo funciona

Cada ajuste se guarda como un atributo en `<html>` (`data-a11y-fuente`, `data-a11y-texto`, `data-a11y-color`, `data-a11y-enlaces`…) y `gadget.css` tiene las reglas de cada caso. Los filtros de color se aplican a los hijos de `<body>` menos al gadget, así el panel siempre se puede leer y deshacer cualquier ajuste.

## Accesibilidad del propio gadget

- El botón flotante es un `<button>` con `aria-label="Abrir opciones de accesibilidad"`, `aria-expanded` y `aria-controls`. Un punto rojo avisa si hay ajustes activos.
- El panel tiene `role="dialog"`, `aria-modal="true"` y `aria-labelledby` apuntando a su título.
- Al abrirlo, el foco pasa al panel y se queda dentro mientras está abierto. Esc o el botón de cerrar lo cierran y el foco vuelve al botón flotante.
- Las opciones de un solo valor son grupos de radios con `fieldset` y `legend`. Las ayudas son interruptores con `aria-pressed`. La opción activa se marca con color y con un ✓.
- Zonas de pulsación de 44 × 44 px como mínimo y contraste AA en todo el panel.
- En el móvil el panel es una hoja inferior que ocupa como máximo el 80 % de la pantalla.
- Respeta `prefers-reduced-motion` y el modo de colores forzados de Windows.
- `localStorage` va dentro de `try/catch` por si el navegador lo bloquea.
