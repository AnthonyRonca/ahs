"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import type { Room } from "@/lib/inquiry";
import { restoreDraft, saveDraft } from "./draft";

type Props = Pick<ComponentProps<typeof Link>, "className" | "children" | "onClick"> & {
  room?: Room;
};

export function GetStartedLink({ room, children = "Let’s Get Started", ...props }: Props) {
  return (
    <Link
      {...props}
      href="/get-started"
      onNavigate={() => {
        // Reopen at the room choice without clearing answers or changing refresh behavior.
        saveDraft({ ...restoreDraft(room), step: 0 });
      }}
    >
      {children}
    </Link>
  );
}
