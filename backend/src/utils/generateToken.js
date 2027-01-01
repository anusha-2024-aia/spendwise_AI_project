import jwt from "jsonwebtoken";

// Creates a signed JWT token containing the user's MongoDB ID
export function generateToken(userId, rememberMe = true) {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET is missing in backend/.env");
  }

  return jwt.sign({ id: userId }, secret, {
    expiresIn: rememberMe ? process.env.JWT_EXPIRES_IN || "30d" : "1d",
  });
}
