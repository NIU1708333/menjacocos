export function actualitzarHud(punts, vides, nivell) {
  const textPunts = document.getElementById("punts");
  const textVides = document.getElementById("vides");
  const textNivell = document.getElementById("nivell");
  textPunts.textContent = `PUNTS: ${punts}`;
  textVides.textContent = `VIDES: ${vides}`;
  if (textNivell) {
    textNivell.textContent = `NIVELL: ${nivell}`;
  }
}
