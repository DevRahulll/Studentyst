import { Response } from "express";
import { AuthRequest } from "../middlewares/auth.middleware.js";
import { Course } from "../models/course.model.js";
import { Progress } from "../models/courseProgress.js";
import { Payment } from "../models/payment.models.js";
import { User } from "../models/user.model.js";

const DAYS = 30;
const ROLES = ["student", "instructor", "admin"];

//money is stored in paise, the dashboard show in ₹;
const rupees = (paise: number | undefined) => (paise ?? 0) / 100;

//["2026-11-1",..., "2026-11-30"], oldest first , UTC
const lastDays = (n: number): string[] => {
    const now = new Date();
    return Array.from({ length: n }, (_, i) => {
        const offset = n - 1 - i;
        return new Date(
            Date.UTC(
                now.getUTCFullYear(),
                now.getUTCMonth(),
                now.getUTCDate() - offset,
            ),
        )
            .toISOString()
            .slice(0, 10);
    });
};

const since = (days: string[]): Date => new Date(`${days[0]}T00:00:00.000Z`);

const dayKey = (field: string) => ({
    $dateToString: { format: "%Y-%m-%d", date: field },
});

//Turns grouped rows into one entry per day, with zeroes for quiet days.
const fillDays = (
    days: string[],
    rows: { _id: string; amount?: number; count?: number }[],
) => {
    const byDay = new Map(rows.map((r) => [r._id, r]));
    return days.map((date) => {
        const row = byDay.get(date);
        return {
            date,
            revenue: rupees(row?.amount),
            count: row?.count ?? 0,
        };
    });
};

const escapeRegex = (text: string): string =>
    text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const mapPayment = (p: any) => ({
    _id: String(p._id),
    buyer: p.user
        ? {
              _id: String(p.user._id),
              name: p.user.name,
              email: p.user.email,
              avatar: p.user.avatar || "",
          }
        : null,
    courseTitle: p.courseTitle,
    amount: rupees(p.amount),
    status: p.status,
    razorpayPaymentId: p.razorpayPaymentId || "",
    paidAt: p.paidAt || null,
    createdAt: p.createdAt,
});

// /api/dashboard/instructor
export const instructorDashboard = async (
    req: AuthRequest,
    res: Response,
): Promise<void> => {
    try {
        const userId = req.user?.id;
        const days = lastDays(DAYS);

        const courses = await Course.find({ instructor: userId })
            .sort({ createdAt: -1 })
            .lean();
        const courseIds = courses.map((c) => c._id);

        const [perCourse, completions, daily, recent] = await Promise.all([
            Payment.aggregate([
                { $match: { instructor: userId, status: "paid" } },
                {
                    $group: {
                        _id: "$course",
                        amount: { $sum: "$amount" },
                        sales: { $sum: 1 },
                    },
                },
            ]),
            Progress.aggregate([
                { $match: { course: { $in: courseIds }, isCompleted: true } },
                { $group: { _id: "$course", completed: { $sum: 1 } } },
            ]),
            Payment.aggregate([
                {
                    $match: {
                        instructor: userId,
                        status: "paid",
                        paidAt: { $gte: since(days) },
                    },
                },
                {
                    $group: {
                        _id: dayKey("$paidAt"),
                        amount: { $sum: "$amount" },
                        count: { $sum: 1 },
                    },
                },
            ]),
            Payment.find({ instructor: userId, status: "paid" })
                .sort({ paidAt: -1 })
                .limit(8)
                .populate("user", "name email avatar")
                .lean(),
        ]);

        const sales = new Map(perCourse.map((r) => [String(r._id), r]));
        const done = new Map(completions.map((r) => [String(r._id), r]));

        const rows = courses.map((c) => {
            const students = c.enrolledStudents.length;
            const completed = done.get(String(c._id))?.completed ?? 0;
            return {
                _id: String(c._id),
                title: c.title,
                thumbnail: c.thumbnail,
                price: c.price,
                lectures: c.lectures.length,
                students,
                revenue: rupees(sales.get(String(c._id))?.amount),
                sales: sales.get(String(c._id))?.sales ?? 0,
                completed,
                completionRate: students
                    ? Math.round((completed / students) * 100)
                    : 0,
            };
        });

        const enrollments = rows.reduce((n, r) => n + r.students, 0);
        const completedTotal = rows.reduce((n, r) => n + r.completed, 0);

        res.json({
            success: true,
            stats: {
                courses: courses.length,
                lectures: rows.reduce((n, r) => n + r.lectures, 0),
                students: new Set(
                    courses.flatMap((c) => c.enrolledStudents.map(String)),
                ).size,
                enrollments,
                //all-time totals, including courses that were delted laterr
                revenue: rupees(perCourse.reduce((n, r) => n + r.amount, 0)),
                sales: perCourse.reduce((n, r) => n + r.sales, 0),
                completionRate: enrollments
                    ? Math.round((completedTotal / enrollments) * 100)
                    : 0,
            },
            daily: fillDays(days, daily),
            courses: rows,
            recentSales: recent.map(mapPayment),
        });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const adminDashboard = async (
    req: AuthRequest,
    res: Response,
): Promise<void> => {
    try {
        const days = lastDays(DAYS);

        const [roles, courseTotals, paid, dailyPay, dailyUsers, top, recent] =
            await Promise.all([
                User.aggregate([
                    { $group: { _id: "$role", count: { $sum: 1 } } },
                ]),
                Course.aggregate([
                    {
                        $group: {
                            _id: null,
                            courses: { $sum: 1 },
                            lectures: { $sum: { $size: "$lectures" } },
                            enrollments: {
                                $sum: { $size: "$enrolledStudents" },
                            },
                        },
                    },
                ]),
                Payment.aggregate([
                    { $match: { status: "paid" } },
                    {
                        $group: {
                            _id: null,
                            amount: { $sum: "$amount" },
                            count: { $sum: 1 },
                        },
                    },
                ]),
                Payment.aggregate([
                    {
                        $match: {
                            status: "paid",
                            paidAt: { $gte: since(days) },
                        },
                    },
                    {
                        $group: {
                            _id: dayKey("$paidAt"),
                            amount: { $sum: "$amount" },
                            count: { $sum: 1 },
                        },
                    },
                ]),
                User.aggregate([
                    { $match: { createdAt: { $gte: since(days) } } },
                    {
                        $group: {
                            _id: dayKey("$createdAt"),
                            count: { $sum: 1 },
                        },
                    },
                ]),
                Payment.aggregate([
                    { $match: { status: "paid" } },
                    {
                        $group: {
                            _id: "$course",
                            title: { $last: "$courseTitle" },
                            amount: { $sum: "$amount" },
                            sales: { $sum: 1 },
                        },
                    },
                    { $sort: { amount: -1 } },
                    { $limit: 5 },
                ]),
                Payment.find({ status: "paid" })
                    .sort({ paidAt: -1 })
                    .limit(8)
                    .populate("user", "name email avatar")
                    .lean(),
            ]);

        const roleCount = (role: string) =>
            roles.find((r) => r._id === role)?.count ?? 0;

        res.json({
            success: true,
            stats: {
                users: roles.reduce((n, r) => n + r.count, 0),
                students: roleCount("student"),
                instructors: roleCount("instructor"),
                admins: roleCount("admin"),
                courses: courseTotals[0]?.courses ?? 0,
                lectures: courseTotals[0]?.lectures ?? 0,
                enrollments: courseTotals[0]?.enrollments ?? 0,
                revenue: rupees(paid[0]?.amount),
                sales: paid[0]?.count ?? 0,
            },
            dailyRevenue: fillDays(days, dailyPay),
            dailyUsers: fillDays(
                days,
                dailyUsers.map((r) => ({ _id: r._id, count: r.count })),
            ).map(({ date, count }) => ({ date, count })),
            topCourses: top.map((t) => ({
                _id: String(t._id),
                title: t.title,
                revenue: rupees(t.amount),
                sales: t.sales,
            })),
            recentPayments: recent.map(mapPayment),
        });
    } catch (error: any) {
        res.status(500).json(error.message);
    }
};

export const adminUsers = async (
    req: AuthRequest,
    res: Response,
): Promise<void> => {
    try {
        const { search, role } = req.query;
        const page = Math.max(1, Number(req.query.page) || 1);
        const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 15));

        const filter: any = {};
        if (role && ROLES.includes(String(role))) filter.role = String(role);
        if (search) {
            const rx = escapeRegex(String(search));
            filter.$or = [
                { name: { $regex: rx, $options: "i" } },
                { email: { $regex: rx, $options: "i" } },
            ];
        }

        const [users, total] = await Promise.all([
            User.find(filter)
                .select("-password")
                .sort({ createdAt: -1 })
                .skip((page - 1) * limit)
                .limit(limit)
                .lean(),
            User.countDocuments(filter),
        ]);

        const ids = users.map((u) => u._id);

        const [created, enrolled] = await Promise.all([
            Course.aggregate([
                { $match: { instructor: { $in: ids } } },
                { $group: { _id: "$instructor", n: { $sum: 1 } } },
            ]),
            Course.aggregate([
                { $unwind: "$enrolledStudents" },
                { $match: { enrolledStudents: { $in: ids } } },
                { $group: { _id: "$enrolledStudents", n: { $sum: 1 } } },
            ]),
        ]);

        const createdBy = new Map(created.map((r) => [String(r._id), r.n]));
        const enrolledBy = new Map(enrolled.map((r) => [String(r._id), r.n]));

        res.json({
            success: true,
            users: users.map((u) => ({
                _id: String(u._id),
                name: u.name,
                email: u.email,
                role: u.role,
                avatar: u.avatar || "",
                createdAt: u.createdAt,
                coursesCreated: createdBy.get(String(u._id)) ?? 0,
                coursesEnrolled: enrolledBy.get(String(u._id)) ?? 0,
            })),
            total,
            page,
            pages: Math.max(1, Math.ceil(total / limit)),
        });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const adminUpdateUserRole = async (
    req: AuthRequest,
    res: Response,
): Promise<void> => {
    try {
        const id = String(req.params.id);
        const { role } = req.body;

        if (!id) {
            res.status(400).json({ message: "Invalid user id" });
            return;
        }

        if (!ROLES.includes(role)) {
            res.status(400).json({
                message: "Role must be student, instructor or admin",
            });
            return;
        }
        if (id === req.user?.id) {
            res.status(400).json({ message: "You can't change your own role" });
        }

        const user = await User.findByIdAndUpdate(
            id,
            { role },
            { new: true },
        ).select("-password");
        if (!user) {
            res.status(404).json({ message: "User not found" });
            return;
        }

        res.json({ success: true, user });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const adminDeleteUser = async (
    req: AuthRequest,
    res: Response,
): Promise<void> => {
    try {
        const id = String(req.params.id);
        if (!id) {
            res.status(400).json({ message: "Invalid user id" });
            return;
        }
        if (id === req.user?.id) {
            res.status(400).json({
                message: "You can't delete your own account here",
            });
            return;
        }

        const user = await User.findById(id);
        if (!user) {
            res.status(404).json({ message: "User not found" });
            return;
        }

        if (user.role === "admin") {
            res.status(400).json({
                message:
                    "Change this admin to another role before deleting them",
            });
            return;
        }

        const owned = await Course.countDocuments({ instructor: id });
        if (owned > 0) {
            res.status(409).json({
                message: `This user has ${owned} course${owned === 1 ? "" : "s"}. Delete ${owned === 1 ? "it" : "them"} first.`,
            });
            return;
        }

        await Course.updateMany(
            { enrolledStudents: id },
            { $pull: { enrolledStudents: id } },
        );
        await Progress.deleteMany({ user: id });
        await User.findByIdAndDelete(id);
        // payment records are kept (they are financial history)

        res.json({ success: true, message: "User Deleted" });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const adminCourses = async (
    req: AuthRequest,
    res: Response,
): Promise<void> => {
    try {
        const [courses, perCourse] = await Promise.all([
            Course.find().sort({ createdAt: -1 }).lean(),
            Payment.aggregate([
                { $match: { status: "paid" } },
                {
                    $group: {
                        _id: "$course",
                        amount: { $sum: "$amount" },
                        sales: { $sum: 1 },
                    },
                },
            ]),
        ]);
        const sales = new Map(perCourse.map((r) => [String(r._id), r]));

        res.json({
            success: true,
            courses: courses.map((c) => ({
                _id: String(c._id),
                title: c.title,
                thumbnail: c.thumbnail,
                category: c.category,
                price: c.price,
                instructorName: c.instructorName,
                lectures: c.lectures.length,
                students: c.enrolledStudents.length,
                revenue: rupees(sales.get(String(c._id))?.amount),
                sales: sales.get(String(c._id))?.sales ?? 0,
                createdAt: c.createdAt,
            })),
        });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const adminPayments = async (
    req: AuthRequest,
    res: Response,
): Promise<void> => {
    try {
        const status = String(req.query.status || "paid");
        const page = Math.max(1, Number(req.query.page) || 1);
        const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 15));

        const filter: any = {};
        if (["paid", "created", "failed"].includes(status))
            filter.status = status;

        const [payments, total] = await Promise.all([
            Payment.find(filter)
                .sort({ createdAt: -1 })
                .skip((page - 1) * limit)
                .limit(limit)
                .populate("user", "name email avatar")
                .lean(),
            Payment.countDocuments(filter),
        ]);

        res.json({
            success: true,
            payments: payments.map(mapPayment),
            total,
            page,
            pages: Math.max(1, Math.ceil(total / limit)),
        });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};
