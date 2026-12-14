LABERINT_NIVELL_1 = [
    "###################",
    "#o.......#.......o#",
    "#.##.###.#.###.##.#",
    "#.................#",
    "#.##.#.#####.#.##.#",
    "#....#...#...#....#",
    "####.###.#.###.####",
    "####.#.......#.####",
    "####.#.##-##.#.####",
    "#......#FFFF#.....#",
    "####.#.#####.#.####",
    "####.#.......#.####",
    "####.#.#####.#.####",
    "#........#........#",
    "#.##.###.#.###.##.#",
    "#..#.....P.....#..#",
    "##.#.#.#####.#.#.##",
    "#....#...#...#....#",
    "#.######.#.######.#",
    "#o...............o#",
    "###################",
]

SIMBOLS_VALIDS = set("#.o -PF")


def validar_laberint(files):
    errors = []
    if not files:
        errors.append("Les files del laberint han de tenir la mateixa longitud")
        errors.append("El laberint ha de tenir exactament una posició inicial del jugador")
        errors.append("El laberint ha de tenir almenys un punt")
        errors.append("La vora del laberint ha de ser de paret")
        return errors

    amplada = len(files[0])
    if any(len(fila) != amplada for fila in files):
        errors.append("Les files del laberint han de tenir la mateixa longitud")

    for fila in files:
        for simbol in fila:
            if simbol not in SIMBOLS_VALIDS:
                missatge = f"Símbol desconegut al laberint: {simbol}"
                if missatge not in errors:
                    errors.append(missatge)

    compta_p = sum(fila.count("P") for fila in files)
    if compta_p != 1:
        errors.append("El laberint ha de tenir exactament una posició inicial del jugador")

    compta_punts = sum(fila.count(".") for fila in files)
    if compta_punts < 1:
        errors.append("El laberint ha de tenir almenys un punt")

    vora_ok = True
    alcada = len(files)
    for columna in range(amplada):
        if len(files[0]) > columna and files[0][columna] != "#":
            vora_ok = False
        if len(files[-1]) > columna and files[-1][columna] != "#":
            vora_ok = False
    for index_fila in range(alcada):
        fila = files[index_fila]
        if fila and fila[0] != "#":
            vora_ok = False
        if fila and fila[-1] != "#":
            vora_ok = False
    if not vora_ok:
        errors.append("La vora del laberint ha de ser de paret")

    return errors
