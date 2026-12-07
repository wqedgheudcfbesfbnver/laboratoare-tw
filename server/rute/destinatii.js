import { randomUUID } from "node:crypto";
import { Router } from "express";
import { cereToken } from "../autentificare.js";
import { db } from "../db.js";

const router = Router();

router.get("/", async (_req, res) => {
  const randuri = await db.query(
    "SELECT id, oras, tara, zile, vizitat FROM destinatii ORDER BY ordine"
  );
  res.json(randuri.map((rand) => ({ ...rand, vizitat: Boolean(rand.vizitat) })));
});

router.post("/", cereToken, async (req, res) => {
  const { oras, tara, zile, vizitat = false } = req.body || {};
  const nume = typeof oras === "string" ? oras.trim() : "";
  const taraCurata = typeof tara === "string" ? tara.trim() : "";
  if (nume.length < 2 || nume.length > 255 || !taraCurata || taraCurata.length > 255 ||
      !Number.isInteger(zile) || zile < 1 || zile > 30 || typeof vizitat !== "boolean") {
    return res.status(400).json({ mesaj: "Datele destinatiei sunt invalide." });
  }

  const id = randomUUID();
  await db.query("INSERT INTO destinatii (id, oras, tara, zile, vizitat) VALUES (?, ?, ?, ?, ?)",
    [id, nume, taraCurata, zile, vizitat]);
  return res.status(201).json({ id, oras: nume, tara: taraCurata, zile, vizitat });
});

router.patch("/:id", cereToken, async (req, res) => {
  const { vizitat } = req.body || {};
  if (typeof vizitat !== "boolean") {
    return res.status(400).json({ mesaj: "Campul vizitat trebuie sa fie boolean." });
  }

  const { id } = req.params;
  const conexiune = await db.getConnection();
  try {
    await conexiune.beginTransaction();
    const [destinatie] = await conexiune.query(
      "SELECT id, oras, tara, zile FROM destinatii WHERE id = ? FOR UPDATE", [id]
    );
    if (destinatie) {
      await conexiune.query("UPDATE destinatii SET vizitat = ? WHERE id = ?", [vizitat, id]);
    }
    await conexiune.commit();
    if (!destinatie) return res.status(404).json({ mesaj: "Destinatia nu exista." });
    return res.json({ ...destinatie, vizitat });
  } catch (eroare) {
    await conexiune.rollback();
    throw eroare;
  } finally {
    conexiune.release();
  }
});

router.delete("/:id", cereToken, async (req, res) => {
  const rezultat = await db.query("DELETE FROM destinatii WHERE id = ?", [req.params.id]);
  if (!rezultat.affectedRows) return res.status(404).json({ mesaj: "Destinatia nu exista." });
  return res.sendStatus(204);
});

export default router;
