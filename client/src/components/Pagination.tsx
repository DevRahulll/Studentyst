import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";

interface PaginationProps {
    page: number;
    pages: number;
    total: number;
    onChange: (page: number) => void;
}

function Pagination({ page, pages, total, onChange }: PaginationProps) {
    if (pages <= 1)
        return <p className="mt-4 text-sm text-muted">{total} in total</p>;
    return (
        <div className="mt-4 flex items-center justify-between gap-4">
            <p className="text-sm text-muted">
                Page {page} of {pages}, {total} in total
            </p>
            <div className="flex gap-2">
                <button
                    onClick={() => onChange(page - 1)}
                    disabled={page <= 1}
                    className="btn-outline btn-sm"
                >
                    <ChevronLeftIcon className="size-4" /> Previous
                </button>
                <button
                    onClick={() => onChange(page + 1)}
                    disabled={page >= pages}
                    className="btn-outline btn-sm"
                >
                    Next <ChevronRightIcon className="size-4" />
                </button>
            </div>
        </div>
    );
}

export default Pagination;
