"use client";

import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";

export const HoverEffect = ({
  items,
  className,
}: {
  items: {
    title: string;
    description: string;
    link: string;
    trend?: string; // Added for that OS/Grok look
  }[];
  className?: string;
}) => {
  let [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  return (
    <div
      className={cn(
        // X-Style: No gaps, shared borders
        "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 border-t  border-l md:ml-5 border-[#2F3336]",
        className,
      )}
    >
      {items.map((item, idx) => (
        <a
          href={item?.link}
          key={item?.link}
          className="relative group block h-full w-full border-r border-b border-[#2F3336] transition-colors"
          onMouseEnter={() => setHoveredIndex(idx)}
          onMouseLeave={() => setHoveredIndex(null)}
        >
          <AnimatePresence>
            {hoveredIndex === idx && (
              <motion.span
                className="absolute inset-0 h-full w-full bg-white/[0.03] block z-0"
                layoutId="hoverBackground"
                initial={{ opacity: 0 }}
                animate={{
                  opacity: 1,
                  transition: { duration: 0.1 },
                }}
                exit={{
                  opacity: 0,
                  transition: { duration: 0.1 },
                }}
              />
            )}
          </AnimatePresence>
          <Card>
            <CardTitle>{item.title}</CardTitle>
            <div className="flex items-baseline gap-2">
              <CardDescription>{item.description}</CardDescription>
              {item.trend && (
                <span className="text-[#00BA7C] text-[10px] font-black uppercase">
                  {item.trend}
                </span>
              )}
            </div>
          </Card>
        </a>
      ))}
    </div>
  );
};

export const Card = ({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) => {
  return (
    <div
      className={cn(
        // Removed rounded corners, forced pure black background
        "h-full w-full p-6 overflow-hidden bg-black relative z-20",
        className,
      )}
    >
      <div className="relative z-50">
        <div>{children}</div>
      </div>
    </div>
  );
};

export const CardTitle = ({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) => {
  return (
    <h4
      className={cn(
        "text-[#71767B] text-xs font-bold uppercase tracking-[0.15em] mb-2",
        className,
      )}
    >
      {children}
    </h4>
  );
};

export const CardDescription = ({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) => {
  return (
    <div
      className={cn(
        // Large, bold metrics like Grok
        "text-2xl md:text-3xl font-extrabold text-white tracking-tighter",
        className,
      )}
    >
      {children}
    </div>
  );
};
