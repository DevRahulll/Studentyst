import mongoose, { InferSchemaType, Schema } from "mongoose";

const paymentSchema = new Schema(
    {
        user: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        course: { type: Schema.Types.ObjectId, ref: "Course", required: true },
        //after a course is deleted or renamed
        instructor: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        courseTitle: { type: String, required: true },
        amount: { type: Number, required: true },
        currency: { type: String, default: "INR" },
        razorpayOrderId: { type: String, required: true, unique: true },
        razorpayPaymentId: { type: String },
        razorpaySignature: { type: String },
        status: {
            type: String,
            enum: ["created", "paid", "failed"],
            default: "created",
        },
        paidAt: { type: Date },
    },
    { timestamps: true },
);

paymentSchema.index({ instructor: 1, status: 1, paidAt: -1 });
paymentSchema.index({ user: 1, status: 1, paidAt: -1 });

export type IPayment = InferSchemaType<typeof paymentSchema> & { _id: string };

export const Payment = mongoose.model("Payment", paymentSchema);
