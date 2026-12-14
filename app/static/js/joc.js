import { obtenirConfig, obtenirLaberint } from "./api.js";
import { MIDA_CASELLA, comptarPunts, crearMapa, dibuixarLaberint } from "./laberint.js";

const canvas = document.getElementById("joc");
const ctx = canvas.getContext("2d");
const botoComencar = document.getElementById("btn-comencar");
const textPunts = document.getElementById("punts");
const textVides = document.getElementById("vides");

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

function actualitzarCapcalera() {
  textPunts.textContent = `PUNTS: ${punts}`;
  textVides.textContent = `VIDES: ${vides}`;
}

function dibuixar() {
  if (mapa.length === 0) {
    return;
  }
  dibuixarLaberint(ctx, mapa);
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
  if (estat !== estatPartida.EN_CURS) {
    return;
  }
}

function bucle(temps) {
  const delta = (temps - ultimTemps) / 1000;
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
  punts = 0;
  vides = config.vides_inicials;
  estat = estatPartida.PREPARADA;
  comptarPunts(mapa);
  actualitzarCapcalera();
  dibuixar();
  requestAnimationFrame((temps) => {
    ultimTemps = temps;
    requestAnimationFrame(bucle);
  });
}

botoComencar.addEventListener("click", () => {
  if (estat === estatPartida.PREPARADA) {
    estat = estatPartida.EN_CURS;
  }
});

iniciar();
