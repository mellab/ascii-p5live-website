# Escrituras y narrativas imposibles con carácteres de texto

Este repositorio contiene un sitio web estático para una exposición de
escritura visual, ASCII/text-art, cámara en vivo y narrativas hechas con
caracteres de texto.

No usa npm, bundlers ni bases de datos. Todo funciona con archivos HTML, CSS y
JavaScript que se pueden publicar directamente en GitHub Pages.

## Ver el sitio en tu computador

1. Abre una terminal en la carpeta del proyecto.
2. Ejecuta:

```bash
python3 -m http.server 8000
```

3. Abre en el navegador:

```text
http://localhost:8000
```

Para detener el servidor local, vuelve a la terminal y presiona `Ctrl + C`.

## Permisos de cámara

La sección de cámara ASCII necesita permiso del navegador para usar la webcam.
Funciona en `http://localhost:8000` y en GitHub Pages porque usan contextos
permitidos para cámara local o HTTPS.

No funciona si abres `index.html` directamente como archivo `file://`.

El boceto de cámara sigue la ruta usada en P5LIVE: Hydra toma la webcam,
p5.js la pinta en un framebuffer WEBGL y `p5.asciify` genera cuatro bandas de
brillo superpuestas para producir el efecto térmico ASCII.

## Usar el boceto en P5LIVE

Para mostrar esta pieza directamente en el display de P5LIVE, reemplaza el
contenido del sketch activo por este ejemplo. P5LIVE usa la variable `libs` para
cargar Hydra, `p5.asciify` y `hy5` antes de ejecutar el código.

```js
/*
  Webcam thermal ASCII for P5LIVE.
  hydra webcam to p5.js to p5.asciify
*/

let libs = [
  'https://unpkg.com/hydra-synth',
  'https://cdn.jsdelivr.net/npm/p5.asciify@0.10.0/dist/p5.asciify.umd.min.js',
  'https://cdn.jsdelivr.net/gh/ffd8/hy5@main/hy5.js'
]

var BAND_SHIFT = 0
var SHOW_SCANLINES = true

var asciifier1
var asciifier2
var asciifier3
var asciifier4
var brightnessRenderer1
var brightnessRenderer2
var brightnessRenderer3
var brightnessRenderer4

s0.initCam()

src(s0)
  .saturate(0)
  .brightness(0.02)
  .contrast(1.65)
  .posterize(7, 0.7)
  .colorama(0.065)
  .saturate(2.0)
  .color(1.7, 0.75, 0.35)
  .out(o0)

H.hide()

function setup() {
  pixelDensity(1)
  createCanvas(windowWidth, windowHeight, WEBGL)
  noSmooth()

  p5asciify.setErrorLevel(P5AsciifyErrorLevel.WARNING)
  p5asciify.deactivateHook('afterSetup')
  p5asciify.deactivateHook('pre')
  p5asciify.deactivateHook('post')
  p5asciify.setup()

  asciifier1 = p5asciify.asciifier()
  brightnessRenderer1 = asciifier1.renderers().get('brightness')

  asciifier2 = p5asciify.add()
  brightnessRenderer2 = asciifier2.renderers().get('brightness')

  asciifier3 = p5asciify.add()
  brightnessRenderer3 = asciifier3.renderers().get('brightness')

  asciifier4 = p5asciify.add()
  brightnessRenderer4 = asciifier4.renderers().get('brightness')

  setupBand(asciifier1, brightnessRenderer1, ' .:', color(15, 35, 120), 13)
  setupBand(asciifier2, brightnessRenderer2, '-=+', color(0, 215, 255), 13)
  setupBand(asciifier3, brightnessRenderer3, '*#%', color(255, 120, 0), 13)
  setupBand(asciifier4, brightnessRenderer4, '%@', color(255, 245, 175), 13)
}

function setupBand(asciifier, renderer, chars, col, size) {
  asciifier.fontSize(size)
  asciifier.background([0, 0, 0, 0])
  renderer.characters(chars)
  renderer.invert(false)
  renderer.rotation(0)
  renderer.characterColorMode('fixed')
  renderer.backgroundColorMode('fixed')
  renderer.characterColor(col)
  renderer.backgroundColor(color(0, 0, 0, 0))
}

function draw() {
  brightnessRenderer1.brightnessRange([0, constrain(70 + BAND_SHIFT, 0, 255)])
  brightnessRenderer2.brightnessRange([constrain(62 + BAND_SHIFT, 0, 255), constrain(135 + BAND_SHIFT, 0, 255)])
  brightnessRenderer3.brightnessRange([constrain(125 + BAND_SHIFT, 0, 255), constrain(205 + BAND_SHIFT, 0, 255)])
  brightnessRenderer4.brightnessRange([constrain(195 + BAND_SHIFT, 0, 255), 255])

  p5asciify.sketchFramebuffer.begin()
  background(0)
  H.get()
  push()
  scale(-1, 1, 1)
  texture(h0)
  noStroke()
  plane(width, height)
  pop()
  p5asciify.sketchFramebuffer.end()

  p5asciify.asciify()

  background(0)
  image(asciifier1.texture, -width / 2, -height / 2, width, height)
  image(asciifier2.texture, -width / 2, -height / 2, width, height)
  image(asciifier3.texture, -width / 2, -height / 2, width, height)
  image(asciifier4.texture, -width / 2, -height / 2, width, height)

  if (SHOW_SCANLINES) {
    drawScanlines()
  }
}

function drawScanlines() {
  push()
  resetMatrix()
  translate(-width / 2, -height / 2)
  stroke(0, 42)
  strokeWeight(1)

  for (var y = 0; y < height; y += 4) {
    line(0, y, width, y)
  }

  noStroke()
  fill(255, 185)
  textFont('monospace')
  textSize(11)
  textAlign(LEFT, BASELINE)
  text('THERMAL ASCII WEBCAM', 20, 30)
  text('1 scanlines  +/- heat band', 20, height - 24)
  pop()
}

function keyPressed() {
  if (key === '1') {
    SHOW_SCANLINES = !SHOW_SCANLINES
  }

  if (key === '+' || key === '=') {
    BAND_SHIFT += 4
  }

  if (key === '-' || key === '_') {
    BAND_SHIFT -= 4
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight)
}
```

## Qué archivo editar

- `index.html`: textos, secciones, navegación, índice de obras y créditos.
- `styles/main.css`: estilo visual, colores, retícula, CRT, tipografía y
  adaptación móvil.
- `scripts/main.js`: pequeñas mejoras de interfaz, como reloj y copiar comando.
- `sketches/camera-ascii/sketch.js`: comportamiento del boceto de cámara,
  ASCII, scanlines y banda térmica.
- `sketches/camera-ascii/index.html`: iframe aislado y carga de librerías desde
  CDN.

## Reemplazar o agregar arte

Para cambiar textos de sala o fichas futuras, edita `index.html`.

Para agregar una obra nueva, crea una carpeta dentro del repositorio, por
ejemplo:

```text
obras/mi-obra/
```

Dentro de esa carpeta puedes crear otro `index.html` con la página de la obra,
imágenes, sketches o documentación. Después agrega un enlace desde el índice de
obras en `index.html`.

Una estructura posible:

```text
obras/
  mi-obra/
    index.html
    imagenes/
    sketch.js
artistas/
  nombre-apellido/
    index.html
```

## Publicación en GitHub Pages

El repositorio incluye el flujo `.github/workflows/pages.yml`.

Cada vez que se haga push a la rama `main` o `master`, GitHub Actions toma el
sitio desde la raíz del repositorio y lo publica en GitHub Pages.

En GitHub, revisa que Pages esté configurado para desplegar desde GitHub
Actions:

1. Entra a `Settings`.
2. Abre `Pages`.
3. En `Build and deployment`, elige `GitHub Actions`.

## Contribuir

1. Haz un fork del repositorio.
2. Edita los archivos necesarios.
3. Prueba localmente con `python3 -m http.server 8000`.
4. Haz commit de tus cambios.
5. Abre un pull request con una descripción breve de lo que cambiaste.

Incluye capturas o notas de prueba si cambias una obra visual, el sketch de
cámara o el diseño.
