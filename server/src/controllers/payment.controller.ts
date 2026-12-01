import { Response } from "express";
import crypto from "node:crypto";
import { getRazorpay, PaymentConfigError } from "../config/razorpay.js";
import { Payment } from "../models/payment.models.js";
import { enrollUserInCourse } from "../utils/enroll.js";
import { AuthRequest } from "../middlewares/auth.middleware.js";
import mongoose from "mongoose";
import { Course } from "../models/course.model.js";

const hmac = (secret: string, payload: string | Buffer): string =>
    crypto.createHmac("sha256", secret).update(payload).digest("hex");

const safeEqual = (a: string, b: string): boolean => {
    const left = Buffer.from(a);
    const right = Buffer.from(b);
    return left.length === right.length && crypto.timingSafeEqual(left, right);
};

//Razorpay SDK errors look like {statusCode, error:{description}}
const sendError = (res: Response, error: any, fallback: string): void => {
    if (error instanceof PaymentConfigError) {
        res.status(503).json({ message: error.message });
        return;
    }
    if (error.error.description) {
        res.status(502).json({
            message: `Razorpay: ${error.error.description}`,
        });
        return;
    }

    res.status(500).json({ message: error?.message || fallback });
};

const markPaid = async (
    payment: InstanceType<typeof Payment>,
    paymentId?: string,
    signature?: string,
): Promise<void> => {
    payment.status = "paid";
    payment.paidAt = payment.paidAt ?? new Date();
    if (paymentId) payment.razorpayPaymentId = paymentId;
    if (signature) payment.razorpaySignature = signature;
    await payment.save();

    await enrollUserInCourse(
        payment.user.toString(),
        payment.course.toString(),
    );
};

// POST /api/payments/create-order   { courseId }
// Creates a Razorpay order for a paid course. The price always comes from the
// database, never from the browser.
export const createOrder = async (
    req: AuthRequest,
    res: Response,
): Promise<void> => {
    try {
        const userId = req.user!.id;
        const { courseId } = req.body;

        if (!courseId || !mongoose.isValidObjectId(courseId)) {
            res.status(400).json({ message: "A valid courseId is required" });
            return;
        }

        const course = await Course.findById(courseId);
        if (!course) {
            res.status(404).json({ message: "Course not found" });
            return;
        }

        if (course.instructor.toString() === userId) {
            res.status(400).json({
                message: "This is your own course, so you already have access.",
            });
            return;
        }

        if (course.enrolledStudents.some((id) => id.toString() === userId)) {
            res.status(409).json({
                message: "You already enrolled in this course",
            });
        }

        const amount = Math.round((course.price || 0) * 100);
        if (amount <= 0) {
            res.status(400).json({
                message: "This course is free. Enroll without payment.",
            });
            return;
        }

        if (amount < 100) {
            res.status(400).json({
                message: "Razorpay needs a course price of at least Rs 1.",
            });
            return;
        }

        const razorpay = getRazorpay();
        const order = await razorpay.orders.create({
            amount,
            currency: "INR",
            receipt: `crs_${Date.now().toString(36)}_${userId.slice(-6)}`,
            notes: { courseId: course.id, userId },
        });

        await Payment.create({
            user: userId,
            course: course._id,
            instructor: course.instructor,
            courseTitle: course.title,
            amount,
            currency: "INR",
            razorpayOrderId: order.id,
            status: "created",
        });

        res.status(201).json({
            success: true,
            keyId: process.env.RAZORPAY_KEY_ID,
            order: {
                id: order.id,
                amount: order.amount,
                currency: order.currency,
            },
            course: { _id: course.id, title: course.title },
        });
    } catch (error) {
        sendError(res, error, "Could not start the payment");
    }
};

// POST /api/payments/verify
//   { razorpay_order_id, razorpay_payment_id, razorpay_signature }
// Checks the signature Razorpay returned to the browser, then enrolls.
export const verifyPayment = async (
    req: AuthRequest,
    res: Response,
): Promise<void> => {
    try {
        const userId = req.user!.id;
        const {
            razorpay_order_id: orderId,
            razorpay_payment_id: paymentId,
            razorpay_signature: signature,
        } = req.body;

        if (!orderId || !paymentId || !signature) {
            res.status(400).json({ message: "Payment details are missing" });
            return;
        }

        const payment = await Payment.findOne({
            razorpayOrderId: String(orderId),
            user: userId,
        });
        if (!payment) {
            res.status(404).json({ message: "Order not found" });
            return;
        }

        //todo for future if already confirmed (by webhhok) just make sure the enrollment exist and answer with success
        if (payment.status === "paid") {
            await enrollUserInCourse(userId, payment.course.toString());
            res.json({ success: true, courseId: payment.course });
            return;
        }

        const secret = process.env.RAZORPAY_KEY_SECRET;
        if (!secret) throw new PaymentConfigError("Payments are not set up");

        const expected = hmac(secret, `${orderId}|${paymentId}`);
        if (!safeEqual(expected, String(signature))) {
            res.status(400).json({ message: "Payment verification failed" });
            return;
        }

        const course = await Course.findById(payment.course);
        if (!course) {
            res.status(404).json({
                message: "This course no longer exists. Contact support",
            });
            return;
        }

        await markPaid(payment, String(paymentId), String(signature));
        res.json({ success: true, courseId: course.id });
    } catch (error) {
        sendError(res, error, "Could not verify the payment");
    }
};

export const myPayments = async (
    req: AuthRequest,
    res: Response,
): Promise<void> => {
    try {
        const payments = await Payment.find({
            user: req.user!.id,
            status: "paid",
        })
            .sort({ paidAt: -1 })
            .limit(50);

        res.json({
            success: true,
            payments: payments.map((p) => ({
                _id: p.id,
                courseId: p.course,
                courseTitle: p.courseTitle,
                amount: p.amount / 100,
                currency: p.currency,
                paidAt: p.paidAt,
                razorpaymentId: p.razorpayPaymentId,
            })),
        });
    } catch (error) {
        sendError(res, error, "Could not fetch yours payment");
    }
};
