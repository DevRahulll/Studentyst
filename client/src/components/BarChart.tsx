import { useState } from "react";
import { formatDay } from "../config/format";

interface BarChartProps {
    /** one entry per day, oldest first */
    data: { date: string; value: number }[];
    format: (value: number) => string;
}

function BarChart({ data, format }: BarChartProps) {
    const [active, setActive] = useState<number | null>(null);
    const max = Math.max(0, ...data.map((d) => d.value));
    const last = data.length - 1;

    return (
        <div>
            <div
                role="img"
                className="flex h-44 items-end gap-0.75 border-b border-line"
                onMouseLeave={() => setActive(null)}
            >
                {data.map((d, i) => {
                    const height =
                        d.value > 0 ? Math.max(5, (d.value / max) * 100) : 0;
                    const align =
                        i < 4
                            ? "left-0"
                            : i > last - 4
                              ? "right-0"
                              : "left-1/2 -translate-x-1/2";
                    return (
                        <div
                            key={d.date}
                            className="relative flex h-full min-w-0 flex-1 items-end"
                            onMouseEnter={() => setActive(i)}
                            onClick={() => setActive(active === i ? null : i)}
                        >
                            <div
                                className={`w-full rounded-t-[3px] transition-colors ${
                                    d.value <= 0
                                        ? "bg-line-soft"
                                        : active === i
                                          ? "bg-primary-hover"
                                          : "bg-primary"
                                }`}
                                style={{
                                    height: d.value > 0 ? `${height}%` : "3px",
                                }}
                            />
                            {active === i && (
                                <div
                                    className={`pointer-events-none absolute bottom-full z-10 mb-2 whitespace-nowrap rounded-md border border-line bg-raised px-2.5 py-1.5 text-xs shadow-xl shadow-black/40 ${align}`}
                                >
                                    <span className="text-muted">
                                        {formatDay(d.date)}
                                    </span>
                                    <br />
                                    <span className="font-semibold">
                                        {format(d.value)}
                                    </span>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
            <div className="mt-2 flex justify-between text-xs text-muted">
                <span>{data[0] ? formatDay(data[0].date) : ""}</span>
                <span>{data[last] ? formatDay(data[last].date) : ""}</span>
            </div>
        </div>
    );
}

export default BarChart;
