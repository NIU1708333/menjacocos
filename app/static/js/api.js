export async function obtenirLaberint() {
  const resposta = await fetch("/api/laberint");
  return resposta.json();
}

export async function obtenirConfig(nivell = 1) {
  const resposta = await fetch(`/api/config?nivell=${nivell}`);
  return resposta.json();
}
