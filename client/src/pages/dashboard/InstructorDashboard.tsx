import {
    BadgeIndianRupee,
    GraduationCapIcon,
    PencilIcon,
    PlusIcon,
    TrendingUpIcon,
    VideoIcon,
} from "lucide-react";
import StatCard from "../../components/StatCard";
import { EmptyState, ErrorState, Spinner } from "../../components/ui";
import { formatMoney, formatPrice, plural } from "../../config/format";
import { useApi } from "../../hooks/useApi";
import type { InstructorDashboardData } from "../../types";
import BarChart from "../../components/BarChart";
import { Link } from "react-router-dom";
import Thumb from "../../components/Thumb";
import PaymentList from "../../components/PaymentList";

const columns = "md:grid-cols-[minmax(0,1fr)_90px_90px_120px_170px_44px]";

function InstructorDashboard() {
    const { data, error, loading, reload } = useApi<InstructorDashboardData>(
        "/api/dashboard/instructor",
    );

    console.log("DATA", data);

    if (!data) {
        return error ? (
            <ErrorState message={error} onRetry={reload} />
        ) : (
            <div className="grid min-h-[40vh] place-items-center text-primary">
                <Spinner className="size-8" />
            </div>
        );
    }

    const { stats, daily, courses, recentSales } = data;
    const last30 = daily.reduce((n, d) => n + d.revenue, 0);
    const last30Sales = daily.reduce((n, d) => n + d.count, 0);

    return (
        <div className={loading ? "opacity-60 transition-opacity" : ""}>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    label="Total revenue"
                    value={formatMoney(stats.revenue)}
                    hint={`From ${plural(stats.sales, "sale")}`}
                    icon={<BadgeIndianRupee className="size-5" />}
                />
                <StatCard
                    label="Students"
                    value={stats.students}
                    hint={`${plural(stats.enrollments, "enrollment")} across all courses`}
                    icon={<GraduationCapIcon className="size-5" />}
                />
                <StatCard
                    label="Courses"
                    value={stats.courses}
                    hint={plural(stats.lectures, "lecture")}
                    icon={<VideoIcon className="size-5" />}
                />
                <StatCard
                    label="Completion rate"
                    value={`${stats.completionRate}%`}
                    hint="Enrolled students who finished"
                    icon={<TrendingUpIcon className="size-5" />}
                />
            </div>

            <section className="panel mt-6 p-6">
                <div className="flex flex-wrap items-end justify-between gap-3">
                    <div>
                        <h2 className="text-xl font-semibold">
                            Sales, last 30 days
                        </h2>
                        <p className="mt-1 text-sm text-muted">
                            Paid orders only. Free enrollments aren't counted.
                        </p>
                    </div>
                    <p className="text-right">
                        <span className="font-display text-2xl font-extrabold">
                            {formatMoney(last30)}
                        </span>
                        <span className="block text-xs text-muted">
                            {plural(last30Sales, "sale")}
                        </span>
                    </p>
                </div>
                <div className="mt-6">
                    <BarChart
                        data={daily.map((d) => ({
                            date: d.date,
                            value: d.revenue,
                        }))}
                        format={formatMoney}
                    />
                </div>
            </section>

            <div className="mt-6 space-y-6">
                <section className="panel overflow-hidden">
                    <div className="flex items-center justify-between gap-3 p-6 pb-4">
                        <h2 className="text-xl font-semibold">Your courses</h2>
                        <Link
                            to="/instructor"
                            className="text-sm font-semibold text-primary hover:text-primary-hover"
                        >
                            Manage courses
                        </Link>
                    </div>

                    {courses.length === 0 ? (
                        <div className="p-6 pt-0">
                            <EmptyState
                                icon={<VideoIcon className="size-6" />}
                                title="No courses yet"
                                description="Create your first course and its numbers will show up here."
                                action={
                                    <Link
                                        to="/instructor/editor"
                                        className="btn-primary"
                                    >
                                        <PlusIcon className="size-4" /> Create a
                                        course
                                    </Link>
                                }
                            />
                        </div>
                    ) : (
                        <>
                            <div
                                className={`hidden gap-4 border-y border-line bg-raised/60 px-6 py-2.5 text-sm font-medium text-muted md:grid ${columns}`}
                            >
                                <span>Course</span>
                                <span>Price</span>
                                <span>Students</span>
                                <span>Revenue</span>
                                <span>Completion</span>
                                <span />
                            </div>
                            <ul className="divide-y divide-line-soft border-t border-line md:border-t-0">
                                {courses.map((c) => (
                                    <li
                                        key={c._id}
                                        className={`flex flex-wrap items-center gap-x-5 gap-y-3 px-6 py-4 md:grid md:gap-x-4 ${columns}`}
                                    >
                                        <div className="flex w-full min-w-0 items-center gap-3 md:w-auto">
                                            <Thumb
                                                src={c.thumbnail}
                                                alt=""
                                                className="aspect-video w-20 shrink-0 rounded-md"
                                            />
                                            <Link
                                                to={`/courses/${c._id}`}
                                                className="line-clamp-2 font-medium hover:text-primary"
                                            >
                                                {c.title}
                                            </Link>
                                        </div>
                                        <span className="text-sm">
                                            <span className="mr-1.5 text-faint md:hidden">
                                                Price
                                            </span>
                                            {formatPrice(c.price)}
                                        </span>
                                        <span className="text-sm">
                                            <span className="mr-1.5 text-faint md:hidden">
                                                Students
                                            </span>
                                            {c.students}
                                        </span>
                                        <span className="text-sm font-medium">
                                            <span className="mr-1.5 font-normal text-faint md:hidden">
                                                Revenue
                                            </span>
                                            {formatMoney(c.revenue)}
                                        </span>
                                        <div className="flex min-w-24 items-center gap-2.5 text-sm">
                                            <div
                                                className="h-1.5 flex-1 overflow-hidden rounded-full bg-line"
                                                role="progressbar"
                                            >
                                                <div
                                                    className="h-full rounded-full bg-primary"
                                                    style={{
                                                        width: `${c.completionRate}%`,
                                                    }}
                                                />
                                            </div>
                                            <span className="w-9 text-right text-muted">
                                                {c.completionRate}%
                                            </span>
                                        </div>
                                        <Link
                                            to={`/instructor/editor/${c._id}`}
                                            className="btn-ghost ml-auto size-9 p-0!"
                                        >
                                            <PencilIcon className="size-4" />
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </>
                    )}
                </section>

                <section className="panel p-6">
                    <h2 className="text-xl font-semibold">Recent sales</h2>
                    <PaymentList
                        payments={recentSales}
                        empty="No sales yet. When a student buys one of your paid courses, it shows up here."
                    />
                </section>
            </div>
        </div>
    );
}

export default InstructorDashboard;
