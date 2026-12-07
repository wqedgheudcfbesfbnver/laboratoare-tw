
import { useEffect, useState } from "react";

import {
  getDestinatii,
  postDestinatie,
  patchVizitat,
  deleteDestinatie
} from "./api/destinatii.js";

import {
  getNevizitate,
  totalZile
} from "./utils/destinatii.js";

import ListaDestinatii from "./components/ListaDestinatii.jsx";
import FormularDestinatie from "./components/FormularDestinatie.jsx";
import Rezumat from "./components/Rezumat.jsx";
import Cautare from "./components/Cautare.jsx";
import PanouStatistici from "./components/PanouStatistici.jsx";

import Autentificare from "./components/Autentificare.jsx";
import "./App.css";

const CHEIE_SESIUNE = "sesiune";

function citesteSesiunea() {
  try {
    const sesiune = JSON.parse(localStorage.getItem(CHEIE_SESIUNE));
    if (sesiune?.rol === "utilizator" || sesiune?.rol === "vizitator") return sesiune;
  } catch {
    // O intrare imposibil de citit afișează ecranul de autentificare.
  }
  return null;
}

export default function App() {
  const [sesiune, setSesiune] = useState(citesteSesiunea);

  function salveazaSesiunea(date) {
    localStorage.setItem(CHEIE_SESIUNE, JSON.stringify(date));
    setSesiune(date);
  }

  function iesiDinCont() {
    localStorage.removeItem(CHEIE_SESIUNE);
    setSesiune(null);
  }

  return (
    <main>
      <h1>City Explorer</h1>
      {sesiune ? (
        <>
          <div className="bara-cont">
            <span>{sesiune.rol === "vizitator" ? "Vizitator" : sesiune.email || "Utilizator"}</span>
            <button type="button" onClick={iesiDinCont}>
              {sesiune.rol === "vizitator" ? "Mergi la autentificare" : "Ieși din cont"}
            </button>
          </div>
          <Destinatii sesiune={sesiune} />
        </>
      ) : (
        <Autentificare onSesiune={salveazaSesiunea} />
      )}
    </main>
  );
}

function Destinatii({ sesiune }) {
  const poateModifica = sesiune.rol === "utilizator";
  const [destinatii, setDestinatii] = useState([]);
  const [incarcare, setIncarcare] = useState(true);
  const [eroare, setEroare] = useState(null);
  const [eroareOperatie, setEroareOperatie] = useState(null);
  const [seTrimite, setSeTrimite] = useState(false);

  // EXERCITIUL 3 - Starea cautarii
  const [cautare, setCautare] = useState("");

  // EXERCITIUL 1 - Incarcarea de la server
  useEffect(() => {
    async function incarcaDestinatii() {
      try {
        const date = await getDestinatii();
        setDestinatii(date);
      } catch (error) {
        setEroare(error.message);
      } finally {
        setIncarcare(false);
      }
    }

    incarcaDestinatii();
  }, []);

  // Modificarea starii vizitat
  async function handleToggle(id) {
    const destinatie = destinatii.find(
      (d) => String(d.id) === String(id)
    );

    if (!destinatie) return;

    setEroareOperatie(null);

    try {
      const salvata = await patchVizitat(
        id,
        !destinatie.vizitat,
        sesiune.token
      );

      setDestinatii((curent) =>
        curent.map((d) =>
          String(d.id) === String(id) ? salvata : d
        )
      );
    } catch (error) {
      setEroareOperatie(error.message);
    }
  }

  // EXERCITIUL 2 - Adaugare destinatie
  async function handleAdd(destinatie) {
    setSeTrimite(true);
    setEroareOperatie(null);

    try {
      const salvata = await postDestinatie(destinatie, sesiune.token);

      setDestinatii((curent) => [
        ...curent,
        salvata
      ]);

      return true;
    } catch (error) {
      setEroareOperatie(error.message);
      return false;
    } finally {
      setSeTrimite(false);
    }
  }

  // Stergerea destinatiei
  async function handleDelete(id) {
    setEroareOperatie(null);
    try {
      await deleteDestinatie(id, sesiune.token);

      setDestinatii((curent) =>
        curent.filter(
          (d) => String(d.id) !== String(id)
        )
      );
    } catch (error) {
      setEroareOperatie(error.message);
    }
  }

  // EXERCITIUL 3b - Filtrarea locala
  const textCautat = cautare.trim().toLowerCase();

  const destinatiiAfisate = destinatii.filter(
    (d) =>
      d.oras.toLowerCase().includes(textCautat) ||
      d.tara.toLowerCase().includes(textCautat)
  );

  // Rezumatul se calculeaza din lista completa
  const nevizitate = getNevizitate(destinatii);

  return (
    <>
      <PanouStatistici destinatii={destinatii} incarcare={incarcare} eroare={eroare} />

      {incarcare ? (
        <p className="stare">
          Se încarcă destinațiile...
        </p>
      ) : eroare ? (
        <p className="stare eroare">
          A apărut o eroare: {eroare}
        </p>
      ) : (
        <>
          {eroareOperatie && <p className="stare eroare" role="alert">{eroareOperatie}</p>}
          <Rezumat
            total={destinatii.length}
            nevizitate={nevizitate.length}
            zile={totalZile(nevizitate)}
          />

          {poateModifica && <FormularDestinatie onAdd={handleAdd} seTrimite={seTrimite} />}

          {/* EXERCITIUL 3a - Bara de cautare */}
          <Cautare
            valoare={cautare}
            onChange={setCautare}
          />

          {/* EXERCITIUL 3c - Lista goala */}
          {destinatii.length === 0 ? (
            <p className="gol">
              Nu există destinații.

            </p>
          ) : destinatiiAfisate.length === 0 ? (
            <p className="gol">
              Niciun rezultat pentru «{cautare}».
            </p>
          ) : (
            <ListaDestinatii
              destinatii={destinatiiAfisate}
              onToggle={poateModifica ? handleToggle : undefined}
              onDelete={poateModifica ? handleDelete : undefined}
            />
          )}
        </>
      )}
    </>
  );
}
