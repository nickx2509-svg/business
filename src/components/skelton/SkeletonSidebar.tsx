"use client";

import Skeleton from "./Skeleton";

type Props = {
  collapsed?: boolean;
};

export default function SkeletonSidebar({
  collapsed = false,
}: Props) {
  const navItems = [
    "w-[72px]",
    "w-[86px]",
    "w-[55px]",
    "w-[78px]",
    "w-[92px]",
    "w-[70px]",
    "w-[105px]",
    "w-[82px]",
  ];

  return (
    <aside
      aria-hidden="true"
      style={{
        width: collapsed ? "82px" : "260px",
      }}
      className="
        fixed
        left-0
        top-0
        h-screen
        surface-sidebar
        border-r
        border-default
        flex
        flex-col
        flex-shrink-0
        z-40
      "
    >
      {/* =========================
          TOP
      ========================== */}

      <div
        className={`
          flex
          items-center
          ${collapsed ? "justify-center" : "justify-between"}
          px-5
          py-5
        `}
      >
        {/* LOGO */}
        <div className="flex items-center gap-3">
          <Skeleton
            className="
              w-[34px]
              h-[34px]
              rounded-lg
            "
          />

          {!collapsed && (
            <Skeleton
              className="
                w-16
                h-4
                rounded-full
              "
            />
          )}
        </div>

        {/* TOGGLE */}
        {!collapsed && (
          <Skeleton
            className="
              w-8
              h-8
              rounded-lg
            "
          />
        )}
      </div>

      {/* =========================
          NAVIGATION
      ========================== */}

      <nav className="flex flex-col gap-1 px-3 py-2">
        {navItems.map((width, index) => (
          <div
            key={index}
            className="
              flex
              items-center
              gap-3
              px-3.5
              py-2.5
              rounded-xl
            "
          >
            {/* ICON */}
            <Skeleton
              className="
                w-[18px]
                h-[18px]
                rounded-md
                shrink-0
              "
            />

            {/* TEXT */}
            {!collapsed && (
              <Skeleton
                className={`
                  ${width}
                  h-3
                  rounded-full
                `}
              />
            )}
          </div>
        ))}
      </nav>

      {/* PUSH TO BOTTOM */}
      <div className="flex-1" />

      {/* DIVIDER */}
      <div className="px-4 pb-3">
        <Skeleton className="w-full h-px rounded-none" />
      </div>

      {/* =========================
          PROFILE
      ========================== */}

      <div className="p-3">
        <div
          className="
            w-full
            flex
            items-center
            gap-3
            px-3
            py-3
            rounded-xl
          "
        >
          {/* AVATAR */}
          <Skeleton
            className="
              w-9
              h-9
              rounded-full
              shrink-0
            "
          />

          {!collapsed && (
            <div className="flex flex-col gap-2">
              <Skeleton
                className="
                  w-20
                  h-3
                  rounded-full
                "
              />

              <Skeleton
                className="
                  w-14
                  h-2.5
                  rounded-full
                "
              />
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}