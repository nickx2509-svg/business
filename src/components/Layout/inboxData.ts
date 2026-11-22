export type InboxKind = "chat" | "alert" | "broadcast";

export type InboxItem = {
  id: string;
  kind: InboxKind;
  title: string;
  body: string;
  time: string;
  group: "Today" | "Yesterday" | "Earlier";
  unread: boolean;
  path: string; // page inside the workspace
  sub?: string; // small context line
  archived?: boolean;
  needsAck?: boolean;
  acked?: boolean;
};

export const DUMMY_INBOX: InboxItem[] = [
  { id: "1", kind: "chat", title: "Rahul", body: "Can you check the generator photos?", time: "2m", group: "Today", unread: true, path: "/messenger?c=dm-p2", sub: "Direct message" },
  { id: "2", kind: "alert", title: "Proof submitted", body: "Monthly safety check is waiting for your review.", time: "18m", group: "Today", unread: true, path: "/tasks?task=t-482", sub: "Facilities" },
  { id: "3", kind: "chat", title: "Facilities crew", body: "Naman: Generator room is done, uploading proof now.", time: "25m", group: "Today", unread: true, path: "/messenger?c=g-fac", sub: "Group" },
  { id: "4", kind: "broadcast", title: "Announcement", body: "Holiday schedule for next week is now published.", time: "1h", group: "Today", unread: true, path: "/messenger?c=b-all", sub: "From Kavya Rao to Everyone", needsAck: true },
  { id: "5", kind: "alert", title: "Task assigned", body: "Fire extinguisher check was assigned to you.", time: "2h", group: "Today", unread: true, path: "/tasks?task=t-468", sub: "Facilities" },
  { id: "6", kind: "alert", title: "Changes requested", body: "Site photos for audit need changes. Read the comment.", time: "3h", group: "Today", unread: false, path: "/tasks?task=t-465", sub: "Site audit" },
  { id: "7", kind: "chat", title: "Naman", body: "Thanks, that works.", time: "Yesterday", group: "Yesterday", unread: false, path: "/messenger?c=dm-p3", sub: "Direct message" },
  { id: "8", kind: "alert", title: "Task overdue", body: "Replace lobby bulbs is 3 days overdue.", time: "Yesterday", group: "Yesterday", unread: true, path: "/tasks?task=t-447", sub: "Facilities" },
  { id: "9", kind: "broadcast", title: "Managers", body: "Monthly review moved to Thursday, 4 pm.", time: "Yesterday", group: "Yesterday", unread: false, path: "/messenger?c=b-managers", sub: "From you to Managers", needsAck: true, acked: true },
  { id: "10", kind: "alert", title: "Invite accepted", body: "Maya joined Front office.", time: "Mon", group: "Earlier", unread: false, path: "/people", sub: "People" },
  { id: "11", kind: "alert", title: "Seats almost full", body: "9 of 10 seats are used on the Free plan.", time: "Mon", group: "Earlier", unread: false, path: "/settings?tab=billing", sub: "Plan" },
  { id: "12", kind: "chat", title: "Priya", body: "Invoice file uploaded to the task.", time: "Sat", group: "Earlier", unread: false, path: "/messenger?c=dm-p4", sub: "Direct message" },
];