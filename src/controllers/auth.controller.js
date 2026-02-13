import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import LogUser from "../models/user.model.js";
import dotenv from "dotenv";

dotenv.config();

const secret = process.env.JWT_SECRET;

export const signup = async (req, res) => {
  try {
    const { username, email, password } = req.body;
    const user = await LogUser.create({ username, email, password });
    res.status(201).json({ message: "User registered successfully!" });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
};

export const signin = async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await LogUser.findOne({ where: { email } });

    if (user && (await bcrypt.compare(password, user.password))) {
      const token = jwt.sign({ userId: user.id, email: user.email }, secret, {
        expiresIn: "24h",
      });
      res.cookie("authcookie", token, {
        httpOnly: true,
        maxAge: 3600000,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict", // Helps prevent CSRF attacks
      });
      return res
        .status(200)
        .json({
          message: "Login successful",
          user: { id: user.id, username: user.username, email: user.email },
        });
    }
    return res.status(400).send("Invalid credentials");
  } catch (error) {
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
};
