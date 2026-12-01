import { Router } from "express";
import {
    changePassword,
    getProfile,
    login,
    logout,
    register,
    updateProfile,
} from "../controllers/auth.controller.js";
import { requireAuth } from "../middlewares/auth.middleware.js";

const authRouter = Router();

authRouter.post("/register", register);
authRouter.post("/login", login);
authRouter.get("/me", requireAuth, getProfile);
authRouter.post("/logout", requireAuth, logout);
authRouter.put("/profile", requireAuth, updateProfile);
authRouter.put("/password", requireAuth, changePassword);

export default authRouter;
