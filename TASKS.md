# TASKS.md — MenjaCocos

Llegenda: `[ ]` pendent · `[/]` en curs · `[x]` completada.
Cada tasca indica els requisits (RF/RNF) i els escenaris (GS) que cobreix. L'equip fa un commit després de cada tasca completada.

## Increment 1: MVP — Laberint, jugador, 2 fantasmes i fi de partida
Objectiu: una partida jugable d'un sol laberint amb 2 fantasmes (estats `A_CASA`, `DISPERSIO`, `PERSECUCIO`), vides, victòria i derrota.

### Tasques d'Execució:

**Backend**
- [x] Tasca 1.1: Crear l'estructura del projecte (`app/`, `app/templates/`, `app/static/css/`, `app/static/js/`, `tests/`), la funció `create_app(config=None)` a `app/__init__.py`, la ruta `GET /` amb una plantilla `index.html` mínima que contingui `<canvas id="joc">`, i `tests/conftest.py` amb les fixtures `app` i `client`. Test de GS-01. (RF-01, RNF-03)
- [x] Tasca 1.2: Crear `app/laberint.py` amb el laberint del nivell 1 (19 columnes × 21 files, 2 posicions `F`, sense píndoles) i la funció `validar_laberint(files)` que retorna la llista d'errors. Tests de GS-03 i GS-04. (RF-03)
- [x] Tasca 1.3: Implementar `GET /api/laberint`, que valida el laberint abans de servir-lo i retorna l'error 500 si no és vàlid. Tests de GS-02 i GS-05. (RF-02, RF-04)
- [x] Tasca 1.4: Crear `app/config_joc.py` amb els paràmetres del joc i implementar `GET /api/config`. Test de GS-06. (RF-05)

**Frontend**
- [x] Tasca 1.5: Completar `index.html` i `estil.css` amb la maqueta de l'esbós: capçalera (punts i vides), canvas i panell lateral amb els controls i el botó `Començar`. (RF-06, RF-07, RNF-02)
- [x] Tasca 1.6: Crear `api.js` (peticions a `/api/laberint` i `/api/config`) i `laberint.js`, que dibuixa al canvas les parets, els punts i la porta de la casa. (RF-06)
- [x] Tasca 1.7: Crear `joc.js` amb l'estat de la partida (`PREPARADA`, `EN_CURS`, `GAME_OVER`, `VICTORIA`), el bucle amb `requestAnimationFrame` i delta de temps, i l'inici amb el botó `Començar`. (RF-07, RNF-01)
- [x] Tasca 1.8: Crear `jugador.js` amb el moviment per fletxes, la direcció pendent i l'aturada a les parets i a la porta. Verificar GS-07. (RF-08, RF-09)
- [ ] Tasca 1.9: Menjar punts i actualitzar la capçalera des de `hud.js`. Verificar GS-08. (RF-10, RF-06)
- [ ] Tasca 1.10: Crear `fantasma.js` amb la màquina d'estats `A_CASA` → `DISPERSIO` ⇄ `PERSECUCIO` del diagrama 3.1, el mode global (7 s / 20 s), la sortida escalonada i l'elecció de direcció a les interseccions, per als fantasmes vermell i rosa. Verificar GS-09. (RF-11, RF-12, RF-13, RF-14)
- [ ] Tasca 1.11: Detectar la col·lisió jugador-fantasma, restar vides i reiniciar posicions. Verificar GS-10. (RF-15)
- [ ] Tasca 1.12: Mostrar al canvas les pantalles `GAME OVER` i `HAS GUANYAT!` amb la puntuació final. Verificar GS-11. (RF-16)
- [ ] Tasca 1.13: Executar `python3 -m pytest tests -v`, comprovar que passen GS-01 a GS-06 i llistar els passos per verificar manualment GS-07 a GS-11.

## Increment 2: Píndoles, 4 fantasmes, nivells, pausa i rànquing
Objectiu: completar el joc amb els estats `ESPANTAT` i `TORNANT_A_CASA`, les estratègies dels 4 fantasmes, nivells, control de partida i rànquing Top 10 en SQLite.

### Tasques d'Execució:

**Backend**
- [ ] Tasca 2.1: Actualitzar el laberint de `app/laberint.py` amb 4 píndoles `o` i 4 posicions `F`, i acceptar el símbol `o` a `validar_laberint`. Test de GS-12 i tornar a passar GS-02 a GS-05. (RF-17, RF-03)
- [ ] Tasca 2.2: Afegir el paràmetre `nivell` a `GET /api/config` amb el càlcul de velocitats, `durada_espantat` i `punts_pindola`, i l'error 400. Tests de GS-13, GS-14 i GS-15, i tornar a passar GS-06. (RF-24, RF-25)
- [ ] Tasca 2.3: Crear `app/db.py` amb la connexió SQLite, la creació automàtica de `instance/menjacocos.db` i de la taula `puntuacions` (id, nom, punts, nivell, data), i la configuració `DATABASE` per als tests. (RNF-04, RNF-05)
- [ ] Tasca 2.4: Implementar `POST /api/puntuacions` amb la validació i els missatges d'error en l'ordre especificat. Tests de GS-16, GS-17 i GS-18. (RF-28, RF-29)
- [ ] Tasca 2.5: Implementar `GET /api/puntuacions` amb el Top 10 ordenat per punts i data. Tests de GS-19 i GS-20. (RF-30)

**Frontend**
- [ ] Tasca 2.6: Llegir els paràmetres del nivell des de `/api/config?nivell=<n>` a `api.js` i `joc.js`, i dibuixar les píndoles al canvas. (RF-17, RF-24)
- [ ] Tasca 2.7: Afegir a `fantasma.js` l'estat `ESPANTAT` (subestats `BLAU` i `PARPELLEJANT`): activació en menjar una píndola, +50 punts, meitat de velocitat, direcció aleatòria i tornada al mode global. Verificar GS-21. (RF-18, RF-19)
- [ ] Tasca 2.8: Afegir l'estat `TORNANT_A_CASA`: menjar fantasmes espantats amb 200/400/800/1600 punts, dibuixar només els ulls i tornar a la casa al doble de velocitat. Verificar GS-22. (RF-20, RF-21)
- [ ] Tasca 2.9: Afegir els fantasmes blau i taronja i les estratègies de persecució i cantonades de la taula de RF-22 per als 4 fantasmes. Verificar GS-23. (RF-22)
- [ ] Tasca 2.10: Implementar el pas de nivell (`NIVELL SUPERAT!`, recàrrega del laberint, paràmetres del nou nivell) i mostrar `NIVELL: <n>` a la capçalera. Verificar GS-24. (RF-23)
- [ ] Tasca 2.11: Implementar la pausa (tecla `P` i botó `Pausa`, temporitzadors aturats) i el botó `Reiniciar`. Verificar GS-25. (RF-26, RF-27)
- [ ] Tasca 2.12: Mostrar el rànquing al panell lateral en carregar la pàgina i el formulari de nom en acabar la partida, amb la crida a `POST /api/puntuacions` i els missatges d'error. Verificar GS-26. (RF-31)
- [ ] Tasca 2.13: Executar `python3 -m pytest tests -v`, comprovar que passen tots els escenaris `[pytest]` (GS-01 a GS-06 i GS-12 a GS-20) i llistar els passos per verificar manualment GS-21 a GS-26.
