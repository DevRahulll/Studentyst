import { useState } from "react";
import { formatDate, formatMoney } from "../../config/format";
import { useApi } from "../../hooks/useApi";
import type { DashboardPayment } from "../../types";
import Avatar from "../../components/Avatar";
import Pagination from "../../components/Pagination";
import { ErrorState } from "../../components/ui";

interface PaymentsResponse {
    payments: DashboardPayment[];
    total: number;
    page: number;
    pages: number;
}

const STATUSES = [
    { id: "paid", label: "Paid" },
    { id: "created", label: "Not completed" },
    { id: "failed", label: "Failed" },
] as const;

const badge: Record<DashboardPayment["status"], string> = {
    paid: "bg-good/15 text-good",
    created: "bg-accent/15 text-accent",
    failed: "bg-bad/15 text-bad",
};
const badgeText: Record<DashboardPayment["status"], string> = {
    paid: "Paid",
    created: "Not completed",
    failed: "Failed",
};

const columns =
    "md:grid-cols-[110px_minmax(0,1fr)_minmax(0,1fr)_100px_150px_120px]";

function AdminPayments() {
    const [status, setStatus] = useState<string>("paid");
    const [page, setPage] = useState(1);
    const { data, error, loading, reload } = useApi<PaymentsResponse>(
        "/api/dashboard/admin/payments",
        { status, page, limit: 12 },
    );

    return (
        <section>
            <div className="flex flex-wrap gap-2" role="group">
                {STATUSES.map((s) => (
                    <button
                        key={s.id}
                        onClick={() => {
                            setStatus(s.id);
                            setPage(1);
                        }}
                        className={`chip ${status === s.id ? "chip-active" : ""}`}
                    >
                        {s.label}
                    </button>
                ))}
            </div>
            {status === "created" && (
                <p className="mt-3 text-sm text-muted">
                    Orders that were started but never paid, for example when
                    someone closed the Razorpay window.
                </p>
            )}

            <div
                className={`panel mt-5 overflow-hidden transition-opacity ${loading && data ? "opacity-60" : ""}`}
            >
                {error && !data ? (
                    <div className="p-6">
                        <ErrorState message={error} onRetry={reload} />
                    </div>
                ) : !data ? (
                    <div className="space-y-3 p-6">
                        {Array.from({ length: 5 }, (_, i) => (
                            <div key={i} className="skeleton h-12" />
                        ))}
                    </div>
                ) : data.payments.length === 0 ? (
                    <p className="p-10 text-center text-muted">
                        Nothing here yet.
                    </p>
                ) : (
                    <>
                        <div
                            className={`hidden gap-4 border-b border-line bg-raised/60 px-5 py-2.5 text-sm font-medium text-muted md:grid ${columns}`}
                        >
                            <span>Date</span>
                            <span>Buyer</span>
                            <span>Course</span>
                            <span>Amount</span>
                            <span>Payment id</span>
                            <span>Status</span>
                        </div>
                        <ul className="divide-y divide-line-soft">
                            {data.payments.map((p) => (
                                <li
                                    key={p._id}
                                    className={`flex flex-wrap items-center gap-x-5 gap-y-2 px-5 py-3.5 md:grid md:gap-x-4 ${columns}`}
                                >
                                    <span className="text-sm text-muted">
                                        {formatDate(p.paidAt ?? p.createdAt)}
                                    </span>
                                    <div className="flex min-w-0 items-center gap-2.5">
                                        <Avatar
                                            name={p.buyer?.name ?? "?"}
                                            src={p.buyer?.avatar}
                                            className="size-8 text-xs"
                                        />
                                        <div className="min-w-0">
                                            <p className="truncate text-sm font-medium">
                                                {p.buyer?.name ??
                                                    "Deleted user"}
                                            </p>
                                            <p className="truncate text-xs text-muted">
                                                {p.buyer?.email}
                                            </p>
                                        </div>
                                    </div>
                                    <span className="truncate text-sm">
                                        {p.courseTitle}
                                    </span>
                                    <span className="text-sm font-semibold">
                                        {formatMoney(p.amount)}
                                    </span>
                                    <span className="truncate font-mono text-xs text-muted">
                                        {p.razorpayPaymentId || "-"}
                                    </span>
                                    <span>
                                        <span
                                            className={`rounded-full px-2.5 py-1 text-xs font-medium ${badge[p.status]}`}
                                        >
                                            {badgeText[p.status]}
                                        </span>
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </>
                )}
            </div>

            {data && (
                <Pagination
                    page={data.page}
                    pages={data.pages}
                    total={data.total}
                    onChange={setPage}
                />
            )}
        </section>
    );
}

export default AdminPayments;
