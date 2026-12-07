export async function trimite(cale, { method = "GET", corp, token } = {}) {
  const headers = {};
  if (corp !== undefined) headers["Content-Type"] = "application/json";
  if (typeof token === "string" && token) headers.Authorization = `Bearer ${token}`;

  const raspuns = await fetch(`/api${cale}`, {
    method,
    headers,
    body: JSON.stringify(corp)
  });

  if (raspuns.status === 401) {
    throw new Error("Serverul a refuzat operația: sesiunea nu este valabilă.");
  }
  if (!raspuns.ok) {
    const date = await raspuns.json().catch(() => null);
    throw new Error(date?.mesaj ?? `Serverul a răspuns cu ${raspuns.status}`);
  }
  if (raspuns.status !== 204) return raspuns.json();
}
