//loads Razorpay's checkout script once, and describe the bits of it we use.

const CHECKOUT_SRC = "https://checkout.razorpay.com/v1/checkout.js";

export interface RazorpaySuccess {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
}

export interface RazorpayOptions {
    key: string;
    order_id: string;
    amount: number;
    currency: string;
    name: string;
    description: string;
    prefill?: { name?: string; email?: string };
    theme?: { color?: string };
    handler: (response: RazorpaySuccess) => void;
    modal?: { ondismiss?: () => void };
}

export interface RazorpayInstance {
    open: () => void;
    on: (
        event: "payment.failed",
        callback: (response: { error: { description: string } }) => void,
    ) => void;
}

let loading: Promise<void> | null = null;

declare global {
    interface Window {
        Razorpay?: new (options: RazorpayOptions) => RazorpayInstance;
    }
}

export const loadRazorpay = (): Promise<void> => {
    if (window.Razorpay) return Promise.resolve();
    loading ??= new Promise<void>((resolve, reject) => {
        const script = document.createElement("script");
        script.src = CHECKOUT_SRC;
        script.async = true;
        script.onload = () => resolve();
        script.onerror = () => {
            loading = null; //aloow another try;
            script.remove();
            reject(
                new Error(
                    "Could not load the payment window. Check your internet connection and try again.",
                ),
            );
        };
        document.body.appendChild(script);
    });
    return loading;
};
