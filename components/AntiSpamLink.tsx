"use client";

import { useState } from "react";
import { Link, useRouter, usePathname } from "@/i18n/routing";
import { useTopLoader } from "nextjs-toploader";

interface AntiSpamLinkProps {
    href: string;
    children: React.ReactNode;
    className?: string;
    onClick?: () => void;
}

export default function AntiSpamLink({
    href,
    children,
    className,
    onClick,
}: AntiSpamLinkProps) {
    const router = useRouter();
    const pathname = usePathname();
    const loader = useTopLoader();
    const [blocked, setBlocked] = useState(false);

    const handleClick = (e: React.MouseEvent) => {
        e.preventDefault();
        if (blocked || pathname === href) {
            e.stopPropagation();
            onClick?.();
            setTimeout(() => loader.done(true), 0);
            return;
        }

        setBlocked(true);
        router.push(href);
        onClick?.();

        // Unblock after 200ms to prevent rapid clicks
        setTimeout(() => setBlocked(false), 200);
    };

    return (
        <Link href={href} onClick={handleClick} className={className}>
            {children}
        </Link>
    );
}
