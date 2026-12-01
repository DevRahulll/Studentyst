import { useCallback, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { formatPrice } from "../config/format";
import { api, getErrorMessage } from "../config/api";
import toast from "react-hot-toast";
import { loadRazorpay } from "../config/razorpay";
import type { CheckoutOrder } from "../types";

interface CourseLike {
    _id: string;
    price: number;
}

/**
 * The enroll button's behaviour, shared by the course page and the player.
 *  - free course: enrolls straight away
 *  - paid course: creates a Razorpay order, opens the Razorpay payment window,
 *    then asks the server to verify the payment (which enrolls the student)
 * `onEnrolled` runs once the student really is enrolled.
 */
export const useEnroll = (
    course: CourseLike | null,
    onEnrolled: () => void,
) => {
    const { user, openAuthModal } = useAuth();
    const [enrolling, setEnrolling] = useState(false);

    const isPaid = !!course && course.price > 0;
    const label = isPaid
        ? `Enroll for ${formatPrice(course.price)}`
        : "Enroll for free";

    const enroll = useCallback(async () => {
        if (!course || enrolling) return;
        if (!user) {
            openAuthModal("login");
            return;
        }

        setEnrolling(true);
        try {
            if (!isPaid) {
                await api.post(`/api/courses/${course._id}/enroll`);
                toast.success("You're enrolled");
                onEnrolled();
            }

            // 1. the server creates the order (the price comes from the database)
            // 2. we load Razorpay's script in parallel

            const [{ data }] = await Promise.all([
                api.post<CheckoutOrder>("api/payments/create-order", {
                    courseId: course._id,
                }),
                loadRazorpay(),
            ]);

            // 3. open the Razorpay payment window and wait for it to finish
            await new Promise<void>((resolve, reject) => {
                let paid = false;
                const checkout = new window.Razorpay!({
                    key: data.keyId,
                    order_id: data.order.id,
                    amount: data.order.amount,
                    currency: data.order.currency,
                    name: "Studentyst",
                    description: data.course.title,
                    prefill: { name: user.name, email: user.email },
                    theme: { color: "#ff7a1a" },
                    handler: async (response) => {
                        paid = true;
                        try {
                            // 4. the server checks Razorpay's signature, then enrolls
                            await api.post("/api/payments/verify", response);
                            toast.success(
                                "Payments successful. You're enrolled",
                            );
                            onEnrolled();
                            resolve();
                        } catch (err) {
                            // 400 = the server rejected the payment details.
                            // Anything else (network, 5xx) means we couldn't
                            // reach a verdict even though Razorpay took the money.
                            if (
                                (err as { statusCode?: number }).statusCode ===
                                400
                            ) {
                                reject(err);
                            } else {
                                reject(
                                    new Error(
                                        `Your payment (${response.razorpay_payment_id})went through but we couldn't confirm it yet. Refresh in a minute. If the course is still locked, contact support with that payment id.`,
                                    ),
                                );
                            }
                        }
                    },

                    modal: {
                        ondismiss: () => {
                            if (!paid) toast("Payment cancelled");
                            resolve();
                        },
                    },
                });

                checkout.on("payment.failed", (response) =>
                    toast.error(
                        response.error?.description ||
                            "The payment failed. Try again.",
                    ),
                );
                checkout.open();
            });
        } catch (err) {
            // the server says "already enrolled" with 409: just let them in
            if ((err as { statusCode?: number }).statusCode === 409) {
                toast.success("You're already enrolled");
                onEnrolled();
            } else {
                toast.error(
                    getErrorMessage(err, "Could not complete the enrollment"),
                    { duration: 8000 },
                );
            }
        } finally {
            setEnrolling(false);
        }
    }, [course, enrolling, user, isPaid, openAuthModal, onEnrolled]);

    return { enroll, enrolling, label, isPaid };
};
