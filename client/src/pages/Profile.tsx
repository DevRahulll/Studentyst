import { useEffect, useRef, useState } from "react";
import { useAuth, type User } from "../context/AuthContext";
import toast from "react-hot-toast";
import { api, getErrorMessage } from "../config/api";
import Avatar from "../components/Avatar";
import { Spinner } from "../components/ui";
import {
    CameraIcon,
    LayoutDashboardIcon,
    ReceiptIcon,
    Trash2Icon,
} from "lucide-react";
import type { EnrolledCourse, PaymentRecord } from "../types";
import { Link } from "react-router-dom";
import { formatDate, formatMoney } from "../config/format";
import AuthGate from "../components/AuthGate";

const BIO_MAX = 300;

const roleLabel: Record<User["role"], string> = {
    student: "Student",
    instructor: "Instructor",
    admin: "Admin",
};

function ProfileDetails({ user }: { user: User }) {
    const { updateUser } = useAuth();
    const fileInput = useRef<HTMLInputElement>(null);

    const saved = {
        name: user.name,
        email: user.email,
        bio: user.bio ?? "",
        avatar: user.avatar ?? "",
    };
    const [form, setForm] = useState(saved);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [saving, setSaving] = useState(false);
    const [uploading, setUploading] = useState(false);

    const dirty = (Object.keys(saved) as (keyof typeof saved)[]).some(
        (k) => form[k] !== saved[k],
    );

    const setField = (key: keyof typeof saved, value: string) => {
        setForm((f) => ({ ...f, [key]: value }));
        setErrors((e) => ({ ...e, [key]: "" }));
    };

    const onPhoto = async (file?: File) => {
        if (!file) return;
        if (!file.type.startsWith("image/")) {
            toast.error("Choose an image file (JPG, PNG or WebP)");
            return;
        }
        if (file.size > 5 * 1024 * 1024) {
            toast.error("Photos must be under 5mb");
            return;
        }
        setUploading(true);
        try {
            const body = new FormData();
            body.append("file", file);
            const { data } = await api.post("/api/upload", body, {
                headers: { "Content-Type": "multipart/form-data" },
            });
            setField("avatar", data.url);
        } catch (err) {
            toast.error(getErrorMessage(err, "Could not upload the photo"));
        } finally {
            setUploading(false);
        }
    };

    const validate = () => {
        const next: Record<string, string> = {};
        if (!form.name.trim()) next.name = "Enter your name.";
        if (!/^\S+@\S+\.\S+$/.test(form.email.trim()))
            next.email = "Enter a valid email address.";
        if (form.bio.length > BIO_MAX)
            next.bio = `Keep your bio under ${BIO_MAX} characters.`;
        setErrors(next);
        return Object.keys(next).length === 0;
    };

    const save = async (e: React.SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!dirty || saving || uploading || !validate()) return;
        setSaving(true);
        try {
            const { data } = await api.put("/api/auth/profile", {
                name: form.name.trim(),
                email: form.email.trim(),
                bio: form.bio.trim(),
                avatar: form.avatar,
            });
            updateUser(data.user);
            toast.success("Profile updated");
        } catch (err) {
            toast.error(getErrorMessage(err, "Could not update you profile"));
        } finally {
            setSaving(false);
        }
    };

    return (
        <form onSubmit={save} noValidate className="panel space-y-6 p-6">
            <div>
                <h2 className="text-xl font-semibold">Profile Details</h2>
                <p className="mt-1 text-sm text-muted">
                    This is what other people see on your courses
                </p>
            </div>

            <div className="flex flex-wrap items-center gap-5">
                <Avatar
                    name={form.name || user.name}
                    src={form.avatar}
                    className="size-20 text-2xl"
                />
                <div className="flex flex-wrap gap-2">
                    <input
                        ref={fileInput}
                        type="file"
                        accept="image/*"
                        className="sr-only"
                        tabIndex={-1}
                        onChange={(e) => {
                            onPhoto(e.target.files?.[0]);
                            e.target.value = "";
                        }}
                    />
                    <button
                        type="button"
                        onClick={() => fileInput.current?.click()}
                        disabled={uploading}
                        className="btn-outline"
                    >
                        {uploading ? (
                            <Spinner className="size-4" />
                        ) : (
                            <CameraIcon className="size-4" />
                        )}
                        {form.avatar ? "Change photo" : "Upload photo"}
                    </button>
                    {form.avatar && (
                        <button
                            type="button"
                            onClick={() => setField("avatar", "")}
                            className="btn-ghost"
                        >
                            <Trash2Icon className="size-4" />
                            Remove
                        </button>
                    )}
                </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
                <div>
                    <label htmlFor="profile-name" className="label">
                        Full name
                    </label>
                    <input
                        id="profile-name"
                        value={form.name}
                        onChange={(e) => setField("name", e.target.value)}
                        autoComplete="name"
                        className="field"
                    />
                    {errors.name && <p className="error-text">{errors.name}</p>}
                </div>
                <div>
                    <label htmlFor="profile-email" className="label">
                        Email
                    </label>
                    <input
                        id="profile-email"
                        type="email"
                        value={form.email}
                        onChange={(e) => setField("email", e.target.value)}
                        autoComplete="email"
                        className="field"
                    />
                    {errors.email && (
                        <p className="error-text">{errors.email}</p>
                    )}
                </div>
            </div>

            <div>
                <label htmlFor="profile-bio" className="label">
                    Bio
                </label>
                <textarea
                    id="profile-bio"
                    value={form.bio}
                    onChange={(e) => setField("bio", e.target.value)}
                    rows={4}
                    placeholder="A line or two about you and what you're learning or teaching."
                    className="field"
                />
                <div className="mt-1.5 flex justify-between text-xs">
                    {errors.bio ? (
                        <p className="text-bad">{errors.bio}</p>
                    ) : (
                        <span />
                    )}
                    <span
                        className={
                            form.bio.length > BIO_MAX
                                ? "text-bad"
                                : "text-muted"
                        }
                    >
                        {form.bio.length}/{BIO_MAX}
                    </span>
                </div>
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-line pt-5">
                {dirty && (
                    <button
                        type="button"
                        onClick={() => {
                            setForm(saved);
                            setErrors({});
                        }}
                        className="btn-ghost"
                        disabled={saving}
                    >
                        Discard changes
                    </button>
                )}
                <button
                    type="submit"
                    disabled={!dirty || saving || uploading}
                    className="btn-primary"
                >
                    {saving && <Spinner className="size-4" />}
                    Save changes
                </button>
            </div>
        </form>
    );
}

function PasswordForm() {
    const [current, setCurrent] = useState("");
    const [next, setNext] = useState("");
    const [confirm, setConfirm] = useState("");
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [saving, setSaving] = useState(false);

    const submit = async (e: React.SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();
        const found: Record<string, string> = {};
        if (!current) found.current = "Enter your current password.";
        if (next.length < 6) found.next = "Use at least 5 characters.";
        if (next && next === current)
            found.next = "Choose a password different from the current one.";
        if (confirm !== next) found.confirm = "The passwords don't match.";
        setErrors(found);
        if (Object.keys(found).length > 0 || saving) return;

        setSaving(true);
        try {
            await api.put("/api/auth/password", {
                currentPassword: current,
                newPassword: next,
            });
        } catch (err) {
            toast.error(getErrorMessage(err, "could not change the password"));
        } finally {
            setSaving(false);
        }
    };

    return (
        <form onSubmit={submit} noValidate className="panel space-y-5 p-6">
            <div>
                <h2 className="text-xl font-semibold">Password</h2>
                <p className="mt-1 text-sm text-muted">
                    Use a password you don't use anywhere else.
                </p>
            </div>

            <div>
                <label htmlFor="pw-current" className="label">
                    Current password
                </label>
                <input
                    id="pw-current"
                    type="password"
                    autoComplete="current-password"
                    value={current}
                    onChange={(e) => setCurrent(e.target.value)}
                    className="field"
                />
                {errors.current && (
                    <p className="error-text">{errors.current}</p>
                )}
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
                <div>
                    <label htmlFor="pw-new" className="label">
                        New password
                    </label>
                    <input
                        id="pw-new"
                        type="password"
                        autoComplete="new-password"
                        value={next}
                        onChange={(e) => setNext(e.target.value)}
                        className="field"
                    />
                    {errors.next && <p className="error-text">{errors.next}</p>}
                </div>
                <div>
                    <label htmlFor="pw-confirm" className="label">
                        Confirm new password
                    </label>
                    <input
                        id="pw-confirm"
                        type="password"
                        autoComplete="new-password"
                        value={confirm}
                        onChange={(e) => setConfirm(e.target.value)}
                        className="field"
                    />
                    {errors.confirm && (
                        <p className="error-text">{errors.confirm}</p>
                    )}
                </div>
            </div>

            <div className="flex justify-end border-t border-line pt-5">
                <button type="submit" disabled={saving} className="btn-primary">
                    {saving && <Spinner className="size-4" />}
                    Update password
                </button>
            </div>
        </form>
    );
}

function Purchases() {
    const [payments, setPayments] = useState<PaymentRecord[] | null>(null);
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        let ignore = false;
        api.get("/api/payments/my")
            .then((res) => !ignore && setPayments(res.data.payments))
            .catch(() => !ignore && setFailed(true));
        return () => {
            ignore = true;
        };
    }, []);

    return (
        <section className="panel p-6">
            <h2 className="text-xl font-semibold">Payment history</h2>

            {failed ? (
                <p className="mt-4 text-sm text-muted">
                    Couldn't load your payments right now.
                </p>
            ) : payments === null ? (
                <div className="mt-4 space-y-3" aria-hidden="true">
                    <div className="skeleton h-12" />
                    <div className="skeleton h-12" />
                </div>
            ) : payments.length === 0 ? (
                <div className="mt-4 flex items-center gap-4 rounded-xl border border-dashed border-line p-5">
                    <ReceiptIcon className="size-6 shrink-0 text-faint" />
                    <p className="text-sm text-muted">
                        No purchases yet. Paid courses you buy will be listed
                        here.
                    </p>
                </div>
            ) : (
                <ul className="mt-4 divide-y divide-line-soft">
                    {payments.map((p) => (
                        <li
                            key={p._id}
                            className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 py-3.5"
                        >
                            <div className="min-w-0">
                                <Link
                                    to={`/courses/${p.courseId}`}
                                    className="block truncate font-medium hover:text-primary"
                                >
                                    {p.courseTitle}
                                </Link>
                                <p className="text-xs text-muted">
                                    {formatDate(p.paidAt)}, payment id{" "}
                                    <span className="font-mono">
                                        {p.razorpayPaymentId}
                                    </span>
                                </p>
                            </div>
                            <span className="font-display text-lg font-bold">
                                {formatMoney(p.amount)}
                            </span>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}

function Profile() {
    const { user, loading, isInstructor } = useAuth();
    const [courses, setCourses] = useState<EnrolledCourse[] | null>(null);

    useEffect(() => {
        if (!user) return;
        let ignore = false;
        api.get("/api/courses/my-courses")
            .then((res) => !ignore && setCourses(res.data.courses))
            .catch(() => {});
        return () => {
            ignore = true;
        };
    }, [user]);

    if (loading) return null;
    if (!user) {
        return (
            <AuthGate
                title="Sign in to see your profile"
                description="Your details, password and purchases are all here once you're signed in."
            />
        );
    }

    const completed = courses?.filter((c) => c.isCompleted).length ?? 0;

    return (
        <div className="container-page py-10 lg:py-14">
            <h1 className="font-display text-5xl font-extrabold font-stretch-78% sm:text-6xl"></h1>

            <div className="mt-10 grid gap-8 lg:grid-cols-[320px_minmax(0,1fr)] lg:items-start">
                <aside className="panel p-6 lg:sticky lg:top-24">
                    <Avatar
                        name={user.name}
                        src={user.avatar}
                        className="size-24 text-3xl"
                    />
                    <h2 className="mt-5 wrap-break-word text-2xl font-bold">
                        {user.name}
                    </h2>
                    <p className="break-all text-sm text-muted">{user.email}</p>
                    <span className="mt-3 inline-flex rounded-full bg-primary/15 px-3 py-1 text-xs font-medium text-primary">
                        {roleLabel[user.role]}
                    </span>

                    {user.bio ? (
                        <p className="mt-5 whitespace-pre-line text-sm/relaxed text-muted">
                            {user.bio}
                        </p>
                    ) : (
                        <p className="mt-5 text-sm text-faint">
                            You haven't written a bio yet.
                        </p>
                    )}

                    <dl className="mt-6 space-y-3 border-t border-line pt-5 text-sm">
                        {user.createdAt && (
                            <div className="flex justify-between gap-4">
                                <dt className="text-muted">Member since</dt>
                                <dd className="font-medium">
                                    {formatDate(user.createdAt)}
                                </dd>
                            </div>
                        )}
                        <div className="flex justify-between gap-4">
                            <dt className="text-muted">Courses enrolled</dt>
                            <dd className="font-medium">
                                {courses?.length ?? "-"}
                            </dd>
                        </div>
                        <div className="flex justify-between gap-4">
                            <dt className="text-muted">Courses completed</dt>
                            <dd className="font-medium">
                                {courses ? completed : "-"}
                            </dd>
                        </div>
                    </dl>

                    <div className="mt-6 flex flex-col gap-2">
                        <Link to="/my-learning" className="btn-outline">
                            My learning
                        </Link>
                        {isInstructor && (
                            <Link to="/dashboard" className="btn-outline">
                                <LayoutDashboardIcon className="size-4" />
                                Dashboard
                            </Link>
                        )}
                    </div>
                </aside>

                <div className="space-y-8">
                    <ProfileDetails user={user} />
                    <PasswordForm />
                    <Purchases />
                </div>
            </div>
        </div>
    );
}

export default Profile;
