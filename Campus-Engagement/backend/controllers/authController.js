import User from "../models/user.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { createAuditLog } from "../services/auditService.js";
import { sendWelcomeEmail } from "../services/emailTriggerService.js";

const registerUser = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    const isEmailExist = await User.findOne({ email });

    if (isEmailExist) {
      return res.status(400).json({ message: "user already exist" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role,
    });

    await createAuditLog({
      user: user._id,
      action: "register",
      entityType: "User",
      entityId: user._id,
      metadata: { email: user.email, role: user.role },
      req,
    });

    sendWelcomeEmail(user);

    res.status(201).json({ message: "user created successfully", user });
  } catch (error) {
    console.log(error);

    res.status(500).json({ message: "some error happen" });
  }
};

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "user does not exist" });
    }

    const checkPassword = await bcrypt.compare(password, user.password);
    if (!checkPassword) {
      return res.status(400).json({ message: "invalid credentials" });
    }

    const token = jwt.sign(
      {
        id: user._id,
        role: user.role,
      },
      process.env.JWT_SECRET,
      { expiresIn: 60 * 60 },
    );

    await createAuditLog({
      user: user._id,
      action: "login",
      entityType: "User",
      entityId: user._id,
      metadata: { email: user.email },
      req,
    });

    res
      .status(200)
      .cookie("token", token, {
        httpOnly: true,
        secure: true,
        maxAge: 7 * 24 * 60 * 60 * 1000,
      })
      .json({ message: "login successful" });
  } catch (error) {
    console.log(error);

    res.status(500).json({ message: "some error happen" });
  }
};

const logoutUser = async (req, res) => {
  try {
    if (req.user?.id) {
      await createAuditLog({
        user: req.user.id,
        action: "logout",
        entityType: "User",
        entityId: req.user.id,
        req,
      });
    }

    res
      .status(200)
      .clearCookie("token", {
        httpOnly: true,
        secure: false,
      })
      .json({
        message: "logout successful",
      });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "some error happened",
    });
  }
};

const getMe = async (req, res) => {
  try {
    const id = req.user.id;

    const user = await User.findOne({ _id: id }).select("-password");

    res.status(200).json(user);
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "some error happened",
    });
  }
};

export { registerUser, loginUser, logoutUser,getMe };
