import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { PencilIcon, SearchIcon, Trash2Icon } from "lucide-react";
import { api, getErrorMessage } from "../../config/api";
import { formatDate, formatMoney, formatPrice } from "../../config/format";
import { useApi } from "../../hooks/useApi";
import type { AdminCourse } from "../../types";
import ConfirmDialog from "../../components/ConfirmDialog";
import Thumb from "../../components/Thumb";
import { ErrorState } from "../../components/ui";

const columns = "md:grid-cols-[minmax(0,1fr)_150px_80px_80px_110px_80px]";

function AdminCourses() {
    const { data, error, reload, mutate } = useApi<{ courses: AdminCourse[] }>(
        "/api/dashboard/admin/courses",
    );
    const [search, setSearch] = useState("");
    const [toDelete, setToDelete] = useState<AdminCourse | null>(null);
    const [busy, setBusy] = useState(false);

    const visible = useMemo(() => {
        const q = search.trim().toLowerCase();
        const list = data?.courses ?? [];
        return q
            ? list.filter(
                  (c) =>
                      c.title.toLowerCase().includes(q) ||
                      c.instructorName.toLowerCase().includes(q) ||
                      c.category.toLowerCase().includes(q),
              )
            : list;
    }, [data, search]);

    const remove = async () => {
        if (!toDelete) return;
        setBusy(true);
        try {
            await api.delete(`/api/courses/${toDelete._id}`);
            mutate((d) => ({
                courses: d.courses.filter((c) => c._id !== toDelete._id),
            }));
            toast.success("Course deleted");
            setToDelete(null);
        } catch (err) {
            toast.error(getErrorMessage(err, "Could not delete the course"));
        } finally {
            setBusy(false);
        }
    };

    return (
        <section>
            <div className="relative">
                <SearchIcon className="pointer-events-none absolute left-3.5 top-3.5 size-5 text-faint" />
                <input
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Filter by title, instructor or category"
                    className="input-icon h-12 pl-11"
                />
            </div>

            <div className="panel mt-5 overflow-hidden">
                {error && !data ? (
                    <div className="p-6">
                        <ErrorState message={error} onRetry={reload} />
                    </div>
                ) : !data ? (
                    <div className="space-y-3 p-6">
                        {Array.from({ length: 4 }, (_, i) => (
                            <div key={i} className="skeleton h-14" />
                        ))}
                    </div>
                ) : visible.length === 0 ? (
                    <p className="p-10 text-center text-muted">
                        {data.courses.length === 0
                            ? "No courses have been created yet."
                            : "No courses match your filter."}
                    </p>
                ) : (
                    <>
                        <div
                            className={`hidden gap-4 border-b border-line bg-raised/60 px-5 py-2.5 text-sm font-medium text-muted md:grid ${columns}`}
                        >
                            <span>Course</span>
                            <span>Instructor</span>
                            <span>Price</span>
                            <span>Students</span>
                            <span>Revenue</span>
                            <span />
                        </div>
                        <ul className="divide-y divide-line-soft">
                            {visible.map((c) => (
                                <li
                                    key={c._id}
                                    className={`flex flex-wrap items-center gap-x-5 gap-y-3 px-5 py-3.5 md:grid md:gap-x-4 ${columns}`}
                                >
                                    <div className="flex w-full min-w-0 items-center gap-3 md:w-auto">
                                        <Thumb
                                            src={c.thumbnail}
                                            alt=""
                                            className="aspect-video w-20 shrink-0 rounded-md"
                                        />
                                        <div className="min-w-0">
                                            <Link
                                                to={`/courses/${c._id}`}
                                                className="line-clamp-2 font-medium hover:text-primary"
                                            >
                                                {c.title}
                                            </Link>
                                            <p className="text-xs text-muted">
                                                {c.category}, {c.lectures}{" "}
                                                lectures, added{" "}
                                                {formatDate(c.createdAt)}
                                            </p>
                                        </div>
                                    </div>
                                    <span className="truncate text-sm text-muted">
                                        {c.instructorName}
                                    </span>
                                    <span className="text-sm">
                                        {formatPrice(c.price)}
                                    </span>
                                    <span className="text-sm">
                                        {c.students}
                                    </span>
                                    <span className="text-sm font-medium">
                                        {formatMoney(c.revenue)}
                                    </span>
                                    <div className="ml-auto flex items-center justify-end gap-1">
                                        <Link
                                            to={`/instructor/editor/${c._id}`}
                                            className="btn-ghost size-9 p-0!"
                                            title="Edit"
                                        >
                                            <PencilIcon className="size-4" />
                                        </Link>
                                        <button
                                            onClick={() => setToDelete(c)}
                                            className="btn-ghost size-9 p-0! hover:bg-bad/15! hover:text-bad!"
                                            title="Delete"
                                        >
                                            <Trash2Icon className="size-4" />
                                        </button>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </>
                )}
            </div>
            {data && (
                <p className="mt-4 text-sm text-muted">
                    Showing {visible.length} of {data.courses.length}
                </p>
            )}

            <ConfirmDialog
                open={toDelete !== null}
                title="Delete this course?"
                message={`"${toDelete?.title ?? ""}" will be removed for good, along with every student's progress in it. Payment records are kept.`}
                confirmLabel="Delete course"
                busy={busy}
                onConfirm={remove}
                onCancel={() => !busy && setToDelete(null)}
            />
        </section>
    );
}

export default AdminCourses;
