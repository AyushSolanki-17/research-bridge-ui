"use client";

import { QueryClientProvider } from "@tanstack/react-query";
import { type ReactNode, useState } from "react";
import { Notices } from "@/components/feedback/Notices";
import { NoticeContext, NoticeList } from "@/components/feedback/noticeList";
import { createQueryClient } from "@/core/api/queryClient";
import { describeError } from "@/core/errors/errorGuide";

/** Makes what the whole app shares once: the server data and the popups. */
function createServices(isRepeating: boolean) {
  const notices = new NoticeList();
  const queries = createQueryClient({
    isRepeating,
    onActionFailed: (title, error) => notices.fail(title, describeError(error).text),
  });
  return { notices, queries };
}

type AppProvidersProps = {
  children: ReactNode;
  /** Whether a failed read is tried again. Tests turn it off. */
  isRepeating?: boolean;
};

export function AppProviders({ children, isRepeating = true }: AppProvidersProps) {
  const [{ notices, queries }] = useState(() => createServices(isRepeating));
  return (
    <QueryClientProvider client={queries}>
      <NoticeContext value={notices}>
        {children}
        <Notices />
      </NoticeContext>
    </QueryClientProvider>
  );
}
