import type { InquiryInput } from "@/lib/inquiry";
import type { FollowUp, Staff } from "./follow-up";

export type Summary = {
  id: string;
  created: string;
  room: string;
  zip: string;
  name: string;
  owner: Staff;
  priority: boolean;
  stage: string;
};
export type Project = Summary & {
  revision: string;
  scope: string;
  source: string;
  answers: Partial<InquiryInput> & { channel?: "phone" };
  files: { name: string; type: string; size: number; url: string }[];
  log: FollowUp;
};
export type Inbox = {
  user: Staff;
  projects: Summary[];
  project: Project | null;
  more: boolean;
  page: number;
};
