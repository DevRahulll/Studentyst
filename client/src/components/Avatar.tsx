import { useState } from "react";
import { initials } from "../config/format";

interface AvatarProps {
    name: string;
    src?: string;
    className?: string;
}

/** Profile photo, or the person's initials if there is none (or it fails to load). */
function Avatar({ name, src, className = "size-8 text-xs" }: AvatarProps) {
    const [failedSrc, setFailedSrc] = useState<string | null>(null);

    if (src && failedSrc !== src) {
        return (
            <img
                src={src}
                alt=""
                onError={() => setFailedSrc(src)}
                className={`shrink-0 rounded-full bg-raised object-cover ${className}`}
            />
        );
    }

    return (
        <span
            aria-hidden="true"
            className={`grid shrink-0 place-items-center rounded-full bg-primary font-bold text-on-primary ${className}`}
        >
            {initials(name)}
        </span>
    );
}

export default Avatar;
