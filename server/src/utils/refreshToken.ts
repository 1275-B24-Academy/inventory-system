import crypto from "node:crypto";

function createRefreshToken(): string {
  return crypto.randomBytes(32).toString("hex");
}

function hashRefreshToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export { createRefreshToken, hashRefreshToken };
