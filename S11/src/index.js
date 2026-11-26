import * as THREE from "three";
import * as TWEEN from "@tweenjs/tween.js";

//Escena cámara y renderer
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x252c38);

const camera = new THREE.PerspectiveCamera(
  50,
  window.innerWidth / window.innerHeight,
  0.1,
  100
);
camera.position.set(0, 4.5, 17);
camera.lookAt(0, 2.5, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

//Crea una caja con sombras y la añade a la escena
function crearCaja(ancho, alto, fondo, x, y, z, material) {
  const caja = new THREE.Mesh(
    new THREE.BoxGeometry(ancho, alto, fondo),
    material
  );

  caja.position.set(x, y, z);
  caja.castShadow = true;
  caja.receiveShadow = true;
  scene.add(caja);

  return caja;
}

//Materiales Phong
const materialPared = new THREE.MeshPhongMaterial({
  color: 0x293447,
  specular: 0x222222,
  shininess: 12
});

const materialMadera = new THREE.MeshPhongMaterial({
  color: 0x68452f,
  specular: 0x282018,
  shininess: 18
});

const materialMetal = new THREE.MeshPhongMaterial({
  color: 0x454b55,
  specular: 0x888888,
  shininess: 55
});

const materialCintaInferior = new THREE.MeshPhongMaterial({
  color: 0xd87532,
  specular: 0x55351f,
  shininess: 24
});

const materialCintaSuperior = new THREE.MeshPhongMaterial({
  color: 0xb95427,
  specular: 0x55351f,
  shininess: 24
});

//Suelo y paredes de la caseta (el frente queda abierto)
const suelo = crearCaja(20, 0.4, 9, 0, -0.2, 0, materialMadera);
suelo.receiveShadow = true;

crearCaja(20, 7, 0.3, 0, 3.5, -4.35, materialPared);
crearCaja(0.3, 7, 8.7, -9.85, 3.5, 0, materialPared);
crearCaja(0.3, 7, 8.7, 9.85, 3.5, 0, materialPared);
crearCaja(20, 0.35, 9, 0, 7.1, 0, materialMadera);

//Franja del frente arriba
crearCaja(19.4, 0.55, 0.35, 0, 6.55, 4.05, materialCintaInferior);

//Las dos cintas en escalera
const carriles = [
  {
    nombre: "inferior",
    y: 0.95,
    z: 0.8,
    material: materialCintaInferior,
    objetivos: [],
    tiempoHastaAparicion: 1.5
  },
  {
    nombre: "superior",
    y: 2.8,
    z: -0.95,
    material: materialCintaSuperior,
    objetivos: [],
    tiempoHastaAparicion: 3
  }
];

for (const carril of carriles) {
  crearCaja(17, 0.28, 1.8, 0, carril.y, carril.z, carril.material);

  crearCaja(
    16.8,
    0.04,
    1.45,
    0,
    carril.y + 0.16,
    carril.z,
    materialMetal
  );

  //Bordes metálicos de la cinta
  crearCaja(
    17,
    0.18,
    0.12,
    0,
    carril.y + 0.18,
    carril.z - 0.83,
    materialMetal
  );

  crearCaja(
    17,
    0.18,
    0.12,
    0,
    carril.y + 0.18,
    carril.z + 0.83,
    materialMetal
  );

  //Patas de madera hasta el suelo
  const altoPata = carril.y - 0.14;

  for (const x of [-7.7, 7.7]) {
    crearCaja(
      0.28,
      altoPata,
      0.28,
      x,
      altoPata / 2,
      carril.z,
      materialMadera
    );
  }
}

//Luces
const ambiente = new THREE.AmbientLight(0xffe8d0, 0.8);
scene.add(ambiente);

//Esta es la única luz que proyecta sombras
const direccional = new THREE.DirectionalLight(0xfff1dc, 2.2);
direccional.position.set(-6, 10, 8);
direccional.castShadow = true;
direccional.shadow.mapSize.set(1024, 1024);
direccional.shadow.camera.left = -12;
direccional.shadow.camera.right = 12;
direccional.shadow.camera.top = 9;
direccional.shadow.camera.bottom = -4;
direccional.shadow.camera.near = 0.5;
direccional.shadow.camera.far = 35;
direccional.shadow.bias = -0.0002;
scene.add(direccional);

const foco = new THREE.SpotLight(
  0xffd28b,
  8,
  30,
  Math.PI / 5,
  0.35,
  2
);
foco.position.set(0, 6.3, 4);
foco.target.position.set(0, 2.3, 0);
scene.add(foco);
scene.add(foco.target);

for (const x of [-6, 6]) {
  const punto = new THREE.PointLight(0xffc879, 3, 16, 2);
  punto.position.set(x, 5.2, 2.4);
  scene.add(punto);
}

//Marcador de puntos y tiempo dibujado en un canvas
let puntos = 0;
let tiempoRestante = 60;
let partidaEnMarcha = true;

const lienzoHUD = document.createElement("canvas");
lienzoHUD.width = 512;
lienzoHUD.height = 160;

const contextoHUD = lienzoHUD.getContext("2d");
const texturaHUD = new THREE.CanvasTexture(lienzoHUD);

const panelHUD = new THREE.Mesh(
  new THREE.PlaneGeometry(1.95, 0.61),
  new THREE.MeshBasicMaterial({
    map: texturaHUD,
    depthTest: false,
    depthWrite: false,
    side: THREE.DoubleSide
  })
);
panelHUD.renderOrder = 90;
camera.add(panelHUD);

//Pega el marcador a la esquina superior izquierda de la pantalla
function colocarHUD() {
  const distancia = 2.5;
  const altoVisible =
    2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * distancia;
  const anchoVisible = altoVisible * camera.aspect;

  panelHUD.position.set(
    -anchoVisible / 2 + 1.095,
    altoVisible / 2 - 0.43,
    -distancia
  );
}

//Vuelve a pintar el canvas con los puntos y el tiempo
function actualizarHUD() {
  contextoHUD.clearRect(0, 0, 512, 160);

  contextoHUD.fillStyle = "#182333";
  contextoHUD.fillRect(0, 0, 512, 160);

  contextoHUD.strokeStyle = "#ffc845";
  contextoHUD.lineWidth = 6;
  contextoHUD.strokeRect(3, 3, 506, 154);

  contextoHUD.fillStyle = "#ffffff";
  contextoHUD.font = "bold 30px sans-serif";
  contextoHUD.textBaseline = "middle";
  contextoHUD.fillText(`PUNTOS: ${puntos}`, 24, 52);

  const textoTiempo = partidaEnMarcha
    ? `TIEMPO: ${Math.ceil(tiempoRestante)} s`
    : "FIN - Pulsa R";

  contextoHUD.fillText(textoTiempo, 24, 111);
  texturaHUD.needsUpdate = true;
}

colocarHUD();
actualizarHUD();

//Retícula pegada a la cámara que sigue al ratón
const puntero = new THREE.Vector2(0, 0);
const reticula = new THREE.Group();

const materialReticula = new THREE.MeshBasicMaterial({
  color: 0x8cffd2,
  depthTest: false,
  depthWrite: false,
  side: THREE.DoubleSide
});

const aroReticula = new THREE.Mesh(
  new THREE.RingGeometry(0.022, 0.028, 24),
  materialReticula
);
aroReticula.renderOrder = 100;
reticula.add(aroReticula);

const puntoReticula = new THREE.Mesh(
  new THREE.CircleGeometry(0.004, 12),
  new THREE.MeshBasicMaterial({
    color: 0xfff08a,
    depthTest: false,
    depthWrite: false,
    side: THREE.DoubleSide
  })
);
puntoReticula.renderOrder = 101;
reticula.add(puntoReticula);

camera.add(reticula);
scene.add(camera);

//Coloca la retícula donde está el puntero dentro de la vista
function colocarReticula() {
  const distancia = 1;
  const altoVisible =
    2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * distancia;
  const anchoVisible = altoVisible * camera.aspect;

  reticula.position.set(
    (puntero.x * anchoVisible) / 2,
    (puntero.y * altoVisible) / 2,
    -distancia
  );
}

//Pasa la posición del ratón a coordenadas entre -1 y 1
function actualizarPuntero(evento) {
  const rect = renderer.domElement.getBoundingClientRect();

  puntero.x = ((evento.clientX - rect.left) / rect.width) * 2 - 1;
  puntero.y = -((evento.clientY - rect.top) / rect.height) * 2 + 1;

  colocarReticula();
}

//Parámetros del juego y geometrías compartidas por los objetivos
const X_ENTRADA = -8.2;
const X_SALIDA = 8.4;
const SEPARACION_MINIMA = 1.8;
const PROBABILIDAD_ESPECIAL = 0.2;
const PROBABILIDAD_RAPIDO = 0.25;

const geometriaSoporte = new THREE.BoxGeometry(0.14, 0.78, 0.14);
const geometriaExterior = new THREE.CircleGeometry(0.48, 32);
const geometriaInterior = new THREE.CircleGeometry(0.33, 32);
const geometriaCentro = new THREE.CircleGeometry(0.16, 32);

const materialSoporte = new THREE.MeshPhongMaterial({ color: 0x383838 });

const materialExterior = new THREE.MeshPhongMaterial({ color: 0xd93636 });
const materialInterior = new THREE.MeshPhongMaterial({ color: 0xffffff });
const materialCentro = new THREE.MeshPhongMaterial({ color: 0xffcc33 });

const materialExteriorEspecial = new THREE.MeshPhongMaterial({
  color: 0xffc928,
  emissive: 0x553700,
  shininess: 70
});

const materialInteriorEspecial = new THREE.MeshPhongMaterial({
  color: 0x38d9ff,
  emissive: 0x063040,
  shininess: 55
});

const materialCentroEspecial = new THREE.MeshPhongMaterial({
  color: 0xff4de1,
  emissive: 0x40103a,
  shininess: 70
});

function aleatorio(minimo, maximo) {
  return minimo + Math.random() * (maximo - minimo);
}

//Crea un objetivo nuevo al principio de la cinta
function crearObjetivo(carril) {
  const grupo = new THREE.Group();
  const esEspecial = Math.random() < PROBABILIDAD_ESPECIAL;
  const esRapido = Math.random() < PROBABILIDAD_RAPIDO;

  const estado = {
    carril,
    grupo,
    piezas: [],
    x: X_ENTRADA,
    velocidad: esRapido
      ? aleatorio(3.8, 5.2)
      : aleatorio(1.2, 2.8),
    esEspecial,
    esRapido,
    puntos: esEspecial ? 50 : 10,
    activo: true,
    cayendo: false,
    ocupaCarril: true,
    tweenCaida: null
  };

  grupo.position.set(
    X_ENTRADA,
    carril.y + 0.95,
    carril.z + 0.55
  );

  //Los especiales son más pequeños
  if (esEspecial) {
    grupo.scale.setScalar(0.72);
  }

  const soporte = new THREE.Mesh(geometriaSoporte, materialSoporte);
  soporte.position.y = -0.46;
  soporte.castShadow = true;
  soporte.receiveShadow = true;
  grupo.add(soporte);

  function añadirDisco(geometria, material, z) {
    const disco = new THREE.Mesh(geometria, material);
    disco.position.z = z;
    disco.castShadow = true;
    disco.receiveShadow = true;
    grupo.add(disco);
    estado.piezas.push(disco);
  }

  if (esEspecial) {
    añadirDisco(geometriaExterior, materialExteriorEspecial, 0.09);
    añadirDisco(geometriaInterior, materialInteriorEspecial, 0.10);
    añadirDisco(geometriaCentro, materialCentroEspecial, 0.11);
  } else {
    añadirDisco(geometriaExterior, materialExterior, 0.09);
    añadirDisco(geometriaInterior, materialInterior, 0.10);
    añadirDisco(geometriaCentro, materialCentro, 0.11);
  }

  scene.add(grupo);
  carril.objetivos.push(estado);
}

function retirarObjetivo(objetivo) {
  objetivo.activo = false;
  objetivo.ocupaCarril = false;
  scene.remove(objetivo.grupo);
}

//Comprueba que no hay ningún objetivo pegado a la entrada
function entradaLibre(carril) {
  for (const objetivo of carril.objetivos) {
    if (
      objetivo.ocupaCarril &&
      objetivo.x < X_ENTRADA + SEPARACION_MINIMA
    ) {
      return false;
    }
  }

  return true;
}

//Genera y mueve los objetivos de cada cinta
function actualizarObjetivos(delta) {
  if (!partidaEnMarcha) return;

  for (const carril of carriles) {
    carril.tiempoHastaAparicion -= delta;

    if (carril.tiempoHastaAparicion <= 0) {
      if (entradaLibre(carril)) {
        crearObjetivo(carril);
        carril.tiempoHastaAparicion = aleatorio(3.5, 5.5);
      } else {
        carril.tiempoHastaAparicion = 0.4;
      }
    }

    const ordenados = carril.objetivos
      .filter((objetivo) => objetivo.ocupaCarril)
      .sort((a, b) => b.x - a.x);

    //Se mueven de delante hacia atrás para que no se adelanten entre ellos
    for (let i = 0; i < ordenados.length; i++) {
      const objetivo = ordenados[i];

      if (objetivo.cayendo) continue;

      let nuevoX = objetivo.x + objetivo.velocidad * delta;

      if (i > 0) {
        const objetivoDeDelante = ordenados[i - 1];

        if (objetivoDeDelante.ocupaCarril) {
          nuevoX = Math.min(
            nuevoX,
            objetivoDeDelante.x - SEPARACION_MINIMA
          );
        }
      }

      if (nuevoX > X_SALIDA) {
        retirarObjetivo(objetivo);
      } else {
        objetivo.x = nuevoX;
        objetivo.grupo.position.x = nuevoX;
      }
    }

    carril.objetivos = carril.objetivos.filter(
      (objetivo) => objetivo.ocupaCarril
    );
  }
}

//Disparos con tiempo de espera entre uno y otro
const proyectiles = [];
const raycaster = new THREE.Raycaster();
const COOLDOWN_DISPARO = 450;
let ultimoDisparo = -Infinity;

function retirarProyectil(indice) {
  const proyectil = proyectiles[indice];

  scene.remove(proyectil.malla);
  proyectil.malla.geometry.dispose();
  proyectil.malla.material.dispose();

  proyectiles.splice(indice, 1);
}

//Suma los puntos y tumba el objetivo con una animación tween
function derribarObjetivo(objetivo) {
  if (!partidaEnMarcha || !objetivo.activo || objetivo.cayendo) return;

  objetivo.cayendo = true;

  puntos += objetivo.puntos;
  actualizarHUD();

  const pose = {
    giro: objetivo.grupo.rotation.x,
    altura: objetivo.grupo.position.y
  };

  objetivo.tweenCaida = new TWEEN.Tween(pose)
    .to(
      {
        giro: -Math.PI / 2,
        altura: pose.altura - 0.35
      },
      300
    )
    .easing(TWEEN.Easing.Cubic.Out)
    .onUpdate(() => {
      objetivo.grupo.rotation.x = pose.giro;
      objetivo.grupo.position.y = pose.altura;

      //Cuando ya está inclinado deja libre su hueco en la cinta
      if (pose.giro < -0.55) {
        objetivo.ocupaCarril = false;
      }
    })
    .onComplete(() => {
      retirarObjetivo(objetivo);
    })
    .start();
}

//Lanza una bala desde la cámara hacia donde apunta el puntero
function disparar(evento) {
  if (!partidaEnMarcha) return;

  const ahora = performance.now();

  if (ahora - ultimoDisparo < COOLDOWN_DISPARO) return;
  ultimoDisparo = ahora;

  actualizarPuntero(evento);
  raycaster.setFromCamera(puntero, camera);

  const direccion = raycaster.ray.direction.clone();
  const origen = raycaster.ray.origin
    .clone()
    .addScaledVector(direccion, 0.75);

  const mallaBala = new THREE.Mesh(
    new THREE.SphereGeometry(0.055, 10, 8),
    new THREE.MeshPhongMaterial({
      color: 0xffd84d,
      emissive: 0x593000,
      shininess: 80
    })
  );

  mallaBala.position.copy(origen);
  scene.add(mallaBala);

  proyectiles.push({
    malla: mallaBala,
    velocidad: direccion.multiplyScalar(38),
    distancia: 0
  });
}

//Mueve las balas y mira si han tocado algún objetivo
function actualizarProyectiles(delta) {
  for (let i = proyectiles.length - 1; i >= 0; i--) {
    const proyectil = proyectiles[i];
    const inicio = proyectil.malla.position.clone();
    const final = inicio
      .clone()
      .addScaledVector(proyectil.velocidad, delta);

    //Se comprueba el tramo recorrido y no solo la posición final
    //así la bala no atraviesa un objetivo si va muy rápida
    const segmento = final.clone().sub(inicio);
    const longitudCuadrada = segmento.lengthSq();

    let mejorObjetivo = null;
    let mejorPunto = null;
    let mejorParametro = Infinity;

    for (const carril of carriles) {
      for (const objetivo of carril.objetivos) {
        if (!objetivo.activo || objetivo.cayendo) continue;

        const centro = new THREE.Vector3(
          objetivo.grupo.position.x,
          objetivo.grupo.position.y,
          objetivo.grupo.position.z + 0.1
        );

        const haciaCentro = centro.clone().sub(inicio);
        let parametro = haciaCentro.dot(segmento) / longitudCuadrada;
        parametro = THREE.MathUtils.clamp(parametro, 0, 1);

        const puntoCercano = inicio
          .clone()
          .addScaledVector(segmento, parametro);

        const radioImpacto = objetivo.esEspecial ? 0.42 : 0.53;

        if (
          puntoCercano.distanceToSquared(centro) <
            radioImpacto * radioImpacto &&
          parametro < mejorParametro
        ) {
          mejorObjetivo = objetivo;
          mejorPunto = puntoCercano;
          mejorParametro = parametro;
        }
      }
    }

    if (mejorObjetivo) {
      proyectil.malla.position.copy(mejorPunto);
      derribarObjetivo(mejorObjetivo);
      retirarProyectil(i);
      continue;
    }

    proyectil.malla.position.copy(final);
    proyectil.distancia += proyectil.velocidad.length() * delta;

    if (proyectil.distancia > 38) {
      retirarProyectil(i);
    }
  }
}

renderer.domElement.addEventListener("pointermove", actualizarPuntero);
renderer.domElement.addEventListener("pointerdown", disparar);

//Fin de la partida limpiando objetivos y balas
function terminarPartida() {
  if (!partidaEnMarcha) return;

  partidaEnMarcha = false;

  for (const carril of carriles) {
    for (const objetivo of carril.objetivos) {
      objetivo.activo = false;
      objetivo.ocupaCarril = false;

      if (objetivo.tweenCaida) {
        objetivo.tweenCaida.stop();
      }

      scene.remove(objetivo.grupo);
    }

    carril.objetivos = [];
  }

  for (let i = proyectiles.length - 1; i >= 0; i--) {
    retirarProyectil(i);
  }

  actualizarHUD();
}

//Resta tiempo y repinta el marcador solo cuando cambia el segundo
function actualizarTemporizador(delta) {
  if (!partidaEnMarcha) return;

  const segundoAnterior = Math.ceil(tiempoRestante);
  tiempoRestante = Math.max(0, tiempoRestante - delta);

  if (Math.ceil(tiempoRestante) !== segundoAnterior) {
    actualizarHUD();
  }

  if (tiempoRestante <= 0) {
    terminarPartida();
  }
}

//Con R se reinicia la partida (recarga la página)
window.addEventListener("keydown", (evento) => {
  if (evento.key.toLowerCase() === "r" && !partidaEnMarcha) {
    window.location.reload();
  }
});

//Ajusta cámara y renderer al tamaño de la ventana
function redimensionar() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  colocarHUD();
  colocarReticula();
}

window.addEventListener("resize", redimensionar);

const relojMovimiento = new THREE.Clock();

//Bucle principal
function animar(tiempo) {
  requestAnimationFrame(animar);

  const delta = Math.min(relojMovimiento.getDelta(), 0.05);

  actualizarObjetivos(delta);
  actualizarProyectiles(delta);
  actualizarTemporizador(delta);
  TWEEN.update(tiempo);

  renderer.render(scene, camera);
}

requestAnimationFrame(animar);