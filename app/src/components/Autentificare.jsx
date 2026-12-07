import { useState } from "react";
import { autentifica, inregistreaza } from "../api/auth.js";

export default function Autentificare({ onSesiune }) {
  const [contNou, setContNou] = useState(false);
  const [email, setEmail] = useState("");
  const [parola, setParola] = useState("");
  const [eroare, setEroare] = useState("");
  const [mesaj, setMesaj] = useState("");
  const [seTrimite, setSeTrimite] = useState(false);

  function schimbaModul(mod) {
    setContNou(mod);
    setParola("");
    setEroare("");
    setMesaj("");
  }

  async function trimite(event) {
    event.preventDefault();
    setSeTrimite(true);
    setEroare("");
    setMesaj("");

    const credentiale = { email: email.trim().toLowerCase(), parola };
    try {
      if (contNou) {
        const cont = await inregistreaza(credentiale);
        schimbaModul(false);
        setEmail(cont.email);
        setMesaj("Cont creat. Acum te poți autentifica.");
      } else {
        const { token } = await autentifica(credentiale);
        onSesiune({ rol: "utilizator", email: credentiale.email, token });
      }
    } catch (error) {
      setEroare(error.message);
    } finally {
      setSeTrimite(false);
    }
  }

  return (
    <section className="autentificare card" aria-label="Autentificare">
      <div className="actiuni-cont" role="group" aria-label="Mod de autentificare">
        <button type="button" aria-pressed={!contNou} disabled={seTrimite} onClick={() => schimbaModul(false)}>
          Am deja cont
        </button>
        <button type="button" aria-pressed={contNou} disabled={seTrimite} onClick={() => schimbaModul(true)}>
          Cont nou
        </button>
      </div>

      <form className="formular formular-cont" onSubmit={trimite}>
        <label className="camp">
          Email
          <input type="email" name="email" autoComplete="email" required maxLength={150}
            value={email} onChange={(event) => setEmail(event.target.value)} />
        </label>
        <label className="camp">
          Parolă
          <input type="password" name="parola" required minLength={contNou ? 8 : undefined}
            autoComplete={contNou ? "new-password" : "current-password"}
            value={parola} onChange={(event) => setParola(event.target.value)} />
        </label>
        <button type="submit" disabled={seTrimite}>
          {contNou ? "Creează cont" : "Autentifică-te"}
        </button>
      </form>

      {eroare && <p className="stare eroare" role="alert">{eroare}</p>}
      {mesaj && <p className="stare" role="status">{mesaj}</p>}
      <button className="actiune-vizitator" type="button" disabled={seTrimite}
        onClick={() => onSesiune({ rol: "vizitator" })}>
        Continuă ca vizitator
      </button>
    </section>
  );
}
