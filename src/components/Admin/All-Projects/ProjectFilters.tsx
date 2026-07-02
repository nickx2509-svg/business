"use client";

type Props = {
  filter: string;

  setFilter: (value: string) => void;

  search: string;

  setSearch: (value: string) => void;
};

function ProjectFilters({ filter, setFilter, search, setSearch }: Props) {
  const filters = [
    "All",
    "Active",
    "Healthy",
    "Critical",
    "Paused",
    "Completed",
  ];

  function getActiveStyles(item: string) {
    switch (item) {
      case "Active":
        return `
bg-[rgba(124,141,255,0.14)]
border-[rgba(124,141,255,0.28)]


      text-[#AEB8FF]

      shadow-[0px_8px_24px_rgba(124,141,255,0.18)]
    `;

      case "Healthy":
        return `
      bg-[rgba(82,196,138,0.14)]
      border-[rgba(82,196,138,0.28)]

      text-[#7EDBA8]

      shadow-[0px_8px_24px_rgba(82,196,138,0.16)]
    `;

      case "Critical":
        return `
      bg-[rgba(232,96,96,0.14)]
      border-[rgba(232,96,96,0.28)]

      text-[#F28B82]

      shadow-[0px_8px_24px_rgba(232,96,96,0.16)]
    `;

      case "Paused":
        return `
      bg-[rgba(232,160,48,0.14)]
      border-[rgba(232,160,48,0.28)]

      text-[#F0B84A]

      shadow-[0px_8px_24px_rgba(232,160,48,0.16)]
    `;

      case "Completed":
        return `
      bg-[rgba(120,120,120,0.14)]
      border-[rgba(120,120,120,0.24)]

      text-[#D4D4D4]

      shadow-[0px_8px_24px_rgba(120,120,120,0.14)]
    `;

      default:
        return `
      bg-[rgba(124,141,255,0.14)]
      border-[rgba(124,141,255,0.28)]

      text-[#AEB8FF]

      shadow-[0px_8px_24px_rgba(124,141,255,0.18)]
    `;
    }
  }

  return (
    <div className="mt-8 flex items-center justify-between gap-4">
      {/* FILTERS */}

      <div className="flex items-center gap-3 flex-wrap">
        {filters.map((item) => {
          const active = filter === item;

          return (
            <button
              key={item}
              onClick={() => setFilter(item)}
              className={`
            h-[42px]
            px-4

            rounded-[14px]

            text-[13px]
            font-medium

            border

            transition-all duration-200

            ${
              active
                ? getActiveStyles(item)
                : `
                  bg-[#2A2A27]
                  border-[#343431]

                  text-[#8B8680]

                  hover:bg-[#31312D]
                  hover:text-[#D2CCC5]
                `
            }
          `}
            >
              {item}
            </button>
          );
        })}
      </div>

      {/* SEARCH */}

      <div className="w-[280px]">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search projects..."
          className="
        w-full
        h-[46px]

        rounded-[16px]

        bg-[#262624]

        border border-[#343431]

        px-4

        text-[#F5F3EF]
        text-[13px]

        outline-none

        focus:border-[#7C8DFF]

        transition-all
      "
        />
      </div>
    </div>
  );
}

export default ProjectFilters;
