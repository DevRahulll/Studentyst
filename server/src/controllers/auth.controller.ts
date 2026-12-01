import { Request, Response } from "express";
import { User } from "../models/user.model.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { AuthRequest } from "../middlewares/auth.middleware.js";
import { Course } from "../models/course.model.js";

const publicUser = (user: any) => ({
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    avatar: user.avatar || "",
    bio: user.bio || "",
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
});

const sendTokenResponse = (user: any, statusCode: number, res: Response) => {
    const token = jwt.sign(
        { id: user._id, role: user.role },
        process.env.JWT_SECRET_KEY || "fallback_secret",
        {
            expiresIn: "1d",
        },
    );

    res.cookie("token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 1 * 24 * 60 * 60 * 1000,
    });

    res.status(statusCode).json({
        success: true,
        user: publicUser(user),
    });
};

export const register = async (req: Request, res: Response): Promise<void> => {
    try {
        const { name, email, password, role } = req.body;
        if (!name || !email || !password) {
            res.status(400).json({
                message: "Please provide all required fields",
            });
            return;
        }

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            res.status(400).json({
                message: "Email already in use",
            });
            return;
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            name,
            email,
            password: hashedPassword,
            role: role === "instructor" ? "instructor" : "student",
        });

        sendTokenResponse(user, 201, res);
    } catch (error: any) {
        res.status(500).json({
            message: error.message,
        });
    }
};

export const login = async (req: Request, res: Response): Promise<void> => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            res.status(400).json({
                message: "Please provide all email and password",
            });
            return;
        }

        const user = await User.findOne({ email });
        if (!user || !(await bcrypt.compare(password, user.password))) {
            res.status(401).json({
                message: "Invalid email or password",
            });
            return;
        }

        sendTokenResponse(user, 200, res);
    } catch (error: any) {
        res.status(500).json({
            message: error.message,
        });
    }
};

export const getProfile = async (
    req: AuthRequest,
    res: Response,
): Promise<void> => {
    try {
        const user = await User.findById(req.user?.id).select("-password");

        if (!user) {
            res.status(404).json({ message: "User not found" });
            return;
        }

        res.json({ success: true, user: publicUser(user) });
    } catch (error: any) {
        res.status(505).json({ message: error.message });
    }
};

export const logout = async (_req: Request, res: Response): Promise<void> => {
    res.clearCookie("token", {
        httpOnly: true,
        sameSite: "lax",
    });

    res.json({ success: true, message: "Logged out succesfully" });
};

export const updateProfile = async (
    req: AuthRequest,
    res: Response,
): Promise<void> => {
    try {
        const user = await User.findById(req.user?.id);
        if (!user) {
            res.status(404).json({ message: "User not found" });
            return;
        }

        const { name, email, bio, avatar } = req.body;
        const previousName = user.name;

        if (name !== undefined) {
            const value = String(name).trim();
            if (!value || value.length > 80) {
                res.status(400).json({
                    message: "Name must be between 1 and 80 characters",
                });
                return;
            }
            user.name = value;
        }

        if (email !== undefined) {
            const value = String(email).trim().toLowerCase();
            if (!/^\S+@\S+\.\S+$/.test(value)) {
                res.status(400).json({
                    message: "Enter a valid email address",
                });
                return;
            }
            if (value !== user.email) {
                const taken = await User.findOne({
                    email: value,
                    _id: { $ne: user._id },
                });
                if (taken) {
                    res.status(400).json({ message: "Email already in use" });
                    return;
                }
                user.email = value;
            }
        }

        if (bio !== undefined) {
            const value = String(bio).trim();
            if (value.length > 300) {
                res.status(400).json({
                    message: "Bio can be at most 300 characters",
                });
                return;
            }
            user.bio = value;
        }

        if (avatar !== undefined) {
            const value = String(avatar).trim();
            if (value && !/^https?:\/\//i.test(value)) {
                res.status(400).json({
                    message: "Avatar must be an image URL",
                });
                return;
            }
            user.avatar = value; // an empty string removes the photo
        }

        await user.save();

        //courses store the instructor's name , so kept it in step
        if (user.name !== previousName) {
            await Course.updateMany(
                { instructor: user._id },
                { $set: { instructorName: user.name } },
            );
        }

        res.json({ success: true, user: publicUser(user) });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

// endpoint for change password
export const changePassword = async (
    req: AuthRequest,
    res: Response,
): Promise<void> => {
    try {
        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            res.status(400).json({
                message: "Enter your current and your new password",
            });
            return;
        }

        if (String(newPassword).length < 5) {
            res.status(400).json({
                message: "New password must be atleast 5 characters",
            });
            return;
        }

        const user = await User.findById(req.user?.id);
        if (!user) {
            res.status(404).json({ message: "user not found" });
            return;
        }

        if (!(await bcrypt.compare(String(currentPassword), user.password))) {
            res.status(400).json({ message: "Current password is incorrectt" });
            return;
        }

        user.password = await bcrypt.hash(String(newPassword), 10);
        await user.save();

        res.json({ success: true, message: "Password updated" });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};
