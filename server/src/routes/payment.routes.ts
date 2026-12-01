import { Router } from "express";
import { requireAuth } from "../middlewares/auth.middleware.js";
import {
    createOrder,
    myPayments,
    verifyPayment,
} from "../controllers/payment.controller.js";

const paymentRouter = Router();

paymentRouter.post("/create-order", requireAuth, createOrder);
paymentRouter.post("/verify", requireAuth, verifyPayment);
paymentRouter.get("/my", requireAuth, myPayments);

export default paymentRouter;
