import { SignJWT, jwtVerify } from "jose";
import QRCode from "qrcode";

const SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "citizenid-hackathon-secret-key-2026"
);

export async function signCitizenQrToken(payload: {
  citizenId: string;
  lagId: string;
}) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("24h")
    .sign(SECRET);
}

export async function verifyCitizenQrToken(token: string) {
  try {
    const { payload } = await jwtVerify(token, SECRET);
    return payload as { citizenId: string; lagId: string };
  } catch {
    return null;
  }
}

export async function generateQrDataUrl(text: string) {
  return QRCode.toDataURL(text, {
    width: 220,
    margin: 2,
    color: { dark: "#0f172a", light: "#ffffff" },
  });
}
