// PeopleNotes.tsx
"use client";

import React from "react";
import {
  StickyNote,
  Plus,
  Pin,
  Calendar,
  Edit3,
  Trash2,
  CheckCircle2,
} from "lucide-react";

const notes = [
  {
    id: 1,
    title: "Quarterly Performance",
    body: "Excellent ownership on Workforce OS. Strong communication during sprint planning. Recommend leading the next dashboard initiative.",
    author: "Emma Wilson",
    date: "Today",
    pinned: true,
  },
  {
    id: 2,
    title: "1:1 Follow-up",
    body: "Discuss workload balance and upcoming React architecture improvements next Friday.",
    author: "Emma Wilson",
    date: "Yesterday",
    pinned: false,
  },
  {
    id: 3,
    title: "Career Growth",
    body: "Interested in becoming a Tech Lead. Assign mentoring opportunities over the next quarter.",
    author: "Emma Wilson",
    date: "12 Jun 2026",
    pinned: false,
  },
];

export default function PeopleNotes() {
  return (
    <div className="space-y-6">
      <div className="rounded-[22px] border border-[#2F2F2C] bg-[#1F1F1D] p-6 flex items-center justify-between">
        <div>
          <h2 className="font-heading text-[22px] text-[#F5F3EF]">
            Manager Notes
          </h2>
          <p className="mt-2 text-[13px] text-[#7B766F] font-sans">
            Private notes visible only to managers and administrators.
          </p>
        </div>

        <button className="h-[42px] px-4 rounded-[12px] border border-[rgba(109,178,248,.18)] bg-[rgba(109,178,248,.10)] text-[#8ABEF5] flex items-center gap-2 hover:bg-[rgba(109,178,248,.14)] transition-all">
          <Plus size={15} />
          New Note
        </button>
      </div>

      <div className="space-y-4">
        {notes.map((note) => (
          <div
            key={note.id}
            className="rounded-[20px] border border-[#2F2F2C] bg-[#1F1F1D] hover:bg-[#232320] transition-all p-6"
          >
            <div className="flex items-start justify-between">
              <div className="flex gap-4">
                <div className="w-11 h-11 rounded-[12px] bg-[#262624] border border-[#343431] flex items-center justify-center">
                  <StickyNote size={18} className="text-[#E6BE72]" />
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-[16px] text-[#F5F3EF]">
                      {note.title}
                    </h3>
                    {note.pinned && (
                      <div className="px-2 h-6 rounded-full bg-[rgba(109,178,248,.10)] text-[#8ABEF5] text-[10px] flex items-center gap-1">
                        <Pin size={10} />
                        Pinned
                      </div>
                    )}
                  </div>

                  <p className="mt-3 text-[13px] leading-7 text-[#B6B0A8] max-w-[760px]">
                    {note.body}
                  </p>

                  <div className="mt-4 flex items-center gap-5 text-[12px] text-[#7C7770]">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 size={13} />
                      {note.author}
                    </div>

                    <div className="flex items-center gap-2">
                      <Calendar size={13} />
                      {note.date}
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button className="w-10 h-10 rounded-[12px] border border-[#343431] bg-[#262624] hover:bg-[#30302D] flex items-center justify-center">
                  <Pin size={16} className="text-[#8ABEF5]" />
                </button>

                <button className="w-10 h-10 rounded-[12px] border border-[#343431] bg-[#262624] hover:bg-[#30302D] flex items-center justify-center">
                  <Edit3 size={16} className="text-[#B9B2AA]" />
                </button>

                <button className="w-10 h-10 rounded-[12px] border border-[#343431] bg-[#262624] hover:bg-[#30302D] flex items-center justify-center">
                  <Trash2 size={16} className="text-[#B9B2AA]" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
