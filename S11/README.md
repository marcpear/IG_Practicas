# Galería de tiro 3D

## Autor

Marcos Peña Armario — [GitHub](https://github.com/marcpear)

## Proyecto

[Proyecto en CodeSandbox](https://codesandbox.io/p/sandbox/ig-s11-forked-dlwpjq)

[Enlace de ejecución](https://dlwpjq.csb.app/)

El código principal se encuentra en `src/index.js`. La caseta, las cintas, los objetivos, las balas, el marcador y la retícula se crean en el propio código, sin cargar modelos ni texturas externas.

## Descripción del proyecto

El proyecto trata de una escena estilo 3D del típico juego de derribar objetivos que hay en las ferias, el jugador apunta y dispara con el ratón a los objetivos que van avanzando de izquierda a derecha colocados a distintas alturas.

**Características**

- Caseta abierta construida con geometrías básicas de Three.js.
- Dos cintas transportadoras una encia de la otra en forma de escalera.
- Objetivos con velocidades aleatorias.
- Disparos con balas esféricas.
- Marcador de puntos y tiempo.
- Iluminación ambiental, direccional, puntual y de foco, con sombras.
- Partida de 60 segundos, al terminar, se puede reiniciar pulsando R.

## Escena, objetivos e iluminación

La caseta, el suelo, las paredes, las cintas y sus soportes están construidos con cajas de Three.js. Los objetivos se forman con discos concéntricos y un soporte.

Los objetivos normales se desplazan a una velocidad aleatoria entre `1.2` y `2.8`. Un 25 % se mueve más rápido, entre `3.8` y `5.2`. En cada cinta aparecen con intervalos aleatorios de entre 3.5 y 5.5 segundos.

El porqué de estos valores es que tras cada prueba se fue probando distintos valores hasta con dar unos aproximados que no estropeasen la experiencia de juego.

Un 20 % de los objetivos son especiales, estos tienen colores dorados, cian y magenta, son más pequeños y otorgan 50 puntos. Los objetivos normales otorgan 10 puntos.

Los materiales `MeshPhongMaterial` responden a las luces de la escena. Se utiliza una luz direccional para proyectar sombras, junto con una luz ambiental, un foco y dos luces puntuales.

## Controles

- **Mover el ratón:** apuntar con la retícula.
- **Clic izquierdo:** disparar una bala. Hay un cooldown de 450 ms entre disparos.
- **Tecla R:** reiniciar la página cuando la partida haya terminado.

## Ejecución

Abre el enlace de [CodeSandbox](https://dlwpjq.csb.app/) para ejecutar el juego en el navegador. El proyecto utiliza estas dependencias:

- `three`
- `@tweenjs/tween.js`

**Vistas de la ejecución:**
![Vista de la caseta y las cintas](Resultados/resultado.gif)

## Uso de IA

La IA se utilizó como apoyo para el modelaje de algunos modelos de la escena, desarrollo de algunas funciones y optimización de código, además de usarla como corrector ortográfico para la realización de este README.

Todo código proporcionado por la IA se ha revisado y comprendido para integrarlo en el código principal.

## Referencias

- [Three.js](https://threejs.org/)
- [Documentación de Three.js](https://threejs.org/docs/)
- [Tween.js](https://github.com/tweenjs/tween.js)
- [Canción del video](https://pixabay.com/es/music/electr%C3%B3nico-circus-di-spadafora-479685/)