import jwt from "jsonwebtoken";

export function cereToken(req, res, next) {
  const antet = req.get("Authorization");
  if (antet === undefined) {
    return res.status(401).json({ mesaj: "Lipsește tokenul." });
  }

  const potrivire = /^Bearer +([^\s,]+)$/i.exec(antet);
  const mesajInvalid = "Token invalid sau expirat.";
  if (!potrivire) {
    return res.status(401).json({ mesaj: mesajInvalid });
  }

  try {
    req.utilizator = jwt.verify(potrivire[1], process.env.JWT_SECRET, {
      algorithms: ["HS256"]
    });
  } catch {
    return res.status(401).json({ mesaj: mesajInvalid });
  }

  return next();
}
