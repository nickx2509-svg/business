"use client";

type Props = {
  className?: string;
};

function Skeleton({
  className = "",
}: Props) {
  return (
    <div
      aria-hidden="true"
      className={`
        relative
        overflow-hidden
        bg-white/[0.055]
        ${className}
      `}
    >
      <div
        className="
          absolute
          inset-0
          -translate-x-full
          animate-[skeleton-shimmer_1.8s_ease-in-out_infinite]
          bg-gradient-to-r
          from-transparent
          via-white/[0.06]
          to-transparent
        "
      />
    </div>
  );
}

export default function HeaderSkeleton() {
  return (
    <header
      aria-hidden="true"
      className="
        h-[70px]
        flex
        items-center
        justify-between
        px-8
      "
      style={{
        borderBottom: "1px solid #323230",
      }}
    >
      {/* =========================
          LEFT — PAGE TITLE
      ========================== */}

      <Skeleton
        className="
          w-[105px]
          h-[22px]
          rounded-md
        "
      />

      {/* =========================
          CENTER — SEARCH
      ========================== */}

      <Skeleton
        className="
          w-[380px]
          h-[42px]
          rounded-[10px]
        "
      />

      {/* =========================
          RIGHT — ACTIONS
      ========================== */}

      <div className="flex items-center gap-3">

        {/* CREATE TASK */}
        <Skeleton
          className="
            w-[125px]
            h-[42px]
            rounded-[10px]
          "
        />

        {/* NOTIFICATIONS */}
        <Skeleton
          className="
            w-[145px]
            h-[42px]
            rounded-[10px]
          "
        />

      </div>
    </header>
  );
}