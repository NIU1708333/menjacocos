# SPECIFICATIONS.md — Sistema MenjaCocos (v2.0)

Equip SSD_423_5_2: Sigue Kafando, Harouna (1708333) · Veas Català, Paula (1706696)

## Registre d'iteracions
| Versió | Iteració | Funcionalitats incorporades | Requisits | Escenaris |
|--------|----------|-----------------------------|-----------|-----------|
| v1.0 | Iteració 1 (MVP) | Laberint servit pel backend, moviment del jugador, punts, 2 fantasmes (estats A_CASA, DISPERSIO, PERSECUCIO), vides, victòria i derrota. | RF-01 a RF-16 | GS-01 a GS-11 |
| v2.0 | Iteració 2 | Píndoles de poder (estats ESPANTAT i TORNANT_A_CASA), 4 fantasmes amb estratègies diferents, nivells amb dificultat creixent, pausa i reinici, rànquing Top 10 persistent. | RF-17 a RF-31 | GS-12 a GS-26 |

Cada requisit i cada escenari porta l'etiqueta de la iteració en què s'incorpora: `[It1]` o `[It2]`.

## 1. Visió General
MenjaCocos és un joc arcade 2D per a un jugador, inspirat en el Pac-Man clàssic, que s'executa al navegador. El jugador mou un personatge per un laberint amb les fletxes del teclat i ha de menjar tots els punts sense ser atrapat pels fantasmes. Els fantasmes són personatges no jugables (NPC) que es mouen sols seguint una màquina d'estats.

El backend Flask serveix la pàgina del joc, la definició del laberint, els paràmetres de cada nivell i el rànquing de puntuacions, guardat en SQLite. La lògica de la partida (moviment, col·lisions, estats dels fantasmes) s'executa al navegador en JavaScript.

### Glossari
- **Casella**: cada posició de la quadrícula del laberint.
- **Punt**: element petit que el jugador menja (símbol `.`).
- **Píndola**: punt gran que espanta els fantasmes (símbol `o`).
- **Mode global**: mode compartit per tots els fantasmes actius (`DISPERSIO` o `PERSECUCIO`), que alterna per temps.
- **Col·lisió**: el jugador i un fantasma ocupen la mateixa casella.

## 2. User Stories (Històries d'Usuari)

### Iteració 1
- US-01: Com a jugador, vull moure el personatge pel laberint amb les fletxes del teclat per tal de recórrer-lo i menjar punts.
- US-02: Com a jugador, vull que cada punt que menjo sumi a la meva puntuació per tal de veure el meu progrés durant la partida.
- US-03: Com a jugador, vull que els fantasmes em persegueixin i em facin perdre vides per tal que el joc suposi un repte.
- US-04: Com a jugador, vull saber clarament quan he guanyat o he perdut la partida per tal de conèixer el resultat i la puntuació final.

### Iteració 2
- US-05: Com a jugador, vull menjar píndoles de poder que espantin els fantasmes per tal de poder-los menjar i guanyar punts extra.
- US-06: Com a jugador, vull que cada fantasma tingui una manera diferent de perseguir-me per tal que el joc sigui variat i menys previsible.
- US-07: Com a jugador, vull passar a nivells més ràpids quan acabo un laberint per tal que la dificultat augmenti a mesura que milloro.
- US-08: Com a jugador, vull poder pausar i reiniciar la partida per tal de controlar quan jugo.
- US-09: Com a jugador, vull desar la meva puntuació amb el meu nom i consultar el Top 10 per tal de comparar-me amb altres jugadors.

## 3. Models (Mermaid)

### 3.1 Diagrama d'estats dels fantasmes (NPC) — model obligatori
Estats de la Iteració 1: `A_CASA`, `DISPERSIO`, `PERSECUCIO`. Estats afegits a la Iteració 2: `ESPANTAT` (amb els subestats `BLAU` i `PARPELLEJANT`) i `TORNANT_A_CASA`.

Format de cada transició: `esdeveniment [condició de guàrdia] / acció`.

```mermaid
stateDiagram-v2
    [*] --> A_CASA : inici de partida o de vida / col·locar a la casa, temps_sortida segons el fantasma

    A_CASA --> DISPERSIO : temps_sortida esgotat [mode_global == DISPERSIO] / sortir per la porta
    A_CASA --> PERSECUCIO : temps_sortida esgotat [mode_global == PERSECUCIO] / sortir per la porta

    DISPERSIO --> PERSECUCIO : fi temporitzador de dispersió (7 s) / invertir direcció
    PERSECUCIO --> DISPERSIO : fi temporitzador de persecució (20 s) / invertir direcció

    DISPERSIO --> A_CASA : col·lisió amb el jugador [vides > 1] / restar 1 vida, reiniciar posicions
    PERSECUCIO --> A_CASA : col·lisió amb el jugador [vides > 1] / restar 1 vida, reiniciar posicions
    DISPERSIO --> [*] : col·lisió amb el jugador [vides == 1] / restar 1 vida, mostrar GAME OVER
    PERSECUCIO --> [*] : col·lisió amb el jugador [vides == 1] / restar 1 vida, mostrar GAME OVER

    DISPERSIO --> ESPANTAT : el jugador menja una píndola / invertir direcció, velocitat x0,5, comptador_menjats = 0
    PERSECUCIO --> ESPANTAT : el jugador menja una píndola / invertir direcció, velocitat x0,5, comptador_menjats = 0

    state ESPANTAT {
        [*] --> BLAU
        BLAU --> PARPELLEJANT : rellotge [temps_espantat <= 2 s] / alternar blau i blanc
    }

    ESPANTAT --> ESPANTAT : el jugador menja una altra píndola / temps_espantat = durada_espantat
    ESPANTAT --> TORNANT_A_CASA : col·lisió amb el jugador / comptador_menjats + 1, sumar 200 x 2^(comptador_menjats - 1) punts
    ESPANTAT --> DISPERSIO : fi de temps_espantat [mode_global == DISPERSIO] / velocitat normal
    ESPANTAT --> PERSECUCIO : fi de temps_espantat [mode_global == PERSECUCIO] / velocitat normal

    TORNANT_A_CASA --> A_CASA : arribada a la casella de la casa / temps_sortida = 0, velocitat normal

    note right of TORNANT_A_CASA
        Només es dibuixen els ulls.
        Velocitat x2 i no col·lisiona amb el jugador.
    end note
    note right of A_CASA
        Ignora les col·lisions amb el jugador.
    end note
```

### 3.2 Diagrama de flux d'una actualització del joc (tick) — model opcional
Lògica de puntuació, vides, victòria i derrota que s'executa a cada fotograma mentre la partida està en curs.

```mermaid
flowchart TD
    A["Inici del tick (delta de temps)"] --> B{"Partida en pausa?"}
    B -- Sí --> Z["Dibuixar el fotograma i esperar el següent tick"]
    B -- No --> C["Moure el jugador segons la direcció i les parets"]
    C --> D{"Què hi ha a la casella nova?"}
    D -- "Punt ." --> E["Eliminar el punt i sumar 10 punts"]
    D -- "Píndola o" --> F["Eliminar la píndola, sumar 50 punts i passar els fantasmes actius a ESPANTAT"]
    D -- "Res" --> G["Actualitzar temporitzadors i moure els fantasmes"]
    E --> H{"Queden punts o píndoles?"}
    F --> H
    H -- No --> I["Nivell superat: nivell + 1 i carregar el laberint"]
    H -- Sí --> G
    I --> Z
    G --> J{"Col·lisió amb algun fantasma?"}
    J -- No --> Z
    J -- "Sí, ESPANTAT" --> K["Sumar 200, 400, 800 o 1600 punts; el fantasma passa a TORNANT_A_CASA"]
    K --> Z
    J -- "Sí, A_CASA o TORNANT_A_CASA" --> Z
    J -- "Sí, DISPERSIO o PERSECUCIO" --> L["Restar 1 vida"]
    L --> M{"vides == 0?"}
    M -- Sí --> N["Mostrar GAME OVER i el formulari per desar la puntuació"]
    M -- No --> O["Reiniciar posicions del jugador i dels fantasmes"]
    O --> Z
```

### 3.3 Model de domini
```mermaid
classDiagram
    class Partida {
        +int punts
        +int vides
        +int nivell
        +string estat
        +string mode_global
        +float temps_mode
    }
    class Laberint {
        +int amplada
        +int alcada
        +list~string~ files
        +int punts_restants
    }
    class Jugador {
        +int fila
        +int columna
        +string direccio
        +string direccio_seguent
        +float velocitat
    }
    class Fantasma {
        +string nom
        +string color
        +string estat
        +string estrategia
        +int fila
        +int columna
        +string direccio
        +float temps_sortida
        +float temps_espantat
    }
    class Puntuacio {
        +int id
        +string nom
        +int punts
        +int nivell
        +datetime data
    }
    Partida "1" *-- "1" Laberint : juga en
    Partida "1" *-- "1" Jugador : controla
    Partida "1" *-- "2..4" Fantasma : conté
    Partida "1" ..> "0..1" Puntuacio : genera en acabar
    note for Partida "estat ∈ {PREPARADA, EN_CURS, PAUSA, GAME_OVER, VICTORIA}"
    note for Puntuacio "Única entitat persistida (taula puntuacions de SQLite)"
```

### 3.4 Diagrama de seqüència: desar una puntuació [It2]
```mermaid
sequenceDiagram
    actor J as Jugador
    participant N as Navegador (joc.js)
    participant F as Flask (rutes.py)
    participant B as SQLite (db.py)
    J->>N: Escriu el nom i prem "Desar"
    N->>F: POST /api/puntuacions {nom, punts, nivell}
    F->>F: Validar nom, punts i nivell
    alt Dades no vàlides
        F-->>N: 400 {"error": "..."}
        N-->>J: Mostra el missatge d'error sota el formulari
    else Dades vàlides
        F->>B: INSERT INTO puntuacions
        F-->>N: 201 {"missatge": "Puntuació desada"}
        N->>F: GET /api/puntuacions
        F->>B: SELECT ... ORDER BY punts DESC, data ASC LIMIT 10
        B-->>F: Files del Top 10
        F-->>N: 200 [Top 10]
        N-->>J: Actualitza el rànquing del panell lateral
    end
```

## 4. Requisits

### 4.1 Laberint
El laberint es defineix com una llista de files de text amb aquests símbols:

| Símbol | Significat |
|--------|------------|
| `#` | Paret |
| `.` | Punt |
| `o` | Píndola de poder [It2] |
| ` ` (espai) | Passadís buit |
| `-` | Porta de la casa dels fantasmes (només la travessen els fantasmes) |
| `P` | Posició inicial del jugador |
| `F` | Posició inicial d'un fantasma dins la casa |

### 4.2 Requisits funcionals — Iteració 1

**Backend**
- RF-01 [It1]: El sistema MenjaCocos ha de servir la pàgina del joc, que conté un element `<canvas id="joc">`, a la ruta `GET /`.
- RF-02 [It1]: El sistema MenjaCocos ha de proporcionar la definició del laberint a `GET /api/laberint` en format JSON amb els camps `amplada`, `alcada` i `files`.
- RF-03 [It1]: El sistema MenjaCocos ha de ser capaç de validar un laberint i retornar la llista d'errors trobats, amb aquests missatges:
  - si les files no tenen totes la mateixa longitud: `Les files del laberint han de tenir la mateixa longitud`;
  - si no hi ha exactament un símbol `P`: `El laberint ha de tenir exactament una posició inicial del jugador`;
  - si no hi ha cap punt `.`: `El laberint ha de tenir almenys un punt`;
  - si alguna casella de la vora no és `#`: `La vora del laberint ha de ser de paret`;
  - si hi ha un símbol que no és a la taula 4.1: `Símbol desconegut al laberint: <símbol>`.
- RF-04 [It1]: Si el laberint definit no és vàlid, el sistema MenjaCocos ha de respondre `GET /api/laberint` amb el codi 500 i el cos `{"error": "Laberint no vàlid"}`.
- RF-05 [It1]: El sistema MenjaCocos ha de proporcionar els paràmetres del joc a `GET /api/config` en format JSON: `vides_inicials` = 3, `punts_punt` = 10, `durada_dispersio` = 7, `durada_persecucio` = 20, `velocitat_jugador` = 6.0 i `velocitat_fantasma` = 5.0 (caselles per segon).

**Joc al navegador**
- RF-06 [It1]: El sistema MenjaCocos ha de dibuixar al canvas les parets, els punts, el jugador i els fantasmes, i ha de mostrar a la capçalera la puntuació (`PUNTS: <n>`) i les vides restants.
- RF-07 [It1]: El sistema MenjaCocos ha de proveir al jugador la capacitat d'iniciar la partida amb el botó `Començar`. Abans de prémer-lo, cap personatge s'ha de moure.
- RF-08 [It1]: El sistema MenjaCocos ha de proveir al jugador la capacitat de canviar la direcció del personatge amb les tecles de fletxa. El personatge s'ha de continuar movent en l'última direcció vàlida.
- RF-09 [It1]: Si la casella següent en la direcció del jugador és una paret o la porta de la casa, el sistema MenjaCocos ha d'aturar el jugador en la casella actual.
- RF-10 [It1]: Quan el jugador entri en una casella amb un punt, el sistema MenjaCocos ha d'eliminar el punt i sumar `punts_punt` (10) a la puntuació.
- RF-11 [It1]: El sistema MenjaCocos ha de controlar 2 fantasmes (vermell i rosa) segons el diagrama d'estats 3.1. El vermell ha de sortir de la casa en començar la vida i el rosa 3 segons després.
- RF-12 [It1]: El sistema MenjaCocos ha d'alternar el mode global entre `DISPERSIO` (7 s) i `PERSECUCIO` (20 s), començant per `DISPERSIO`.
- RF-13 [It1]: En estat `PERSECUCIO`, el sistema MenjaCocos ha de fer que cada fantasma triï a cada intersecció la direcció que minimitza la distància en línia recta fins a la casella objectiu, sense girar 180°. A la Iteració 1, l'objectiu de tots dos fantasmes és la casella del jugador.
- RF-14 [It1]: En estat `DISPERSIO`, el sistema MenjaCocos ha de fer que cada fantasma es dirigeixi a la seva cantonada assignada amb la mateixa regla de RF-13 (vermell: dalt a la dreta; rosa: dalt a l'esquerra).
- RF-15 [It1]: Si el jugador col·lisiona amb un fantasma en estat `DISPERSIO` o `PERSECUCIO`, el sistema MenjaCocos ha de restar una vida i tornar el jugador i els fantasmes a les posicions inicials, amb els fantasmes en estat `A_CASA`.
- RF-16 [It1]: El sistema MenjaCocos ha de finalitzar la partida i mostrar la puntuació final:
  - amb el text `GAME OVER` quan les vides arribin a 0;
  - amb el text `HAS GUANYAT!` quan no quedin punts al laberint (només a la Iteració 1; a la Iteració 2 el substitueix RF-23).

### 4.3 Requisits funcionals — Iteració 2

**Píndoles i fantasmes espantats**
- RF-17 [It2]: El laberint de la Iteració 2 ha d'incloure exactament 4 píndoles (`o`), una a prop de cada cantonada, i 4 posicions `F`.
- RF-18 [It2]: Quan el jugador entri en una casella amb una píndola, el sistema MenjaCocos ha d'eliminar-la, sumar 50 punts i passar a l'estat `ESPANTAT` tots els fantasmes que siguin en estat `DISPERSIO` o `PERSECUCIO` durant `durada_espantat` segons.
- RF-19 [It2]: En estat `ESPANTAT`, el sistema MenjaCocos ha de dibuixar el fantasma de color blau, moure'l a la meitat de velocitat i triar una direcció aleatòria a cada intersecció. Quan quedin 2 segons o menys, el fantasma ha de parpellejar alternant blau i blanc.
- RF-20 [It2]: Si el jugador col·lisiona amb un fantasma en estat `ESPANTAT`, el sistema MenjaCocos ha de sumar 200, 400, 800 o 1600 punts segons si és el 1r, 2n, 3r o 4t fantasma menjat amb la mateixa píndola, i ha de passar el fantasma a l'estat `TORNANT_A_CASA`.
- RF-21 [It2]: En estat `TORNANT_A_CASA`, el sistema MenjaCocos ha de dibuixar només els ulls del fantasma i moure'l al doble de velocitat fins a la casa, on ha de passar a l'estat `A_CASA` i tornar a sortir immediatament.

**Estratègies dels 4 fantasmes**
- RF-22 [It2]: En estat `PERSECUCIO`, el sistema MenjaCocos ha d'assignar a cada fantasma aquesta casella objectiu:

  | Fantasma | Cantonada de dispersió | Objectiu en persecució | Surt de casa |
  |----------|------------------------|------------------------|--------------|
  | Vermell | Dalt a la dreta | La casella del jugador | En començar |
  | Rosa | Dalt a l'esquerra | 4 caselles davant del jugador, en la seva direcció | Als 3 s |
  | Blau | Baix a la dreta | Cap: tria una direcció aleatòria a cada intersecció | Als 6 s |
  | Taronja | Baix a l'esquerra | El jugador si és a més de 8 caselles; si no, la seva cantonada | Als 9 s |

**Nivells**
- RF-23 [It2]: Quan no quedin punts ni píndoles al laberint, el sistema MenjaCocos ha de mostrar `NIVELL SUPERAT!` durant 2 segons, augmentar el nivell en 1 i tornar a carregar el laberint complet, conservant la puntuació i les vides. La capçalera ha de mostrar `NIVELL: <n>`.
- RF-24 [It2]: El sistema MenjaCocos ha d'acceptar el paràmetre `nivell` a `GET /api/config?nivell=<n>` i calcular-hi els paràmetres del nivell:
  - `velocitat_jugador` = 6.0 × (1 + 0,1 × (n − 1)), amb un màxim de 9.0;
  - `velocitat_fantasma` = 5.0 × (1 + 0,1 × (n − 1)), amb un màxim de 7.5;
  - `durada_espantat` = 6 − (n − 1) segons, amb un mínim de 2;
  - la resta de camps de RF-05, més `punts_pindola` = 50.
  Les velocitats s'han d'arrodonir a 1 decimal.
  Sense el paràmetre `nivell`, el sistema ha de retornar els valors del nivell 1.
- RF-25 [It2]: Si el paràmetre `nivell` no és un enter més gran o igual que 1, el sistema MenjaCocos ha de respondre amb el codi 400 i el cos `{"error": "El nivell ha de ser un enter més gran o igual que 1"}`.

**Control de la partida**
- RF-26 [It2]: El sistema MenjaCocos ha de proveir al jugador la capacitat de pausar i reprendre la partida amb la tecla `P` o el botó `Pausa`. En pausa, els personatges i tots els temporitzadors s'han d'aturar i el canvas ha de mostrar `PAUSA`.
- RF-27 [It2]: El sistema MenjaCocos ha de proveir al jugador la capacitat de reiniciar la partida amb el botó `Reiniciar`, que torna al nivell 1, amb 0 punts i 3 vides.

**Rànquing**
- RF-28 [It2]: El sistema MenjaCocos ha de proveir al jugador la capacitat de desar la seva puntuació mitjançant `POST /api/puntuacions` amb el cos JSON `{"nom", "punts", "nivell"}`. Si les dades són vàlides, ha de guardar-la a SQLite amb la data actual i respondre amb el codi 201 i el cos `{"missatge": "Puntuació desada"}`.
- RF-29 [It2]: Si les dades de `POST /api/puntuacions` no són vàlides, el sistema MenjaCocos ha de respondre amb el codi 400, no ha de guardar res i ha de retornar el primer error trobat, en aquest ordre:
  - nom (sense espais als extrems) buit, de més de 12 caràcters o amb caràcters que no són lletres, dígits o espais: `{"error": "El nom ha de tenir entre 1 i 12 caràcters (lletres, dígits o espais)"}`;
  - punts que no són un enter, són negatius o no són múltiple de 10: `{"error": "Els punts han de ser un enter positiu múltiple de 10"}`;
  - nivell que no és un enter més gran o igual que 1: `{"error": "El nivell ha de ser un enter més gran o igual que 1"}`.
- RF-30 [It2]: El sistema MenjaCocos ha de proporcionar a `GET /api/puntuacions` les 10 millors puntuacions, ordenades de més a menys punts i, en cas d'empat, de la més antiga a la més nova, amb els camps `nom`, `punts`, `nivell` i `data`.
- RF-31 [It2]: Quan la partida acabi, el sistema MenjaCocos ha de mostrar un formulari amb un camp de nom i el botó `Desar`. En desar-la correctament, ha d'actualitzar el rànquing del panell lateral; si hi ha un error, ha de mostrar el missatge de l'API sota el formulari. El rànquing també s'ha de mostrar en carregar la pàgina.

### 4.4 Requisits no funcionals
- RNF-01 [It1]: El sistema MenjaCocos ha d'actualitzar el joc amb `requestAnimationFrame` i calcular el moviment a partir del temps transcorregut, de manera que la velocitat sigui la mateixa amb qualsevol freqüència de refresc.
- RNF-02 [It1]: El frontend del sistema MenjaCocos ha d'utilitzar només HTML5, CSS i JavaScript vanilla, sense llibreries externes, i ha de dibuixar tots els elements amb l'API de Canvas, sense imatges.
- RNF-03 [It1]: El sistema MenjaCocos ha de poder arrencar amb `flask --app app run --host 0.0.0.0 --port 5000` i ser accessible a `http://localhost:5000` des d'un navegador Chrome o Firefox actual.
- RNF-04 [It2]: El sistema MenjaCocos ha de crear automàticament el fitxer `instance/menjacocos.db` i la taula `puntuacions` si no existeixen.
- RNF-05 [It2]: Els tests del sistema MenjaCocos han d'utilitzar una base de dades temporal i no han de modificar mai `instance/menjacocos.db`.

## 5. Criteris d'acceptació i proves (Gherkin scenarios)
Cada escenari indica com es verifica: `[pytest]` (test automàtic a `tests/`) o `[Manual]` (comprovació al navegador).

### Iteració 1

- GS-01 [It1] [pytest]: Pàgina principal del joc (RF-01)
  Atès que l'aplicació està en marxa
  quan es fa una petició `GET /`
  aleshores la resposta té el codi 200
  i el contingut inclou `<canvas id="joc"`.

- GS-02 [It1] [pytest]: Obtenir el laberint (RF-02)
  Atès que el laberint definit és vàlid
  quan es fa una petició `GET /api/laberint`
  aleshores la resposta té el codi 200
  i totes les files tenen una longitud igual a `amplada`
  i el nombre de files és igual a `alcada`
  i hi ha exactament un símbol `P`.

- GS-03 [It1] [pytest]: Laberint amb files de longitud diferent (RF-03)
  Atès un laberint amb les files `["#####", "#P.#", "#####"]`
  quan es valida el laberint
  aleshores la llista d'errors conté `Les files del laberint han de tenir la mateixa longitud`.

- GS-04 [It1] [pytest]: Laberint sense jugador o amb símbols desconeguts (RF-03)
  Atès un laberint amb les files `["#####", "#.X.#", "#####"]`
  quan es valida el laberint
  aleshores la llista d'errors conté `El laberint ha de tenir exactament una posició inicial del jugador`
  i la llista d'errors conté `Símbol desconegut al laberint: X`.

- GS-05 [It1] [pytest]: Laberint no vàlid servit per l'API (RF-04)
  Atès que el laberint definit no és vàlid
  quan es fa una petició `GET /api/laberint`
  aleshores la resposta té el codi 500
  i el cos és `{"error": "Laberint no vàlid"}`.

- GS-06 [It1] [pytest]: Paràmetres del joc (RF-05)
  Atès que l'aplicació està en marxa
  quan es fa una petició `GET /api/config`
  aleshores la resposta té el codi 200
  i conté `vides_inicials` = 3, `punts_punt` = 10, `durada_dispersio` = 7, `durada_persecucio` = 20, `velocitat_jugador` = 6.0 i `velocitat_fantasma` = 5.0.

- GS-07 [It1] [Manual]: Moviment i parets (RF-07, RF-08, RF-09)
  Atès que la pàgina està carregada i encara no s'ha premut `Començar`
  quan el jugador prem la fletxa dreta
  aleshores cap personatge es mou
  i quan prem `Començar` i després la fletxa amunt amb una paret a sobre
  aleshores el personatge continua en la direcció anterior o s'atura, però no travessa la paret.

- GS-08 [It1] [Manual]: Menjar punts (RF-10)
  Atès que la partida està en curs amb `PUNTS: 0`
  quan el jugador entra en una casella amb un punt
  aleshores el punt desapareix del laberint
  i la capçalera mostra `PUNTS: 10`.

- GS-09 [It1] [Manual]: Fantasmes en dispersió i persecució (RF-11, RF-12, RF-13, RF-14)
  Atès que la partida acaba de començar
  quan passen els primers 7 segons
  aleshores el fantasma vermell s'ha dirigit cap a la cantonada de dalt a la dreta
  i després dels 7 segons els dos fantasmes inverteixen la direcció i s'acosten al jugador.

- GS-10 [It1] [Manual]: Perdre una vida (RF-15)
  Atès que el jugador té 3 vides
  quan un fantasma en estat `PERSECUCIO` arriba a la casella del jugador
  aleshores la capçalera mostra 2 vides
  i el jugador i els fantasmes tornen a les posicions inicials.

- GS-11 [It1] [Manual]: Fi de partida (RF-16)
  Atès que el jugador té 1 vida
  quan un fantasma en estat `PERSECUCIO` el toca
  aleshores el canvas mostra `GAME OVER` i la puntuació final
  i quan en una altra partida el jugador menja l'últim punt
  aleshores el canvas mostra `HAS GUANYAT!` i la puntuació final.

### Iteració 2

- GS-12 [It2] [pytest]: Laberint amb 4 píndoles (RF-17)
  Atès que l'aplicació està en marxa
  quan es fa una petició `GET /api/laberint`
  aleshores el laberint conté exactament 4 símbols `o`
  i exactament 4 símbols `F`.

- GS-13 [It2] [pytest]: Paràmetres del nivell 3 (RF-24)
  Atès que l'aplicació està en marxa
  quan es fa una petició `GET /api/config?nivell=3`
  aleshores `velocitat_jugador` = 7.2, `velocitat_fantasma` = 6.0, `durada_espantat` = 4 i `punts_pindola` = 50.

- GS-14 [It2] [pytest]: Límits dels paràmetres en nivells alts (RF-24)
  Atès que l'aplicació està en marxa
  quan es fa una petició `GET /api/config?nivell=10`
  aleshores `velocitat_jugador` = 9.0, `velocitat_fantasma` = 7.5 i `durada_espantat` = 2.

- GS-15 [It2] [pytest]: Nivell no vàlid (RF-25)
  Atès que l'aplicació està en marxa
  quan es fa una petició `GET /api/config?nivell=0`
  aleshores la resposta té el codi 400
  i el cos és `{"error": "El nivell ha de ser un enter més gran o igual que 1"}`
  i el mateix passa amb `nivell=abc`.

- GS-16 [It2] [pytest]: Desar una puntuació vàlida (RF-28, RF-30)
  Atès que el rànquing està buit
  quan es fa `POST /api/puntuacions` amb `{"nom": "Paula", "punts": 1250, "nivell": 2}`
  aleshores la resposta té el codi 201 i el cos `{"missatge": "Puntuació desada"}`
  i `GET /api/puntuacions` retorna una puntuació amb `nom` = `Paula`, `punts` = 1250 i `nivell` = 2.

- GS-17 [It2] [pytest]: Nom no vàlid (RF-29)
  Atès que el rànquing està buit
  quan es fa `POST /api/puntuacions` amb `{"nom": "   ", "punts": 100, "nivell": 1}`
  aleshores la resposta té el codi 400
  i el cos és `{"error": "El nom ha de tenir entre 1 i 12 caràcters (lletres, dígits o espais)"}`
  i el rànquing continua buit
  i el mateix passa amb els noms `NomMoltMoltLlarg` i `<script>`.

- GS-18 [It2] [pytest]: Punts no vàlids (RF-29)
  Atès que el rànquing està buit
  quan es fa `POST /api/puntuacions` amb `{"nom": "Harouna", "punts": -10, "nivell": 1}`
  aleshores la resposta té el codi 400
  i el cos és `{"error": "Els punts han de ser un enter positiu múltiple de 10"}`
  i el mateix passa amb `"punts": 125` i amb `"punts": "mil"`.

- GS-19 [It2] [pytest]: Top 10 ordenat (RF-30)
  Atès que el rànquing conté 12 puntuacions amb punts de 100 a 1200
  quan es fa una petició `GET /api/puntuacions`
  aleshores la resposta conté exactament 10 puntuacions
  i la primera té 1200 punts i l'última en té 300.

- GS-20 [It2] [pytest]: Empat de punts (RF-30)
  Atès que s'ha desat `Anna` amb 500 punts i després `Pau` amb 500 punts
  quan es fa una petició `GET /api/puntuacions`
  aleshores `Anna` apareix abans que `Pau`.

- GS-21 [It2] [Manual]: Menjar una píndola (RF-18, RF-19)
  Atès que la partida està en curs al nivell 1 i hi ha fantasmes en estat `PERSECUCIO`
  quan el jugador menja una píndola
  aleshores la puntuació augmenta 50 punts
  i els fantasmes es tornen blaus, inverteixen la direcció i es mouen més lentament
  i als 4 segons comencen a parpellejar
  i als 6 segons recuperen el color i el comportament normals.

- GS-22 [It2] [Manual]: Menjar fantasmes seguits (RF-20, RF-21)
  Atès que el jugador acaba de menjar una píndola amb `PUNTS: 1000`
  quan menja un primer i un segon fantasma espantats
  aleshores la capçalera mostra `PUNTS: 1200` i després `PUNTS: 1600`
  i cada fantasma menjat es converteix en uns ulls que tornen ràpidament a la casa
  i en arribar-hi torna a sortir amb el seu color normal.

- GS-23 [It2] [Manual]: Estratègies dels fantasmes (RF-22)
  Atès que la partida està en curs amb els 4 fantasmes fora de casa en mode `PERSECUCIO`
  quan el jugador es mou en línia recta per un passadís llarg
  aleshores el vermell el segueix per darrere, el rosa intenta tallar-li el pas per davant
  i el taronja s'allunya cap a la seva cantonada quan és a menys de 8 caselles.

- GS-24 [It2] [Manual]: Superar un nivell (RF-23, RF-24)
  Atès que la partida està al nivell 1 amb 2 vides i `PUNTS: 2400`
  quan el jugador menja l'últim punt
  aleshores el canvas mostra `NIVELL SUPERAT!`
  i la capçalera mostra `NIVELL: 2`, 2 vides i `PUNTS: 2400`
  i el laberint torna a tenir tots els punts i els personatges es mouen més ràpid.

- GS-25 [It2] [Manual]: Pausa i reinici (RF-26, RF-27)
  Atès que la partida està en curs i un fantasma és en estat `ESPANTAT` amb 3 segons restants
  quan el jugador prem la tecla `P` i espera 10 segons
  aleshores el canvas mostra `PAUSA` i res no es mou
  i quan torna a prémer `P`, el fantasma continua espantat 3 segons més
  i quan prem `Reiniciar`, la capçalera mostra `PUNTS: 0`, `NIVELL: 1` i 3 vides.

- GS-26 [It2] [Manual]: Desar la puntuació des del joc (RF-31)
  Atès que la partida ha acabat amb `GAME OVER` i 1250 punts
  quan el jugador escriu `Harouna` al formulari i prem `Desar`
  aleshores el rànquing del panell lateral mostra `Harouna — 1250` a la posició que li correspon
  i si el nom és buit, sota el formulari es mostra `El nom ha de tenir entre 1 i 12 caràcters (lletres, dígits o espais)`.
