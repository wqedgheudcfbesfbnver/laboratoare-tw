
import { useState } from "react";

export default function PanouStatistici({ destinatii, incarcare, eroare }) {
  const [prag, setPrag] = useState("3");

  if (incarcare) {
    return <p className="stare">Se încarcă statisticile...</p>;
  }

  if (eroare) {
    return (
      <p className="stare eroare">
        Statistici indisponibile: {eroare}
      </p>
    );
  }

  const filtrate = destinatii.filter(
    (d) => d.zile >= Number(prag)
  );

  const totalZile = filtrate.reduce(
    (suma, d) => suma + d.zile,
    0
  );

  const medie =
    filtrate.length === 0
      ? 0
      : totalZile / filtrate.length;

  return (
    <section className="panou">
      <h2>Statistici</h2>

      <label>
        Cel puțin{" "}
        <input
          type="number"
          value={prag}
          onChange={(event) => setPrag(event.target.value)}
        />{" "}
        zile
      </label>

      {filtrate.length === 0 && (
        <p className="gol">
          Nicio destinație cu cel puțin {prag} zile.
        </p>
      )}

      {filtrate.length > 0 && (
        <ul>
          <li>Destinații: {filtrate.length}</li>
          <li>Total zile: {totalZile}</li>
          <li>Media: {medie.toFixed(1)} zile</li>
        </ul>
      )}
    </section>
  );
}
