export type Level = "Beginner" | "Intermediate" | "Advanced";

export interface Lecture {
    _id: string;
    title: string;
    videoUrl: string;
    duration: string;
    freePreview: boolean;
}

export interface Course {
    _id: string;
    title: string;
    description: string;
    category: string;
    level: Level;
    price: number;
    thumbnail: string;
    instructor: string;
    instructorName: string;
    lectures: Lecture[];
    enrolledStudents: string[];
    createdAt: string;
    updatedAt: string;
}

/** Shape returned by GET /api/courses/my-courses */
export interface EnrolledCourse extends Course {
    progressPercentage: number;
    completedLecturesCount: number;
    isCompleted: boolean;
}

/** Shape returned by GET /api/progress/:courseId */
export interface CourseProgress {
    completedLectures: string[];
    isCompleted: boolean;
    percentage: number;
}

export interface CheckoutOrder {
    keyId: string;
    order: { id: string; amount: number; currency: string };
    course: { _id: string; title: string };
}

export interface PaymentRecord {
    _id: string;
    courseId: string;
    courseTitle: string;
    amount: number;
    currency: string;
    paidAt: string;
    razorpayPaymentId: string;
}

export interface DayPoint {
    date: string; // YYYY-MM-DD (UTC)
    revenue: number;
    count: number;
}

export interface PersonRef {
    _id: string;
    name: string;
    email: string;
    avatar: string;
}

/** A payment row on the dashboards. `buyer` is null if the user was deleted. */
export interface DashboardPayment {
    _id: string;
    buyer: PersonRef | null;
    courseTitle: string;
    amount: number;
    status: "created" | "paid" | "failed";
    razorpayPaymentId: string;
    paidAt: string | null;
    createdAt: string;
}

export interface InstructorDashboardData {
    stats: {
        courses: number;
        lectures: number;
        students: number;
        enrollments: number;
        revenue: number;
        sales: number;
        completionRate: number;
    };
    daily: DayPoint[];
    courses: {
        _id: string;
        title: string;
        thumbnail: string;
        price: number;
        lectures: number;
        students: number;
        revenue: number;
        sales: number;
        completed: number;
        completionRate: number;
    }[];
    recentSales: DashboardPayment[];
}

export interface AdminOverviewData {
    stats: {
        users: number;
        students: number;
        instructors: number;
        admins: number;
        courses: number;
        lectures: number;
        enrollments: number;
        revenue: number;
        sales: number;
    };
    dailyRevenue: DayPoint[];
    dailyUsers: { date: string; count: number }[];
    topCourses: {
        _id: string;
        title: string;
        revenue: number;
        sales: number;
    }[];
    recentPayments: DashboardPayment[];
}

export type Role = "student" | "instructor" | "admin";

export interface AdminUser {
    _id: string;
    name: string;
    email: string;
    role: Role;
    avatar: string;
    createdAt: string;
    coursesCreated: number;
    coursesEnrolled: number;
}

export interface AdminCourse {
    _id: string;
    title: string;
    thumbnail: string;
    category: string;
    price: number;
    instructorName: string;
    lectures: number;
    students: number;
    revenue: number;
    sales: number;
    createdAt: string;
}
