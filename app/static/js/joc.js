import { obtenirConfig, obtenirLaberint } from "./api.js";
import { actualitzarHud } from "./hud.js";
import { MIDA_CASELLA, comptarPunts, crearMapa, dibuixarLaberint } from "./laberint.js";
import { crearJugador, dibuixarJugador, establirDireccio, moureJugador } from "./jugador.js";
import { actualitzarModeGlobal, crearFantasmes, dibuixarFantasmes, moureFantasmes, sincronitzarModeFantasmes, trobarPosicionsFantasmes } from "./fantasma.js";

const canvas = document.getElementById("joc");
const ctx = canvas.getContext("2d");
const botoComencar = document.getElementById("btn-comencar");

const estatPartida = {
  PREPARADA: "PREPARADA",
  EN_CURS: "EN_CURS",
  GAME_OVER: "GAME_OVER",
  VICTORIA: "VICTORIA",
};

let config = null;
let mapa = [];
let estat = estatPartida.PREPARADA;
let punts = 0;
let vides = 3;
let ultimTemps = 0;
let jugador = null;
let fantasmes = [];
let modeGlobal = "DISPERSIO";
let tempsMode = 0;

function trobarJugador(mapaActual) {
  for (let fila = 0; fila < mapaActual.length; fila += 1) {
    for (let columna = 0; columna < mapaActual[fila].length; columna += 1) {
      if (mapaActual[fila][columna] === "P") {
        mapaActual[fila][columna] = " ";
        return { fila, columna };
      }
    }
  }
  return { fila: 1, columna: 1 };
}

function menjarPunt() {
  const casella = mapa[jugador.fila][jugador.columna];
  if (casella === ".") {
    mapa[jugador.fila][jugador.columna] = " ";
    punts += config.punts_punt;
    actualitzarHud(punts, vides);
    if (comptarPunts(mapa) === 0) {
      estat = estatPartida.VICTORIA;
    }
  }
}

function dibuixar() {
  if (mapa.length === 0) {
    return;
  }
  dibuixarLaberint(ctx, mapa);
  dibuixarFantasmes(ctx, fantasmes);
  if (jugador) {
    dibuixarJugador(ctx, jugador);
  }
  if (estat === estatPartida.GAME_OVER) {
    dibuixarMissatge("GAME OVER");
  } else if (estat === estatPartida.VICTORIA) {
    dibuixarMissatge("HAS GUANYAT!");
  }
}

function dibuixarMissatge(text) {
  ctx.fillStyle = "rgba(0, 0, 0, 0.65)";
  ctx.fillRect(0, canvas.height / 2 - 40, canvas.width, 80);
  ctx.fillStyle = "#ffd60a";
  ctx.font = "bold 36px Arial";
  ctx.textAlign = "center";
  ctx.fillText(text, canvas.width / 2, canvas.height / 2 + 10);
}

function actualitzar(delta) {
  if (estat !== estatPartida.EN_CURS || !jugador) {
    return;
  }
  moureJugador(jugador, mapa, delta);
  menjarPunt();
  tempsMode += delta;
  const canvi = actualitzarModeGlobal(modeGlobal, tempsMode, config);
  if (canvi.canviat) {
    modeGlobal = canvi.modeGlobal;
    tempsMode = canvi.tempsMode;
    sincronitzarModeFantasmes(fantasmes, modeGlobal);
  } else {
    tempsMode = canvi.tempsMode;
  }
  moureFantasmes(fantasmes, mapa, delta, modeGlobal, jugador, config);
}

function bucle(temps) {
  const delta = Math.min((temps - ultimTemps) / 1000, 0.05);
  ultimTemps = temps;
  actualitzar(delta);
  dibuixar();
  requestAnimationFrame(bucle);
}

async function iniciar() {
  const dadesLaberint = await obtenirLaberint();
  config = await obtenirConfig();
  mapa = crearMapa(dadesLaberint.files);
  canvas.width = dadesLaberint.amplada * MIDA_CASELLA;
  canvas.height = dadesLaberint.alcada * MIDA_CASELLA;
  const posicio = trobarJugador(mapa);
  const posicionsFantasmes = trobarPosicionsFantasmes(mapa);
  jugador = crearJugador(posicio.fila, posicio.columna, config.velocitat_jugador);
  fantasmes = crearFantasmes(posicionsFantasmes, config.velocitat_fantasma);
  modeGlobal = "DISPERSIO";
  tempsMode = 0;
  punts = 0;
  vides = config.vides_inicials;
  estat = estatPartida.PREPARADA;
  comptarPunts(mapa);
  actualitzarHud(punts, vides);
  dibuixar();
  requestAnimationFrame((temps) => {
    ultimTemps = temps;
    requestAnimationFrame(bucle);
  });
}

document.addEventListener("keydown", (event) => {
  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(event.key)) {
    event.preventDefault();
    if (jugador && estat === estatPartida.EN_CURS) {
      establirDireccio(jugador, event.key);
    }
  }
});

botoComencar.addEventListener("click", () => {
  if (estat === estatPartida.PREPARADA) {
    estat = estatPartida.EN_CURS;
  }
});

iniciar();
