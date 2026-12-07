import { trimite } from "./client.js";

const cale = "/destinatii";

export function getDestinatii() {
  return trimite(cale);
}

export function postDestinatie(destinatie, token) {
  return trimite(cale, { method: "POST", corp: destinatie, token });
}

export function patchVizitat(id, vizitat, token) {
  return trimite(`${cale}/${encodeURIComponent(id)}`, {
    method: "PATCH",
    corp: { vizitat },
    token
  });
}

export function deleteDestinatie(id, token) {
  return trimite(`${cale}/${encodeURIComponent(id)}`, { method: "DELETE", token });
}
