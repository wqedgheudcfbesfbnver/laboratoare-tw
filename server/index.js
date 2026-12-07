import express from "express";
import { db, initializeazaBaza } from "./db.js";
import auth from "./rute/auth.js";
import destinatii from "./rute/destinatii.js";

const app = express();
app.use(express.json());
app.use("/api/destinatii", destinatii);
app.use("/api/auth", auth);
app.use((eroare, _req, res, next) => {
  if (res.headersSent) return next(eroare);
  if (eroare.type === "entity.parse.failed") {
    return res.status(400).json({ mesaj: "Corpul cererii trebuie sa fie JSON valid." });
  }
  if (eroare.status === 413) {
    return res.status(413).json({ mesaj: "Corpul cererii este prea mare." });
  }
  console.error(eroare);
  return res.status(500).json({ mesaj: "Eroare interna de server." });
});

try {
  if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET lipseste din server/.env.");
  await initializeazaBaza();
  const port = Number(process.env.PORT || 3001);
  app.listen(port, "127.0.0.1", () => console.log(`API: http://127.0.0.1:${port}/api`));
} catch (eroare) {
  console.error(eroare);
  await db.end();
  process.exitCode = 1;
}
