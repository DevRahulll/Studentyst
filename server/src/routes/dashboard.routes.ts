import express from "express";
import {
    requireAdmin,
    requireAuth,
    requireInstructor,
} from "../middlewares/auth.middleware.js";
import {
    adminCourses,
    adminDashboard,
    adminDeleteUser,
    adminPayments,
    adminUpdateUserRole,
    adminUsers,
    instructorDashboard,
} from "../controllers/dashboard.controller.js";

const dashboardRouter = express.Router();

dashboardRouter.get(
    "/instructor",
    requireAuth,
    requireInstructor,
    instructorDashboard,
);
dashboardRouter.get("/admin", requireAuth, requireAdmin, adminDashboard);
dashboardRouter.get("/admin/users", requireAuth, requireAdmin, adminUsers);
dashboardRouter.patch(
    "/admin/users/:id/role",
    requireAuth,
    requireAdmin,
    adminUpdateUserRole,
);
dashboardRouter.delete(
    "/admin/users/:id",
    requireAuth,
    requireAdmin,
    adminDeleteUser,
);
dashboardRouter.get("/admin/courses", requireAuth, requireAdmin, adminCourses);
dashboardRouter.get(
    "/admin/payments",
    requireAuth,
    requireAdmin,
    adminPayments,
);

export default dashboardRouter;
