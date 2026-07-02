// PeopleList.tsx
"use client";

import React from "react";
import {
  Search,
  Briefcase,
  CheckCircle2,
  Clock3,
  Activity,
  AlertTriangle,
} from "lucide-react";

interface Props {
  search: string;
  team: string;
  project: string;
  status: string;
  activity: string;
  sort: string;
  people: any[];
  onSelectPerson?: (person: any) => void;
}

export default function PeopleList({
  search,
  team,
  project,
  status,
  activity,
  sort,
  people,
  onSelectPerson,
}: Props) {
  let filtered = [...people];

  if (search) {
    const q = search.toLowerCase();
    filtered = filtered.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.designation.toLowerCase().includes(q) ||
        p.team.toLowerCase().includes(q) ||
        p.projects.join(" ").toLowerCase().includes(q)
    );
  }

  if (team !== "All Teams")
    filtered = filtered.filter((p) => p.team === team);

  if (project !== "All Projects")
    filtered = filtered.filter((p) => p.projects.includes(project));

  if (status !== "All Status")
    filtered = filtered.filter((p) => p.status === status);

  if (activity !== "All Activity")
    filtered = filtered.filter((p) => p.activity === activity);

  if (sort === "Name (A-Z)")
    filtered.sort((a,b)=>a.name.localeCompare(b.name));
  if (sort === "Name (Z-A)")
    filtered.sort((a,b)=>b.name.localeCompare(a.name));
  if (sort === "Highest Productivity")
    filtered.sort((a,b)=>b.productivity-a.productivity);

  const healthColor=(h:string)=>{
    if(h==="Healthy") return "text-[#73D29F]";
    if(h==="Watch") return "text-[#F0B85A]";
    return "text-[#E87B7B]";
  }

  return (
    <div className="mt-6 space-y-4">
      {filtered.map((person)=>(
        <div
          key={person.id}
          onClick={()=>onSelectPerson?.(person)}
          className="cursor-pointer rounded-[22px] border border-[#2A2A27] bg-[#1B1B19] hover:bg-[#20201D] hover:border-[#3B3B36] transition-all px-6 py-5"
        >
          <div className="flex justify-between items-start">
            <div className="flex gap-4">
              <div className="h-14 w-14 rounded-full bg-[#2A2A27] flex items-center justify-center text-[#8ABEF5] font-semibold">
                {person.name.split(" ").map((n:string)=>n[0]).join("")}
              </div>

              <div>
                <h3 className="text-[16px] font-semibold text-[#F5F3EF]">
                  {person.name}
                </h3>

                <p className="text-[13px] text-[#8A8780] mt-1">
                  {person.designation}
                </p>

                <div className="mt-2 flex flex-wrap gap-2 text-[12px] text-[#74706A]">
                  <span>{person.team}</span>
                  <span>•</span>
                  <span>{person.department}</span>
                  <span>•</span>
                  <span>{person.projects.join(", ")}</span>
                </div>
              </div>
            </div>

            <div className={"text-[12px] font-medium "+healthColor(person.executionHealth)}>
              {person.executionHealth}
            </div>
          </div>

          <div className="mt-5">
            <div className="flex justify-between mb-2 text-[11px] uppercase text-[#6B6762]">
              <span>Workload</span>
              <span>{person.workload}%</span>
            </div>

            <div className="h-[7px] rounded-full bg-[#2A2A27] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#6DB2F8]"
                style={{width:`${person.workload}%`}}
              />
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 lg:grid-cols-5 gap-4">
            <Metric icon={<Briefcase size={14}/>} label="Tasks" value={person.totalTasks}/>
            <Metric icon={<CheckCircle2 size={14} className="text-[#73D29F]"/>} label="Completed" value={person.completedTasks}/>
            <Metric icon={<Activity size={14} className="text-[#6DB2F8]"/>} label="Productivity" value={`${person.productivity}%`}/>
            <Metric icon={<AlertTriangle size={14} className="text-[#F0B85A]"/>} label="Pending Review" value={person.pendingReview}/>
            <Metric icon={<Clock3 size={14}/> } label="Focus" value={person.focusToday}/>
          </div>

          <div className="mt-6 pt-5 border-t border-[#2A2A27] flex justify-between text-[12px] text-[#77726B]">
            <span>Current Task: {person.currentTask}</span>
            <span>Last Active {person.lastActive}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

function Metric({icon,label,value}:{icon:React.ReactNode,label:string,value:any}){
  return (
    <div>
      <p className="text-[11px] uppercase text-[#605D57]">{label}</p>
      <div className="mt-2 flex items-center gap-2 text-[#E2DED7] text-[13px]">
        {icon}
        <span>{value}</span>
      </div>
    </div>
  )
}
