import { Request, Response } from "express";
import { z } from "zod";
import { registerUser, loginUser } from "../services/authService";

const registerSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().toLowerCase(),
  password: z.string().min(8).refine(
    (value) => Buffer.byteLength(value, "utf8") <= 72,
    "Password must not exceed 72 bytes"
  )
});

export const register = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const result = registerSchema.safeParse(req.body);

    if (!result.success) {
      res.status(400).json({
        success: false,
        message: "Invalid registration details",
        errors: result.error.issues
      });
      return;
    }

    const { name, email, password } = result.data;

    const user = await registerUser(name, email, password);

    if (!user) {
      res.status(409).json({
        success: false,
        message: "Email already registered"
      });
      return;
    }

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      user
    });
  } catch (error) {
    if ((error as { code?: number }).code === 11000) {
      res.status(409).json({
        success: false,
        message: "Email already registered"
      });
      return;
    }

    console.error("Registration failed");

    res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};

const loginSchema = z.object({
  email: z.string().trim().email().toLowerCase(),
  password: z.string().min(1).refine(
    (value) => Buffer.byteLength(value, "utf8") <= 72
  )
});

export const login = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const result = loginSchema.safeParse(req.body);

    if (!result.success) {
      res.status(400).json({
        success: false,
        message: "Invalid login details"
      });
      return;
    }

    const { email, password } = result.data;
    const data = await loginUser(email, password);

    if (!data) {
      res.status(401).json({
        success: false,
        message: "Invalid email or password"
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Login successful",
      ...data
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};