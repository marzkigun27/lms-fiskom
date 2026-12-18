import React, { useState } from 'react';

interface CandidateAvatarProps {
    name: string;
    code: string | null;
    photoUrl: string | null;
    size?: 'sm' | 'md' | 'lg' | 'xl';
    accentBg?: string;
}

const SIZE_CLASSES: Record<
    NonNullable<CandidateAvatarProps['size']>,
    string
> = {
    sm: 'h-11 w-11 rounded-xl border-2 text-xs',
    md: 'h-14 w-14 rounded-2xl border-[3px] text-sm',
    lg: 'h-24 w-24 md:h-28 md:w-28 rounded-2xl border-[3px] text-xl',
    xl: 'h-32 w-32 sm:h-36 sm:w-36 md:h-44 md:w-44 rounded-[26px] border-4 text-3xl',
};

function getInitials(name: string, code: string | null): string {
    if (code && code.trim().length > 0 && code.trim().length <= 5) {
        return code.trim().toUpperCase();
    }

    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) {
        return '?';
    }

    if (parts.length === 1) {
        return parts[0].slice(0, 2).toUpperCase();
    }

    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function CandidateAvatar({
    name,
    code,
    photoUrl,
    size = 'md',
    accentBg = 'bg-[#ffe156]',
}: CandidateAvatarProps): React.JSX.Element {
    const [hasFailed, setHasFailed] = useState(false);
    const showImage = Boolean(photoUrl) && !hasFailed;

    return (
        <div
            className={`relative shrink-0 overflow-hidden border-black ${accentBg} font-headline flex items-center justify-center font-black text-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] ${SIZE_CLASSES[size]}`}
        >
            {showImage && photoUrl ? (
                <img
                    src={photoUrl}
                    alt={`Foto ${name}`}
                    loading="lazy"
                    decoding="async"
                    onError={() => setHasFailed(true)}
                    className="h-full w-full object-cover object-[center_30%]"
                />
            ) : (
                <span className="tracking-tight select-none">
                    {getInitials(name, code)}
                </span>
            )}
        </div>
    );
}
