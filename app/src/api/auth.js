import { trimite } from "./client.js";

export function inregistreaza(credentiale) {
  return trimite("/auth/inregistrare", { method: "POST", corp: credentiale });
}

export function autentifica(credentiale) {
  return trimite("/auth/autentificare", { method: "POST", corp: credentiale });
}
