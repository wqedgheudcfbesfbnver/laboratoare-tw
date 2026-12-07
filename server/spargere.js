import { createHash } from "node:crypto";
import { hrtime } from "node:process";
import bcrypt from "bcryptjs";

const tintaSintetica = "tintasintetica";
const formatIntreg = new Intl.NumberFormat("ro-RO", { maximumFractionDigits: 0 });
const formatZecimal = new Intl.NumberFormat("ro-RO", { maximumFractionDigits: 2 });

function hash(algoritm, parola) {
  return createHash(algoritm).update(parola, "utf8").digest("hex");
}

function verificareHash(algoritm) {
  const hashTinta = hash(algoritm, tintaSintetica);
  return (parola) => hash(algoritm, parola) === hashTinta;
}

function verificareBcrypt(cost) {
  const hashTinta = bcrypt.hashSync(tintaSintetica, cost);
  return (parola) => bcrypt.compareSync(parola, hashTinta);
}

function masoara(incercari, verifica) {
  // Pregatirea candidatilor si incalzirea nu intra in intervalul masurat.
  const candidati = Array.from({ length: incercari }, (_, i) => `sintetica-${i}`);
  verifica(candidati[0]);

  const inceput = hrtime.bigint();
  for (const candidat of candidati) {
    if (verifica(candidat)) {
      throw new Error("Un candidat sintetic coincide cu tinta.");
    }
  }
  const secunde = Number(hrtime.bigint() - inceput) / 1e9;
  return incercari / secunde;
}

function durata(secunde) {
  const unitati = [
    [365.25 * 86400, "ani"],
    [86400, "zile"],
    [3600, "h"],
    [60, "min"],
    [1, "s"]
  ];
  for (const [factor, unitate] of unitati) {
    if (secunde >= factor) {
      return `${formatZecimal.format(secunde / factor)} ${unitate}`;
    }
  }
  return `${formatZecimal.format(secunde * 1000)} ms`;
}

const configuratii = [
  ["MD5", 200_000, () => verificareHash("md5")],
  ["SHA-256", 200_000, () => verificareHash("sha256")],
  ["bcrypt cost 8", 40, () => verificareBcrypt(8)],
  ["bcrypt cost 10", 20, () => verificareBcrypt(10)],
  ["bcrypt cost 12", 8, () => verificareBcrypt(12)]
];

const viteze = new Map(
  configuratii.map(([algoritm, incercari, pregateste]) => [
    algoritm,
    masoara(incercari, pregateste())
  ])
);

console.log("Tabelul 1. Viteze masurate si estimari pentru parcurgerea tuturor combinatiilor");
console.table(Array.from(viteze, ([algoritm, viteza]) => ({
  Algoritm: algoritm,
  "Parole pe secunda": formatZecimal.format(viteza),
  "14 milioane de combinatii": durata(14_000_000 / viteza),
  "Toate parolele de 8 litere mici": durata((26 ** 8) / viteza)
})));

console.log("Tabelul 2. Estimari pentru parole din 26 de litere mici");
console.table([6, 8, 10].map((lungime) => {
  const combinatii = 26 ** lungime;
  return {
    "Lungimea parolei": lungime,
    "Numarul de combinatii": formatIntreg.format(combinatii),
    MD5: durata(combinatii / viteze.get("MD5")),
    "bcrypt cost 10": durata(combinatii / viteze.get("bcrypt cost 10"))
  };
}));
