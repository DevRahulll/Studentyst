import Razorpay from "razorpay";

export class PaymentConfigError extends Error {
    statusCode = 503;
}

export const isRazorpayConfigured = (): boolean =>
    Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);

let client: Razorpay | null = null;

export const getRazorpay = (): Razorpay => {
    if (!isRazorpayConfigured()) {
        throw new PaymentConfigError("Payments are not set up yet.");
    }

    client ??= new Razorpay({
        key_id: process.env.RAZORPAY_KEY_ID!,
        key_secret: process.env.RAZORPAY_KEY_SECRET!,
    });
    return client;
};
