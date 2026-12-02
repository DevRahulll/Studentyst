import { useSearchParams } from "react-router-dom";
import { useApi } from "../../hooks/useApi";
import type { AdminOverviewData } from "../../types";
import { ErrorState, Spinner } from "../../components/ui";
import StatCard from "../../components/StatCard";
import {
    BadgeIndianRupeeIcon,
    GraduationCapIcon,
    UsersIcon,
    VideoIcon,
} from "lucide-react";
import { formatMoney, plural } from "../../config/format";
import BarChart from "../../components/BarChart";
import PaymentList from "../../components/PaymentList";
import AdminUsers from "./AdminUsers";
import AdminCourses from "./AdminCourses";
import AdminPayments from "./AdminPayments";

const TABS = [
    { id: "overview", label: "Overview" },
    { id: "users", label: "Users" },
    { id: "courses", label: "Courses" },
    { id: "payments", label: "Payments" },
] as const;

function Overview() {
    const { data, error, loading, reload } = useApi<AdminOverviewData>(
        "/api/dashboard/admin",
    );

    if (!data) {
        return error ? (
            <ErrorState message={error} onRetry={reload} />
        ) : (
            <div className="grid min-h-[40vh] place-items-center text-primary">
                <Spinner className="size-8" />
            </div>
        );
    }

    const { stats, dailyRevenue, dailyUsers, topCourses, recentPayments } =
        data;
    const revenue30 = dailyRevenue.reduce((n, d) => n + d.revenue, 0);
    const users30 = dailyUsers.reduce((n, d) => n + d.count, 0);
    const topMax = Math.max(1, ...topCourses.map((c) => c.revenue));

    return (
        <div className={loading ? "opacity-60 transition-opacity" : ""}>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    label="Users"
                    value={stats.users}
                    hint={`${stats.students} students, ${stats.instructors} instructors, ${stats.admins} admin${stats.admins === 1 ? "" : "s"}`}
                    icon={<UsersIcon className="size-5" />}
                />
                <StatCard
                    label="Courses"
                    value={stats.courses}
                    hint={plural(stats.lectures, "lecture")}
                    icon={<VideoIcon className="size-5" />}
                />
                <StatCard
                    label="Enrollments"
                    value={stats.enrollments}
                    hint="Free and paid"
                    icon={<GraduationCapIcon className="size-5" />}
                />
                <StatCard
                    label="Revenue"
                    value={formatMoney(stats.revenue)}
                    hint={`From ${plural(stats.sales, "paid order")}`}
                    icon={<BadgeIndianRupeeIcon className="size-5" />}
                />
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-2">
                <section className="panel p-6">
                    <div className="flex items-end justify-between gap-3">
                        <h2 className="text-xl font-semibold">
                            Revenue, last 30 days
                        </h2>
                        <p className="font-display text-xl font-extrabold">
                            {formatMoney(revenue30)}
                        </p>
                    </div>
                    <div className="mt-6">
                        <BarChart
                            data={dailyRevenue.map((d) => ({
                                date: d.date,
                                value: d.revenue,
                            }))}
                            format={formatMoney}
                        />
                    </div>
                </section>

                <section className="panel p-6">
                    <div className="flex items-end justify-between gap-3">
                        <h2 className="text-xl font-semibold">
                            New users, last 30 days
                        </h2>
                        <p className="font-display text-xl font-extrabold">
                            {users30}
                        </p>
                    </div>
                    <div className="mt-6">
                        <BarChart
                            data={dailyUsers.map((d) => ({
                                date: d.date,
                                value: d.count,
                            }))}
                            format={(n) => plural(n, "user")}
                        />
                    </div>
                </section>
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-2">
                <section className="panel p-6">
                    <h2 className="text-xl font-semibold">
                        Top courses by revenue
                    </h2>
                    {topCourses.length === 0 ? (
                        <p className="mt-4 text-sm text-muted">
                            No paid orders yet. Your best selling courses will
                            be ranked here.
                        </p>
                    ) : (
                        <ol className="mt-4 space-y-4">
                            {topCourses.map((c) => (
                                <li key={c._id}>
                                    <div className="flex items-baseline justify-between gap-4">
                                        <p className="truncate font-medium">
                                            {c.title}
                                        </p>
                                        <p className="shrink-0 text-sm font-semibold">
                                            {formatMoney(c.revenue)}
                                        </p>
                                    </div>
                                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-line">
                                        <div
                                            className="h-full rounded-full bg-primary"
                                            style={{
                                                width: `${(c.revenue / topMax) * 100}%`,
                                            }}
                                        />
                                    </div>
                                    <p className="mt-1 text-xs text-muted">
                                        {plural(c.sales, "sale")}
                                    </p>
                                </li>
                            ))}
                        </ol>
                    )}
                </section>

                <section className="panel p-6">
                    <h2 className="text-xl font-semibold">Recent payments</h2>
                    <PaymentList
                        payments={recentPayments}
                        empty="No payments yet."
                    />
                </section>
            </div>
        </div>
    );
}

function AdminDashboard() {
    const [params, setParams] = useSearchParams();
    const tab = TABS.find((t) => t.id === params.get("tab"))?.id ?? "overview";

    const select = (id: string) =>
        setParams(id === "overview" ? {} : { tab: id }, { replace: true });

    return (
        <>
            <div className="mb-8 flex flex-wrap gap-2">
                {TABS.map((t) => (
                    <button
                        key={t.id}
                        onClick={() => select(t.id)}
                        className={`chip ${tab === t.id ? "chip-active" : ""}`}
                    >
                        {t.label}
                    </button>
                ))}
            </div>

            {/* tabs */}
            {tab === "overview" && <Overview />}
            {tab === "users" && <AdminUsers />}
            {tab === "courses" && <AdminCourses />}
            {tab === "payments" && <AdminPayments />}
        </>
    );
}

export default AdminDashboard;
