"use client";

import React from "react";

type SkeletonProps = {
  className?: string;
  children?: React.ReactNode;
};

export default function Skeleton({
  className = "",
  children,
}: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={`
        relative
        overflow-hidden
        rounded-md
        bg-white/[0.055]
        before:absolute
        before:inset-0
        before:-translate-x-full
        before:animate-[skeleton-shimmer_1.8s_ease-in-out_infinite]
        before:bg-gradient-to-r
        before:from-transparent
        before:via-white/[0.055]
        before:to-transparent
        ${className}
      `}
    >
      {children}
    </div>
  );
}