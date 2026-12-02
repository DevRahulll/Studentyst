import { PlusIcon, ShieldIcon } from "lucide-react";
import AuthGate from "../components/AuthGate";
import { useAuth } from "../context/AuthContext";
import { EmptyState } from "../components/ui";
import { Link } from "react-router-dom";
import InstructorDashboard from "./dashboard/InstructorDashboard";
import AdminDashboard from "./dashboard/AdminDashboard";

// /dashboard: admins see the platform, instructors see their own courses
function Dashboard() {
    const { user, loading } = useAuth();

    if (loading) return null;
    if (!user)
        return (
            <AuthGate
                title="Sign in to open your dashboard"
                description="Dashboards are for instructors and admins."
            />
        );

    if (user.role === "student")
        return (
            <div className="container-page py-20">
                <EmptyState
                    icon={<ShieldIcon className="size-6" />}
                    title="Dashboards are for instructors and admins"
                    description="Your account is a student account. You can follow your progress under My learning."
                    action={
                        <Link to="/my-learning" className="btn-primary">
                            My learning
                        </Link>
                    }
                />
            </div>
        );

    const isAdmin = user.role === "admin";

    return (
        <div className="container-page py-10 lg:py-14">
            <div>
                <h1 className="font-display text-5xl font-extrabold font-stretch-78% sm:text-6xl">
                    Dashboard
                </h1>
                <p className="mt-2 text-muted">
                    {isAdmin
                        ? "Everything happening across Studentyst."
                        : "How your courses are doing."}
                </p>
            </div>
            {!isAdmin && (
                <div className="flex gap-3 mb-2">
                    <Link to="/instructor" className="btn-outline btn-lg">
                        Manage courses
                    </Link>
                    <Link
                        to="/instructor/editor"
                        className="btn-primary btn-lg"
                    >
                        <PlusIcon className="size-5" />
                        New course
                    </Link>
                </div>
            )}

            {isAdmin ? <AdminDashboard /> : <InstructorDashboard />}
        </div>
    );
}

export default Dashboard;
