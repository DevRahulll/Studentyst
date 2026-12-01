import {
    Camera,
    BookOpen,
    GraduationCap,
    CalendarDays,
    CreditCard,
    LayoutDashboard,
    Award,
    Mail,
    User,
    CheckCircle2,
    AlertTriangle,
} from "lucide-react";

const user = {
    name: "Dev Kumar",
    email: "dev@example.com",
    role: "Student",
    bio: "Passionate software developer interested in full-stack development, JavaScript, and building scalable applications.",
    joinedAt: "January 2025",
    avatar: "",
};

const stats = [
    { label: "Enrolled Courses", value: 8, icon: BookOpen },
    { label: "Completed Courses", value: 4, icon: GraduationCap },
    { label: "Certificates", value: 3, icon: Award },
];

const courses = [
    {
        id: 1,
        title: "Full Stack Web Development",
        instructor: "John Smith",
        progress: 85,
        status: "In Progress",
    },
    {
        id: 2,
        title: "JavaScript Masterclass",
        instructor: "Alex Johnson",
        progress: 100,
        status: "Completed",
    },
    {
        id: 3,
        title: "React.js Complete Guide",
        instructor: "Sarah Wilson",
        progress: 60,
        status: "In Progress",
    },
];

const payments = [
    {
        id: "PAY-10245",
        course: "Full Stack Web Development",
        date: "Nov 15, 2026",
        amount: "₹1,999",
        status: "Successful",
    },
    {
        id: "PAY-10232",
        course: "JavaScript Masterclass",
        date: "Oct 20, 2026",
        amount: "₹999",
        status: "Successful",
    },
];

function Profile() {
    return (
        <div className="min-h-screen bg-background">
            {/* Static Page Warning */}
            <div className="border-b border-amber-500/30 bg-amber-500/10 px-4 py-3">
                <div className="container-page flex items-center justify-center gap-2 text-center text-sm text-amber-700 dark:text-amber-400">
                    <AlertTriangle className="size-4 shrink-0" />
                    <p>
                        <span className="font-semibold">Preview Mode:</span>{" "}
                        This is a static page. Profile updates and other actions
                        are not functional yet.
                    </p>
                </div>
            </div>
            <div className="container-page py-10 lg:py-14">
                {/* Page Heading */}
                <div className="mb-10">
                    <p className="text-sm font-medium text-primary">Account</p>
                    <h1 className="mt-2 text-4xl font-extrabold sm:text-5xl">
                        My Profile
                    </h1>
                    <p className="mt-2 text-sm text-muted">
                        Manage your personal information and track your learning
                        journey.
                    </p>
                </div>

                <div className="grid gap-8 lg:grid-cols-[320px_minmax(0,1fr)]">
                    {/* Left Profile Sidebar */}
                    <aside className="h-fit space-y-6">
                        <div className="panel p-6">
                            {/* Avatar */}
                            <div className="flex flex-col items-center text-center">
                                <div className="relative">
                                    {user.avatar ? (
                                        <img
                                            src={user.avatar}
                                            alt={user.name}
                                            className="size-28 rounded-full object-cover"
                                        />
                                    ) : (
                                        <div className="flex size-28 items-center justify-center rounded-full bg-primary/15 text-3xl font-bold text-primary">
                                            {user.name
                                                .split(" ")
                                                .map((n) => n[0])
                                                .join("")}
                                        </div>
                                    )}

                                    <div className="absolute bottom-1 right-1 flex size-8 items-center justify-center rounded-full border-2 border-background bg-primary text-white">
                                        <Camera size={15} />
                                    </div>
                                </div>

                                <h2 className="mt-5 text-2xl font-bold">
                                    {user.name}
                                </h2>

                                <p className="mt-1 text-sm text-muted">
                                    {user.email}
                                </p>

                                <span className="mt-3 rounded-full bg-primary/15 px-4 py-1 text-xs font-semibold text-primary">
                                    {user.role}
                                </span>
                            </div>

                            {/* Bio */}
                            <div className="mt-7 border-t border-line pt-5">
                                <h3 className="mb-2 text-sm font-semibold">
                                    About Me
                                </h3>
                                <p className="text-sm leading-relaxed text-muted">
                                    {user.bio}
                                </p>
                            </div>

                            {/* Account Information */}
                            <div className="mt-6 space-y-4 border-t border-line pt-5">
                                <div className="flex items-center gap-3 text-sm">
                                    <CalendarDays className="size-4 text-muted" />
                                    <div>
                                        <p className="text-xs text-muted">
                                            Joined
                                        </p>
                                        <p className="font-medium">
                                            {user.joinedAt}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3 text-sm">
                                    <Mail className="size-4 text-muted" />
                                    <div className="min-w-0">
                                        <p className="text-xs text-muted">
                                            Email Address
                                        </p>
                                        <p className="break-all font-medium">
                                            {user.email}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3 text-sm">
                                    <User className="size-4 text-muted" />
                                    <div>
                                        <p className="text-xs text-muted">
                                            Account Type
                                        </p>
                                        <p className="font-medium">
                                            {user.role}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Quick Links */}
                        <div className="panel p-5">
                            <h3 className="mb-4 font-semibold">Quick Links</h3>

                            <div className="space-y-3 text-sm">
                                <div className="flex items-center gap-3 rounded-lg bg-primary/5 p-3">
                                    <BookOpen className="size-4 text-primary" />
                                    My Learning
                                </div>

                                <div className="flex items-center gap-3 rounded-lg bg-primary/5 p-3">
                                    <Award className="size-4 text-primary" />
                                    My Certificates
                                </div>

                                <div className="flex items-center gap-3 rounded-lg bg-primary/5 p-3">
                                    <CreditCard className="size-4 text-primary" />
                                    Payment History
                                </div>

                                <div className="flex items-center gap-3 rounded-lg bg-primary/5 p-3">
                                    <LayoutDashboard className="size-4 text-primary" />
                                    Dashboard
                                </div>
                            </div>
                        </div>
                    </aside>

                    {/* Right Main Content */}
                    <main className="min-w-0 space-y-8">
                        {/* Learning Statistics */}
                        <section>
                            <div className="mb-5">
                                <h2 className="text-xl font-bold">
                                    Learning Overview
                                </h2>
                                <p className="mt-1 text-sm text-muted">
                                    Your learning progress at a glance.
                                </p>
                            </div>

                            <div className="grid gap-4 sm:grid-cols-3">
                                {stats.map((stat) => {
                                    const Icon = stat.icon;

                                    return (
                                        <div
                                            key={stat.label}
                                            className="panel p-5"
                                        >
                                            <div className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                                <Icon size={21} />
                                            </div>

                                            <h3 className="mt-4 text-3xl font-bold">
                                                {stat.value}
                                            </h3>

                                            <p className="mt-1 text-sm text-muted">
                                                {stat.label}
                                            </p>
                                        </div>
                                    );
                                })}
                            </div>
                        </section>

                        {/* Enrolled Courses */}
                        <section className="panel p-6">
                            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                                <div>
                                    <h2 className="text-xl font-bold">
                                        My Courses
                                    </h2>
                                    <p className="mt-1 text-sm text-muted">
                                        Your recently enrolled courses.
                                    </p>
                                </div>

                                <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                                    {courses.length} Courses
                                </span>
                            </div>

                            <div className="space-y-6">
                                {courses.map((course) => (
                                    <div
                                        key={course.id}
                                        className="border-b border-line pb-5 last:border-0 last:pb-0"
                                    >
                                        <div className="flex flex-wrap items-start justify-between gap-3">
                                            <div>
                                                <h3 className="font-semibold">
                                                    {course.title}
                                                </h3>

                                                <p className="mt-1 text-xs text-muted">
                                                    By {course.instructor}
                                                </p>
                                            </div>

                                            <span
                                                className={`rounded-full px-3 py-1 text-xs font-medium ${
                                                    course.status ===
                                                    "Completed"
                                                        ? "bg-green-500/10 text-green-600"
                                                        : "bg-primary/10 text-primary"
                                                }`}
                                            >
                                                {course.status}
                                            </span>
                                        </div>

                                        <div className="mt-4">
                                            <div className="mb-2 flex justify-between text-xs">
                                                <span className="text-muted">
                                                    Course Progress
                                                </span>
                                                <span className="font-semibold">
                                                    {course.progress}%
                                                </span>
                                            </div>

                                            <div className="h-2 overflow-hidden rounded-full bg-line">
                                                <div
                                                    className="h-full rounded-full bg-primary"
                                                    style={{
                                                        width: `${course.progress}%`,
                                                    }}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </section>

                        {/* Payment History */}
                        <section className="panel p-6">
                            <div className="mb-6">
                                <h2 className="text-xl font-bold">
                                    Payment History
                                </h2>
                                <p className="mt-1 text-sm text-muted">
                                    Your recent course purchases.
                                </p>
                            </div>

                            <div className="space-y-4">
                                {payments.map((payment) => (
                                    <div
                                        key={payment.id}
                                        className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-4 last:border-0 last:pb-0"
                                    >
                                        <div className="flex min-w-0 items-center gap-3">
                                            <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                                <CreditCard size={20} />
                                            </div>

                                            <div className="min-w-0">
                                                <h3 className="truncate text-sm font-semibold">
                                                    {payment.course}
                                                </h3>

                                                <p className="mt-1 text-xs text-muted">
                                                    {payment.date} ·{" "}
                                                    {payment.id}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="text-right">
                                            <p className="font-bold">
                                                {payment.amount}
                                            </p>

                                            <span className="mt-1 inline-flex items-center gap-1 text-xs text-green-600">
                                                <CheckCircle2 size={13} />
                                                {payment.status}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </section>
                    </main>
                </div>
            </div>
        </div>
    );
}

export default Profile;
