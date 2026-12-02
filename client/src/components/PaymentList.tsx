import { formatDate, formatMoney } from "../config/format";
import type { DashboardPayment } from "../types";
import Avatar from "./Avatar";

function PaymentList({
    payments,
    empty,
}: {
    payments: DashboardPayment[];
    empty: string;
}) {
    if (payments.length === 0)
        return <p className="mt-4 text-sm text-muted">{empty}</p>;

    return (
        <ul className="mt-3 divide-y divide-line-soft">
            {payments.map((p) => (
                <li key={p._id} className="flex items-center gap-3 py-3">
                    <Avatar
                        name={p.buyer?.name ?? "?"}
                        src={p.buyer?.avatar}
                        className="size-9 text-xs"
                    />
                    <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">
                            {p.buyer?.name ?? "Deleted user"}
                        </p>
                        <p className="truncate text-xs text-muted">
                            {p.courseTitle}
                        </p>
                    </div>
                    <div className="shrink-0 text-right">
                        <p className="text-sm font-semibold">
                            {formatMoney(p.amount)}
                        </p>
                        <p className="text-xs text-muted">
                            {formatDate(p.paidAt ?? p.createdAt)}
                        </p>
                    </div>
                </li>
            ))}
        </ul>
    );
}

export default PaymentList;
