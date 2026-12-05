import { LaneFrame } from "@/components/frames";

export const dynamic = "force-dynamic";

export default function DeskLayout({ children }: { children: React.ReactNode }) {
  return <LaneFrame>{children}</LaneFrame>;
}
