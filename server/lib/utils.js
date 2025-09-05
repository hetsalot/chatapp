import jwt from "jsonwebtoken";

// function to generate jwt token
export const generateToken = (userId) => {
  if (!process.env.JWT_SECRET) {
    throw new Error("❌ JWT_SECRET is not defined");
  }

  const token = jwt.sign(
    { userId },
    process.env.JWT_SECRET, // ✅ fix here
    { expiresIn: "7d" }     // optional expiry
  );
  return token;
};
