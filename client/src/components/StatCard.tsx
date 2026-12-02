import type { ReactNode } from "react";

interface StatCardProps {
    label: string;
    value: string | number;
    hint?: string;
    icon: ReactNode;
}

function StatCard({ label, value, hint, icon }: StatCardProps) {
    return (
        <div className="panel p-5">
            <div className="flex items-center justify-between gap-3">
                <p className="text-sm text-muted">{label}</p>
                <span className="grid size-9 place-items-center rounded-lg bg-primary/12 text-primary">
                    {icon}
                </span>
            </div>
            <p className="mt-3 font-display text-3xl font-extrabold tracking-tight">
                {value}
            </p>
            {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
        </div>
    );
}

export default StatCard;
