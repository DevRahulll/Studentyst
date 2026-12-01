import { Course } from "../models/course.model.js";
import { Progress } from "../models/courseProgress.js";

// Enrolls a user in a course
export const enrollUserInCourse = async (
    userId: string,
    courseId: string,
): Promise<void> => {
    await Course.updateOne(
        { _id: courseId },
        { $addToSet: { enrolledStudents: userId } },
    );

    await Progress.updateOne(
        { user: userId, course: courseId },
        { $setOnInsert: { completedLectures: [], isCompleted: false } },
        { upsert: true },
    );
};
