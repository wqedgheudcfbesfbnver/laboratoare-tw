import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { db } from "../db.js";

const router = Router();
const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/u;
const mesajAutentificare = "Email sau parol\u0103 gre\u0219ite.";
const hashRezerva = await bcrypt.hash("parola-de-rezerva", 10);

function citesteCredentiale(body) {
  const { email, parola } = body || {};
  const adresa = typeof email === "string" ? email.trim().toLowerCase() : "";
  if (adresa.length > 150 || !emailValid.test(adresa) || typeof parola !== "string") {
    return null;
  }
  return { email: adresa, parola };
}

router.post("/inregistrare", async (req, res) => {
  const date = citesteCredentiale(req.body);
  if (!date || [...date.parola].length < 8 || bcrypt.truncates(date.parola)) {
    return res.status(400).json({ mesaj: "Email invalid sau parola trebuie sa aiba minimum 8 caractere si maximum 72 de octeti UTF-8." });
  }

  const { email, parola } = date;
  const parolaHash = await bcrypt.hash(parola, 10);
  try {
    const { insertId: id } = await db.query(
      "INSERT INTO utilizatori (email, parola_hash) VALUES (?, ?)",
      [email, parolaHash]
    );
    return res.status(201).json({ id, email });
  } catch (eroare) {
    if (eroare.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ mesaj: "Emailul este deja inregistrat." });
    }
    throw eroare;
  }
});

router.post("/autentificare", async (req, res) => {
  const date = citesteCredentiale(req.body);
  if (!date || bcrypt.truncates(date.parola)) {
    return res.status(401).json({ mesaj: mesajAutentificare });
  }

  const { email, parola } = date;
  const [utilizator] = await db.query(
    "SELECT id, email, parola_hash FROM utilizatori WHERE email = ?",
    [email]
  );
  const corecta = await bcrypt.compare(parola, utilizator?.parola_hash ?? hashRezerva);
  if (!utilizator || !corecta) {
    return res.status(401).json({ mesaj: mesajAutentificare });
  }

  const token = jwt.sign({ email: utilizator.email }, process.env.JWT_SECRET, {
    subject: String(utilizator.id),
    expiresIn: "2h"
  });
  return res.json({ token });
});

export default router;
