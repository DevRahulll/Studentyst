import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { SearchIcon, Trash2Icon, XIcon } from "lucide-react";
import { api, getErrorMessage } from "../../config/api";
import { formatDate } from "../../config/format";
import { useAuth } from "../../context/AuthContext";
import { useApi } from "../../hooks/useApi";
import type { AdminUser, Role } from "../../types";
import Avatar from "../../components/Avatar";
import ConfirmDialog from "../../components/ConfirmDialog";
import Pagination from "../../components/Pagination";
import { ErrorState } from "../../components/ui";

interface UsersResponse {
    users: AdminUser[];
    total: number;
    page: number;
    pages: number;
}

const columns = "md:grid-cols-[minmax(0,1fr)_140px_110px_110px_44px]";

function AdminUsers() {
    const { user: me } = useAuth();
    const [search, setSearch] = useState("");
    const [query, setQuery] = useState("");
    const [role, setRole] = useState("");
    const [page, setPage] = useState(1);
    const [promote, setPromote] = useState<AdminUser | null>(null);
    const [toDelete, setToDelete] = useState<AdminUser | null>(null);
    const [busy, setBusy] = useState(false);

    // search after a short pause in typing
    useEffect(() => {
        const t = setTimeout(() => {
            setQuery(search.trim());
            setPage(1);
        }, 350);
        return () => clearTimeout(t);
    }, [search]);

    const { data, error, loading, reload, mutate } = useApi<UsersResponse>(
        "/api/dashboard/admin/users",
        {
            search: query || undefined,
            role: role || undefined,
            page,
            limit: 12,
        },
    );

    const changeRole = async (target: AdminUser, next: Role) => {
        setBusy(true);
        try {
            await api.patch(`/api/dashboard/admin/users/${target._id}/role`, {
                role: next,
            });
            mutate((d) => ({
                ...d,
                users: d.users.map((u) =>
                    u._id === target._id ? { ...u, role: next } : u,
                ),
            }));
            toast.success(
                `${target.name} is now ${next === "admin" ? "an admin" : `a${next === "instructor" ? "n" : ""} ${next}`}. It applies the next time they sign in.`,
            );
            setPromote(null);
        } catch (err) {
            toast.error(getErrorMessage(err, "Could not change the role"));
        } finally {
            setBusy(false);
        }
    };

    const deleteUser = async () => {
        if (!toDelete) return;
        setBusy(true);
        try {
            await api.delete(`/api/dashboard/admin/users/${toDelete._id}`);
            toast.success(`${toDelete.name} was deleted`);
            setToDelete(null);
            reload();
        } catch (err) {
            toast.error(getErrorMessage(err, "Could not delete the user"));
            setToDelete(null);
        } finally {
            setBusy(false);
        }
    };

    return (
        <section>
            <div className="flex flex-col gap-3 sm:flex-row">
                <div className="relative flex-1">
                    <SearchIcon className="pointer-events-none absolute left-3.5 top-3.5 size-5 text-faint" />
                    <input
                        type="search"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search by name or email"
                        className="input-icon h-12 pl-11"
                    />
                    {search && (
                        <button
                            onClick={() => setSearch("")}
                            className="absolute right-2 top-2 grid size-8 place-items-center rounded-md text-faint hover:text-ink"
                        >
                            <XIcon className="size-4" />
                        </button>
                    )}
                </div>
                <select
                    value={role}
                    onChange={(e) => {
                        setRole(e.target.value);
                        setPage(1);
                    }}
                    className="field h-12 sm:w-48"
                >
                    <option value="">All roles</option>
                    <option value="student">Students</option>
                    <option value="instructor">Instructors</option>
                    <option value="admin">Admins</option>
                </select>
            </div>

            <div
                className={`panel mt-5 overflow-hidden ${loading && data ? "opacity-60" : ""} transition-opacity`}
            >
                {error && !data ? (
                    <div className="p-6">
                        <ErrorState message={error} onRetry={reload} />
                    </div>
                ) : !data ? (
                    <div className="space-y-3 p-6">
                        {Array.from({ length: 5 }, (_, i) => (
                            <div key={i} className="skeleton h-12" />
                        ))}
                    </div>
                ) : data.users.length === 0 ? (
                    <p className="p-10 text-center text-muted">
                        No users match your search.
                    </p>
                ) : (
                    <>
                        <div
                            className={`hidden gap-4 border-b border-line bg-raised/60 px-5 py-2.5 text-sm font-medium text-muted md:grid ${columns}`}
                        >
                            <span>User</span>
                            <span>Role</span>
                            <span>Courses</span>
                            <span>Joined</span>
                            <span />
                        </div>
                        <ul className="divide-y divide-line-soft">
                            {data.users.map((u) => {
                                const isMe = u._id === me?._id;
                                return (
                                    <li
                                        key={u._id}
                                        className={`flex flex-wrap items-center gap-x-5 gap-y-3 px-5 py-3.5 md:grid md:gap-x-4 ${columns}`}
                                    >
                                        <div className="flex w-full min-w-0 items-center gap-3 md:w-auto">
                                            <Avatar
                                                name={u.name}
                                                src={u.avatar}
                                                className="size-10 text-sm"
                                            />
                                            <div className="min-w-0">
                                                <p className="truncate font-medium">
                                                    {u.name}
                                                    {isMe && (
                                                        <span className="ml-2 text-xs font-normal text-muted">
                                                            (you)
                                                        </span>
                                                    )}
                                                </p>
                                                <p className="truncate text-xs text-muted">
                                                    {u.email}
                                                </p>
                                            </div>
                                        </div>
                                        <select
                                            value={u.role}
                                            disabled={isMe || busy}
                                            onChange={(e) => {
                                                const next = e.target
                                                    .value as Role;
                                                if (next === "admin")
                                                    setPromote(u);
                                                else changeRole(u, next);
                                            }}
                                            title={
                                                isMe
                                                    ? "You can't change your own role"
                                                    : undefined
                                            }
                                            className="field h-9 w-36 py-0 text-sm capitalize"
                                        >
                                            <option value="student">
                                                Student
                                            </option>
                                            <option value="instructor">
                                                Instructor
                                            </option>
                                            <option value="admin">Admin</option>
                                        </select>
                                        <span className="text-sm text-muted">
                                            {u.coursesCreated > 0 && (
                                                <>
                                                    {u.coursesCreated} created
                                                    <br className="hidden md:block" />{" "}
                                                </>
                                            )}
                                            {u.coursesEnrolled} enrolled
                                        </span>
                                        <span className="text-sm text-muted">
                                            {formatDate(u.createdAt)}
                                        </span>
                                        <button
                                            onClick={() => setToDelete(u)}
                                            disabled={isMe}
                                            className="btn-ghost ml-auto size-9 p-0! hover:bg-bad/15! hover:text-bad!"
                                            title={
                                                isMe
                                                    ? "You can't delete yourself"
                                                    : "Delete user"
                                            }
                                        >
                                            <Trash2Icon className="size-4" />
                                        </button>
                                    </li>
                                );
                            })}
                        </ul>
                    </>
                )}
            </div>

            {data && (
                <Pagination
                    page={data.page}
                    pages={data.pages}
                    total={data.total}
                    onChange={setPage}
                />
            )}

            <ConfirmDialog
                open={promote !== null}
                title="Make this user an admin?"
                message={`${promote?.name ?? ""} will be able to manage every user, course and payment on Studentyst.`}
                confirmLabel="Make admin"
                busy={busy}
                onConfirm={() => promote && changeRole(promote, "admin")}
                onCancel={() => !busy && setPromote(null)}
            />
            <ConfirmDialog
                open={toDelete !== null}
                title="Delete this user?"
                message={`${toDelete?.name ?? ""} will lose access and their progress will be removed. Their payment records are kept. This can't be undone.`}
                confirmLabel="Delete user"
                busy={busy}
                onConfirm={deleteUser}
                onCancel={() => !busy && setToDelete(null)}
            />
        </section>
    );
}

export default AdminUsers;
