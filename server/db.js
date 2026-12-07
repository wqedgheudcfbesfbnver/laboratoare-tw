import { readFile } from "node:fs/promises";
import mariadb from "mariadb";

export const db = mariadb.createPool({
  host: process.env.DB_HOST || "127.0.0.1",
  port: Number(process.env.DB_PORT || 3307),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: "city_explorer",
  insertIdAsNumber: true
});

export async function initializeazaBaza() {
  const schema = await readFile(new URL("./schema.sql", import.meta.url), "utf8");
  for (const instructiune of schema.split(";").map((sql) => sql.trim()).filter(Boolean)) {
    await db.query(instructiune);
  }

  const conexiune = await db.getConnection();
  try {
    await conexiune.beginTransaction();
    const rezultat = await conexiune.query(
      "INSERT IGNORE INTO importuri (sursa) VALUES (?)",
      ["app/db.json"]
    );
    if (rezultat.affectedRows === 1) {
      const date = JSON.parse(await readFile(new URL("../app/db.json", import.meta.url), "utf8"));
      for (const { id, oras, tara, zile, vizitat } of date.destinatii) {
        await conexiune.query(
          "INSERT INTO destinatii (id, oras, tara, zile, vizitat) VALUES (?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE id = id",
          [String(id), oras, tara, zile, vizitat]
        );
      }
      for (const { id, oras, tara, pret } of date.orase) {
        await conexiune.query(
          "INSERT INTO orase (id, oras, tara, pret) VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE id = id",
          [String(id), oras, tara, pret]
        );
      }
    }
    await conexiune.commit();
  } catch (eroare) {
    await conexiune.rollback();
    throw eroare;
  } finally {
    conexiune.release();
  }
}
