import { MIDA_CASELLA } from "./laberint.js";

const DIRECCIONS = {
  amunt: { fila: -1, columna: 0 },
  avall: { fila: 1, columna: 0 },
  esquerra: { fila: 0, columna: -1 },
  dreta: { fila: 0, columna: 1 },
};
const ORDRE_DIRECCIONS = ["amunt", "esquerra", "avall", "dreta"];
const OPOSADA = { amunt: "avall", avall: "amunt", esquerra: "dreta", dreta: "esquerra" };

export const ESTAT_FANTASMA = {
  A_CASA: "A_CASA",
  DISPERSIO: "DISPERSIO",
  PERSECUCIO: "PERSECUCIO",
  ESPANTAT: "ESPANTAT",
  TORNANT_A_CASA: "TORNANT_A_CASA",
};

export const SUBESTAT_ESPANTAT = {
  BLAU: "BLAU",
  PARPELLEJANT: "PARPELLEJANT",
};

// Comptador compartit dels fantasmes menjats amb la mateixa píndola (RF-20).
let fantasmesMenjatsPindola = 0;

// Camí més curt fins a l'entrada de la casa (casella just a sobre de la porta), per a TORNANT_A_CASA (RF-21).
let camiCasa = { mapa: null, entrada: null, distancies: null };

function calcularCamiCasa(mapa) {
  let entrada = null;
  for (let fila = 0; fila < mapa.length && !entrada; fila += 1) {
    const columna = mapa[fila].indexOf("-");
    if (columna !== -1) {
      entrada = { fila: fila - 1, columna };
    }
  }
  const distancies = mapa.map((fila) => fila.map(() => Infinity));
  if (entrada) {
    const cua = [entrada];
    distancies[entrada.fila][entrada.columna] = 0;
    while (cua.length > 0) {
      const actual = cua.shift();
      for (const nom of ORDRE_DIRECCIONS) {
        const dir = DIRECCIONS[nom];
        const nf = actual.fila + dir.fila;
        const nc = actual.columna + dir.columna;
        if (nf < 0 || nf >= mapa.length || nc < 0 || nc >= mapa[0].length) continue;
        if (mapa[nf][nc] === "#" || mapa[nf][nc] === "-") continue;
        if (distancies[nf][nc] !== Infinity) continue;
        distancies[nf][nc] = distancies[actual.fila][actual.columna] + 1;
        cua.push({ fila: nf, columna: nc });
      }
    }
  }
  camiCasa = { mapa, entrada, distancies };
}

function centreCasella(fila, columna) {
  return {
    x: columna * MIDA_CASELLA + MIDA_CASELLA / 2,
    y: fila * MIDA_CASELLA + MIDA_CASELLA / 2,
  };
}

export function trobarPosicionsFantasmes(mapa) {
  const posicions = [];
  for (let fila = 0; fila < mapa.length; fila += 1) {
    for (let columna = 0; columna < mapa[fila].length; columna += 1) {
      if (mapa[fila][columna] === "F") {
        posicions.push({ fila, columna });
        mapa[fila][columna] = " ";
      }
    }
  }
  return posicions;
}

export function crearFantasmes(posicions, velocitat) {
  const definicions = [
    { nom: "vermell", color: "#ff3b30", cantonada: { fila: 1, columna: 17 }, tempsSortida: 0 },
    { nom: "rosa", color: "#ff9ecf", cantonada: { fila: 1, columna: 1 }, tempsSortida: 3 },
    { nom: "blau", color: "#40c9ff", cantonada: { fila: 19, columna: 17 }, tempsSortida: 6 },
    { nom: "taronja", color: "#ff9f1c", cantonada: { fila: 19, columna: 1 }, tempsSortida: 9 },
  ];
  return definicions.map((def, index) => {
    const pos = posicions[index] || posicions[0] || { fila: 9, columna: 9 };
    const centre = centreCasella(pos.fila, pos.columna);
    return {
      ...def,
      fila: pos.fila,
      columna: pos.columna,
      x: centre.x,
      y: centre.y,
      filaInicial: pos.fila,
      columnaInicial: pos.columna,
      direccio: "esquerra",
      estat: ESTAT_FANTASMA.A_CASA,
      velocitatBase: velocitat,
      tempsSortidaRestant: def.tempsSortida,
      tempsEspantatRestant: 0,
      subestatEspantat: SUBESTAT_ESPANTAT.BLAU,
      parpelleig: 0,
      comptadorMenjats: 0,
    };
  });
}

export function reiniciarFantasmes(fantasmes) {
  for (const fantasma of fantasmes) {
    const centre = centreCasella(fantasma.filaInicial, fantasma.columnaInicial);
    fantasma.fila = fantasma.filaInicial;
    fantasma.columna = fantasma.columnaInicial;
    fantasma.x = centre.x;
    fantasma.y = centre.y;
    fantasma.direccio = "esquerra";
    fantasma.estat = ESTAT_FANTASMA.A_CASA;
    fantasma.tempsSortidaRestant = fantasma.tempsSortida;
    fantasma.tempsEspantatRestant = 0;
    fantasma.subestatEspantat = SUBESTAT_ESPANTAT.BLAU;
    fantasma.comptadorMenjats = 0;
  }
  fantasmesMenjatsPindola = 0;
}

export function espantarFantasmes(fantasmes, durada, invertir = true) {
  fantasmesMenjatsPindola = 0;
  for (const fantasma of fantasmes) {
    if (fantasma.estat === ESTAT_FANTASMA.ESPANTAT) {
      // ESPANTAT --> ESPANTAT: una altra píndola reinicia el temps (diagrama 3.1).
      fantasma.tempsEspantatRestant = durada;
      fantasma.subestatEspantat = SUBESTAT_ESPANTAT.BLAU;
      continue;
    }
    if (fantasma.estat !== ESTAT_FANTASMA.DISPERSIO && fantasma.estat !== ESTAT_FANTASMA.PERSECUCIO) {
      continue;
    }
    fantasma.estat = ESTAT_FANTASMA.ESPANTAT;
    fantasma.tempsEspantatRestant = durada;
    fantasma.subestatEspantat = SUBESTAT_ESPANTAT.BLAU;
    fantasma.parpelleig = 0;
    fantasma.comptadorMenjats = 0;
    if (invertir) {
      fantasma.direccio = OPOSADA[fantasma.direccio] || fantasma.direccio;
    }
  }
}

export function actualitzarTempsEspantat(fantasmes, delta, modeGlobal) {
  for (const fantasma of fantasmes) {
    if (fantasma.estat !== ESTAT_FANTASMA.ESPANTAT) {
      continue;
    }
    fantasma.tempsEspantatRestant = Math.max(0, fantasma.tempsEspantatRestant - delta);
    fantasma.parpelleig += delta;
    if (fantasma.tempsEspantatRestant <= 2) {
      fantasma.subestatEspantat = SUBESTAT_ESPANTAT.PARPELLEJANT;
    }
    if (fantasma.tempsEspantatRestant <= 0) {
      fantasma.estat = modeGlobal === "PERSECUCIO" ? ESTAT_FANTASMA.PERSECUCIO : ESTAT_FANTASMA.DISPERSIO;
      fantasma.subestatEspantat = SUBESTAT_ESPANTAT.BLAU;
    }
  }
}

function esBlocada(mapa, fila, columna, potUsarPorta) {
  if (fila < 0 || fila >= mapa.length || columna < 0 || columna >= mapa[0].length) {
    return true;
  }
  const simbol = mapa[fila][columna];
  if (simbol === "#") return true;
  if (simbol === "-" && !potUsarPorta) return true;
  return false;
}

function alCentre(fantasma) {
  const centre = centreCasella(fantasma.fila, fantasma.columna);
  return Math.abs(fantasma.x - centre.x) < 1 && Math.abs(fantasma.y - centre.y) < 1;
}

function centrar(fantasma) {
  const centre = centreCasella(fantasma.fila, fantasma.columna);
  fantasma.x = centre.x;
  fantasma.y = centre.y;
}

function direccionsPossibles(mapa, fantasma) {
  const potUsarPorta = fantasma.estat === ESTAT_FANTASMA.A_CASA || fantasma.estat === ESTAT_FANTASMA.TORNANT_A_CASA;
  return ORDRE_DIRECCIONS.filter((nom) => {
    const dir = DIRECCIONS[nom];
    return !esBlocada(mapa, fantasma.fila + dir.fila, fantasma.columna + dir.columna, potUsarPorta);
  });
}

function distanciaQuadrada(filaA, columnaA, filaB, columnaB) {
  const df = filaA - filaB;
  const dc = columnaA - columnaB;
  return df * df + dc * dc;
}

function escollirDireccio(mapa, fantasma, objectiu) {
  let opcions = direccionsPossibles(mapa, fantasma);
  if (opcions.length === 0) {
    return fantasma.direccio;
  }
  if (fantasma.estat === ESTAT_FANTASMA.ESPANTAT || objectiu === null) {
    return opcions[Math.floor(Math.random() * opcions.length)];
  }
  if (fantasma.estat === ESTAT_FANTASMA.TORNANT_A_CASA && camiCasa.distancies) {
    let millorCami = opcions[0];
    let millorDistCami = Infinity;
    for (const nom of opcions) {
      const dir = DIRECCIONS[nom];
      const d = camiCasa.distancies[fantasma.fila + dir.fila]?.[fantasma.columna + dir.columna] ?? Infinity;
      if (d < millorDistCami) {
        millorDistCami = d;
        millorCami = nom;
      }
    }
    return millorCami;
  }
  if (opcions.length > 1 && fantasma.direccio) {
    const senseEnrere = opcions.filter((nom) => nom !== OPOSADA[fantasma.direccio]);
    if (senseEnrere.length > 0) {
      opcions = senseEnrere;
    }
  }
  let millor = opcions[0];
  let millorDist = Infinity;
  for (const nom of opcions) {
    const dir = DIRECCIONS[nom];
    const nf = fantasma.fila + dir.fila;
    const nc = fantasma.columna + dir.columna;
    const d = distanciaQuadrada(nf, nc, objectiu.fila, objectiu.columna);
    if (d < millorDist) {
      millorDist = d;
      millor = nom;
    }
  }
  return millor;
}

function objectiuFantasma(fantasma, modeGlobal, jugador) {
  if (fantasma.estat === ESTAT_FANTASMA.TORNANT_A_CASA) {
    return camiCasa.entrada || { fila: fantasma.filaInicial, columna: fantasma.columnaInicial };
  }
  if (fantasma.estat === ESTAT_FANTASMA.DISPERSIO || fantasma.estat === ESTAT_FANTASMA.A_CASA) {
    return fantasma.cantonada;
  }
  if (fantasma.estat !== ESTAT_FANTASMA.PERSECUCIO) {
    return fantasma.cantonada;
  }

  const posicioJugador = { fila: jugador.fila, columna: jugador.columna };
  if (fantasma.nom === "vermell") {
    return posicioJugador;
  }
  if (fantasma.nom === "rosa") {
    const direccio = jugador.direccio;
    const desplaçaments = {
      ArrowUp: { fila: -4, columna: 0 },
      ArrowDown: { fila: 4, columna: 0 },
      ArrowLeft: { fila: 0, columna: -4 },
      ArrowRight: { fila: 0, columna: 4 },
    };
    const desplaçament = direccio ? desplaçaments[direccio] : { fila: 0, columna: 0 };
    return { fila: jugador.fila + desplaçament.fila, columna: jugador.columna + desplaçament.columna };
  }
  if (fantasma.nom === "blau") {
    return null;
  }
  if (fantasma.nom === "taronja") {
    const distanciaA = Math.abs(jugador.fila - fantasma.fila) + Math.abs(jugador.columna - fantasma.columna);
    return distanciaA > 8 ? posicioJugador : fantasma.cantonada;
  }
  return posicioJugador;
}

export function actualitzarModeGlobal(modeGlobal, tempsMode, config) {
  let nouMode = modeGlobal;
  let nouTemps = tempsMode;
  if (modeGlobal === "DISPERSIO" && tempsMode >= config.durada_dispersio) {
    nouMode = "PERSECUCIO";
    nouTemps = 0;
  } else if (modeGlobal === "PERSECUCIO" && tempsMode >= config.durada_persecucio) {
    nouMode = "DISPERSIO";
    nouTemps = 0;
  }
  return { modeGlobal: nouMode, tempsMode: nouTemps, canviat: nouMode !== modeGlobal };
}

export function moureFantasmes(fantasmes, mapa, delta, modeGlobal, jugador, config) {
  if (camiCasa.mapa !== mapa) {
    calcularCamiCasa(mapa);
  }
  for (const fantasma of fantasmes) {
    if (fantasma.estat === ESTAT_FANTASMA.A_CASA) {
      fantasma.tempsSortidaRestant -= delta;
      if (fantasma.tempsSortidaRestant <= 0) {
        fantasma.estat = modeGlobal === "PERSECUCIO" ? ESTAT_FANTASMA.PERSECUCIO : ESTAT_FANTASMA.DISPERSIO;
        fantasma.fila = fantasma.filaInicial - 2;
        fantasma.columna = fantasma.columnaInicial;
        centrar(fantasma);
        fantasma.direccio = "esquerra";
      }
      continue;
    }

    if (alCentre(fantasma)) {
      centrar(fantasma);
      const objectiu = objectiuFantasma(fantasma, modeGlobal, jugador);
      fantasma.direccio = escollirDireccio(mapa, fantasma, objectiu);
    }

    const entrada = camiCasa.entrada;
    if (fantasma.estat === ESTAT_FANTASMA.TORNANT_A_CASA && entrada && fantasma.fila === entrada.fila && fantasma.columna === entrada.columna) {
      // Arribada a la casa: entra a la seva posició inicial i torna a sortir (RF-21).
      fantasma.estat = ESTAT_FANTASMA.A_CASA;
      fantasma.tempsSortidaRestant = 0;
      fantasma.fila = fantasma.filaInicial;
      fantasma.columna = fantasma.columnaInicial;
      centrar(fantasma);
      continue;
    }

    const dir = DIRECCIONS[fantasma.direccio];
    if (!dir) {
      continue;
    }
    let factorVelocitat = 1;
    if (fantasma.estat === ESTAT_FANTASMA.ESPANTAT) factorVelocitat = 0.5;
    if (fantasma.estat === ESTAT_FANTASMA.TORNANT_A_CASA) factorVelocitat = 2;
    const pas = fantasma.velocitatBase * factorVelocitat * MIDA_CASELLA * delta;
    fantasma.x += dir.columna * pas;
    fantasma.y += dir.fila * pas;

    const centre = centreCasella(fantasma.fila, fantasma.columna);
    if (dir.columna !== 0) {
      const objectiuX = centre.x + dir.columna * MIDA_CASELLA;
      if ((dir.columna > 0 && fantasma.x >= objectiuX) || (dir.columna < 0 && fantasma.x <= objectiuX)) {
        fantasma.columna += dir.columna;
        centrar(fantasma);
      }
    }
    if (dir.fila !== 0) {
      const objectiuY = centre.y + dir.fila * MIDA_CASELLA;
      if ((dir.fila > 0 && fantasma.y >= objectiuY) || (dir.fila < 0 && fantasma.y <= objectiuY)) {
        fantasma.fila += dir.fila;
        centrar(fantasma);
      }
    }
  }
}

export function sincronitzarModeFantasmes(fantasmes, modeGlobal) {
  for (const fantasma of fantasmes) {
    if (fantasma.estat === ESTAT_FANTASMA.DISPERSIO || fantasma.estat === ESTAT_FANTASMA.PERSECUCIO) {
      fantasma.estat = modeGlobal === "PERSECUCIO" ? ESTAT_FANTASMA.PERSECUCIO : ESTAT_FANTASMA.DISPERSIO;
      fantasma.direccio = OPOSADA[fantasma.direccio] || fantasma.direccio;
    }
  }
}

function dibuixarCosFantasma(ctx, fantasma, color) {
  const r = MIDA_CASELLA * 0.42;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(fantasma.x, fantasma.y - 2, r, Math.PI, 0);
  ctx.lineTo(fantasma.x + r, fantasma.y + r);
  ctx.lineTo(fantasma.x + r * 0.4, fantasma.y + r * 0.6);
  ctx.lineTo(fantasma.x, fantasma.y + r);
  ctx.lineTo(fantasma.x - r * 0.4, fantasma.y + r * 0.6);
  ctx.lineTo(fantasma.x - r, fantasma.y + r);
  ctx.closePath();
  ctx.fill();
}

function dibuixarUlls(ctx, fantasma) {
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(fantasma.x - 4, fantasma.y - 4, 3, 0, Math.PI * 2);
  ctx.arc(fantasma.x + 4, fantasma.y - 4, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#1a1a8a";
  ctx.beginPath();
  ctx.arc(fantasma.x - 3, fantasma.y - 4, 1.5, 0, Math.PI * 2);
  ctx.arc(fantasma.x + 5, fantasma.y - 4, 1.5, 0, Math.PI * 2);
  ctx.fill();
}

export function dibuixarFantasmes(ctx, fantasmes) {
  for (const fantasma of fantasmes) {
    if (fantasma.estat === ESTAT_FANTASMA.ESPANTAT) {
      let color = "#2b6bff";
      if (fantasma.subestatEspantat === SUBESTAT_ESPANTAT.PARPELLEJANT) {
        color = Math.floor(fantasma.parpelleig * 5) % 2 === 0 ? "#2b6bff" : "#ffffff";
      }
      dibuixarCosFantasma(ctx, fantasma, color);
      dibuixarUlls(ctx, fantasma);
      continue;
    }
    if (fantasma.estat === ESTAT_FANTASMA.TORNANT_A_CASA) {
      dibuixarUlls(ctx, fantasma);
      continue;
    }
    dibuixarCosFantasma(ctx, fantasma, fantasma.color);
    dibuixarUlls(ctx, fantasma);
  }
}

export function menjarFantasma(fantasma) {
  if (fantasma.estat !== ESTAT_FANTASMA.ESPANTAT) {
    return 0;
  }
  fantasmesMenjatsPindola += 1;
  fantasma.comptadorMenjats = fantasmesMenjatsPindola;
  fantasma.estat = ESTAT_FANTASMA.TORNANT_A_CASA;
  fantasma.tempsEspantatRestant = 0;
  return 200 * Math.pow(2, Math.min(fantasmesMenjatsPindola, 4) - 1);
}

export function reiniciarComptadorMenjats(fantasmes) {
  for (const fantasma of fantasmes) {
    fantasma.comptadorMenjats = 0;
  }
  fantasmesMenjatsPindola = 0;
}