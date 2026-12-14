import { obtenirConfig, obtenirLaberint } from "./api.js";
import { actualitzarHud } from "./hud.js";
import { MIDA_CASELLA, comptarPunts, crearMapa, dibuixarLaberint } from "./laberint.js";
import { crearJugador, dibuixarJugador, establirDireccio, moureJugador } from "./jugador.js";
import { ESTAT_FANTASMA, actualitzarModeGlobal, actualitzarTempsEspantat, crearFantasmes, dibuixarFantasmes, espantarFantasmes, menjarFantasma, moureFantasmes, reiniciarFantasmes, sincronitzarModeFantasmes, trobarPosicionsFantasmes } from "./fantasma.js";

const canvas = document.getElementById("joc");
const ctx = canvas.getContext("2d");
const botoComencar = document.getElementById("btn-comencar");
const botoPausa = document.getElementById("btn-pausa");
const botoReiniciar = document.getElementById("btn-reiniciar");

const estatPartida = {
  PREPARADA: "PREPARADA",
  EN_CURS: "EN_CURS",
  PAUSA: "PAUSA",
  NIVELL_SUPERAT: "NIVELL_SUPERAT",
  GAME_OVER: "GAME_OVER",
  VICTORIA: "VICTORIA",
};

let config = null;
let mapa = [];
let estat = estatPartida.PREPARADA;
let punts = 0;
let vides = 3;
let nivell = 1;
let ultimTemps = 0;
let jugador = null;
let fantasmes = [];
let modeGlobal = "DISPERSIO";
let tempsMode = 0;
let posicioInicialJugador = { fila: 1, columna: 1 };
let tempsNivellSuperat = 0;
let estatAbansPausa = estatPartida.EN_CURS;
let canviantNivell = false;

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
    actualitzarHud(punts, vides, nivell);
    if (comptarPunts(mapa) === 0) {
      estat = estatPartida.NIVELL_SUPERAT;
      tempsNivellSuperat = 0;
    }
  } else if (casella === "o") {
    mapa[jugador.fila][jugador.columna] = " ";
    punts += config.punts_pindola;
    espantarFantasmes(fantasmes, config.durada_espantat);
    actualitzarHud(punts, vides, nivell);
    if (comptarPunts(mapa) === 0) {
      estat = estatPartida.NIVELL_SUPERAT;
      tempsNivellSuperat = 0;
    }
  }
}

function reiniciarPosicions() {
  jugador.fila = posicioInicialJugador.fila;
  jugador.columna = posicioInicialJugador.columna;
  jugador.x = jugador.columna * MIDA_CASELLA + MIDA_CASELLA / 2;
  jugador.y = jugador.fila * MIDA_CASELLA + MIDA_CASELLA / 2;
  jugador.direccio = null;
  jugador.direccioSeguent = null;
  reiniciarFantasmes(fantasmes);
  modeGlobal = "DISPERSIO";
  tempsMode = 0;
}

function comprovarCollisions() {
  for (const fantasma of fantasmes) {
    if (fantasma.estat === ESTAT_FANTASMA.A_CASA || fantasma.estat === ESTAT_FANTASMA.TORNANT_A_CASA) {
      continue;
    }
    if (fantasma.fila === jugador.fila && fantasma.columna === jugador.columna) {
      if (fantasma.estat === ESTAT_FANTASMA.ESPANTAT) {
        punts += menjarFantasma(fantasma);
        actualitzarHud(punts, vides, nivell);
        return;
      }
      vides -= 1;
      actualitzarHud(punts, vides, nivell);
      if (vides <= 0) {
        estat = estatPartida.GAME_OVER;
      } else {
        reiniciarPosicions();
      }
      return;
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
  if (estat === estatPartida.PAUSA) {
    dibuixarMissatge("PAUSA", false);
  } else if (estat === estatPartida.GAME_OVER) {
    dibuixarMissatge("GAME OVER", true);
  } else if (estat === estatPartida.VICTORIA) {
    dibuixarMissatge("HAS GUANYAT!", true);
  } else if (estat === estatPartida.NIVELL_SUPERAT) {
    dibuixarMissatge("NIVELL SUPERAT!", false);
  }
}

function dibuixarMissatge(text, ambPuntuacio) {
  ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
  ctx.fillRect(0, canvas.height / 2 - 55, canvas.width, 110);
  ctx.fillStyle = "#ffd60a";
  ctx.font = "bold 36px Arial";
  ctx.textAlign = "center";
  ctx.fillText(text, canvas.width / 2, canvas.height / 2);
  if (ambPuntuacio) {
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 20px Arial";
    ctx.fillText(`Puntuació final: ${punts}`, canvas.width / 2, canvas.height / 2 + 34);
  }
}

async function passarNivell() {
  // Evita cridar-la a cada fotograma mentre es carrega el nivell (només un +1 per nivell superat).
  if (canviantNivell) {
    return;
  }
  canviantNivell = true;
  nivell += 1;
  await iniciarNivell(false);
  estat = estatPartida.EN_CURS;
  canviantNivell = false;
}

function actualitzar(delta) {
  if (estat === estatPartida.PAUSA) {
    return;
  }
  if (estat === estatPartida.NIVELL_SUPERAT) {
    tempsNivellSuperat += delta;
    if (tempsNivellSuperat >= 2) {
      passarNivell();
    }
    return;
  }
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
  actualitzarTempsEspantat(fantasmes, delta, modeGlobal);
  moureFantasmes(fantasmes, mapa, delta, modeGlobal, jugador, config);
  comprovarCollisions();
}

function bucle(temps) {
  const delta = Math.min((temps - ultimTemps) / 1000, 0.05);
  ultimTemps = temps;
  actualitzar(delta);
  dibuixar();
  requestAnimationFrame(bucle);
}

async function iniciarNivell(reiniciarMarcador) {
  const dadesLaberint = await obtenirLaberint();
  config = await obtenirConfig(nivell);
  mapa = crearMapa(dadesLaberint.files);
  canvas.width = dadesLaberint.amplada * MIDA_CASELLA;
  canvas.height = dadesLaberint.alcada * MIDA_CASELLA;
  const posicio = trobarJugador(mapa);
  posicioInicialJugador = { fila: posicio.fila, columna: posicio.columna };
  const posicionsFantasmes = trobarPosicionsFantasmes(mapa);
  jugador = crearJugador(posicio.fila, posicio.columna, config.velocitat_jugador);
  fantasmes = crearFantasmes(posicionsFantasmes, config.velocitat_fantasma);
  modeGlobal = "DISPERSIO";
  tempsMode = 0;
  if (reiniciarMarcador) {
    punts = 0;
    vides = config.vides_inicials;
  }
  estat = estatPartida.PREPARADA;
  comptarPunts(mapa);
  actualitzarHud(punts, vides, nivell);
  dibuixar();
}

async function iniciar() {
  await iniciarNivell(true);
  requestAnimationFrame((temps) => {
    ultimTemps = temps;
    requestAnimationFrame(bucle);
  });
}

function alternarPausa() {
  if (estat === estatPartida.EN_CURS) {
    estatAbansPausa = estatPartida.EN_CURS;
    estat = estatPartida.PAUSA;
  } else if (estat === estatPartida.PAUSA) {
    estat = estatAbansPausa;
  }
}

function reiniciarPartida() {
  nivell = 1;
  punts = 0;
  vides = 3;
  estat = estatPartida.PREPARADA;
  iniciarNivell(true);
}

document.addEventListener("keydown", (event) => {
  if (event.key === "p" || event.key === "P") {
    alternarPausa();
    return;
  }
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

botoPausa.addEventListener("click", alternarPausa);
botoReiniciar.addEventListener("click", reiniciarPartida);

iniciar();