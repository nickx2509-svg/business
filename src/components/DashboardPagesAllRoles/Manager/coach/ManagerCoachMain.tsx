// components/DashboardPagesAllRoles/Employee/coach/EmployeeCoachMain.tsx
"use client";

import { useCoach } from "@/hook/useCoach";
import CoachTipCard from "../../Employee/coach/CoachTipCard";

type Props = { name: string };

export default function ManagerCoachMain({ name }: Props) {
  const { tips, loading, error } = useCoach();

  return (
    <div className="p-8 max-w-3xl mx-auto">
      <div className="mb-8">
        <h1 className="text-[20px] font-medium text-foreground">AI Coach</h1>
        <p className="text-[13px] text-muted mt-1">
          Personalised tips based on your work, {name}
        </p>
      </div>

      {loading && (
        <div className="flex flex-col gap-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-20 rounded-xl animate-pulse"
              style={{ background: "#242424" }}
            />
          ))}
          <p className="text-[12px] text-center text-muted mt-2">
            AI is thinking...
          </p>
        </div>
      )}

      {error && (
        <p className="text-[13px]" style={{ color: "#c0504f" }}>
          {error}
        </p>
      )}

      {!loading && !error && (
        <div className="flex flex-col gap-3">
          {tips.length === 0 ? (
            <div
              className="flex items-center justify-center h-36 rounded-xl"
              style={{ background: "#1e1e1e" }}
            >
              <p className="text-[13px]" style={{ color: "#444" }}>
                Complete some tasks first to get personalised tips
              </p>
            </div>
          ) : (
            <>
              {tips.map((tip, i) => (
                <CoachTipCard key={i} tip={tip} index={i} />
              ))}
              <p
                className="text-[11px] text-center mt-2"
                style={{ color: "#444" }}
              >
                Tips refresh based on your latest task data
              </p>
            </>
          )}
        </div>
      )}
    </div>
  );
}
