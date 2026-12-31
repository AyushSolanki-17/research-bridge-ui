import { render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { HomePage } from "@/features/home/home/HomePage";
import { PaperPage } from "@/features/paper-search/paper/PaperPage";
import { SearchPage } from "@/features/paper-search/search/SearchPage";
import { ProjectsPage } from "@/features/projects/list/ProjectsPage";
import { NewProjectPage } from "@/features/projects/new/NewProjectPage";
import { ProjectPage } from "@/features/projects/project/ProjectPage";
import { SprintsPage } from "@/features/sprints/list/SprintsPage";
import { BoardPage } from "@/features/tickets/board/BoardPage";
import { TicketListPage } from "@/features/tickets/list/TicketListPage";
import { TicketPage } from "@/features/tickets/ticket/TicketPage";
import { AppProviders } from "@/shell/AppProviders";
import { NotFoundView } from "@/shell/NotFoundView";
import { goTo, useAddress } from "./router";

type Params = Record<string, string>;

/** The same addresses as the folders in `src/app`. */
const ROUTES: [RegExp, (params: Params) => ReactNode][] = [
  [/^\/$/, () => <HomePage />],
  [/^\/discover$/, () => <SearchPage />],
  [/^\/papers\/(?<paperId>[^/]+)$/, ({ paperId = "" }) => <PaperPage paperId={paperId} />],
  [/^\/projects$/, () => <ProjectsPage />],
  [/^\/projects\/new$/, () => <NewProjectPage />],
  [
    /^\/projects\/(?<projectId>[^/]+)$/,
    ({ projectId = "" }) => <ProjectPage projectId={projectId} />,
  ],
  [
    /^\/projects\/(?<projectId>[^/]+)\/board$/,
    ({ projectId = "" }) => <BoardPage projectId={projectId} />,
  ],
  [
    /^\/projects\/(?<projectId>[^/]+)\/sprints$/,
    ({ projectId = "" }) => <SprintsPage projectId={projectId} />,
  ],
  [
    /^\/projects\/(?<projectId>[^/]+)\/tickets$/,
    ({ projectId = "" }) => <TicketListPage projectId={projectId} />,
  ],
  [
    /^\/projects\/(?<projectId>[^/]+)\/tickets\/(?<ticketId>[^/]+)$/,
    ({ projectId = "", ticketId = "" }) => <TicketPage projectId={projectId} ticketId={ticketId} />,
  ],
];

function Screen() {
  const { pathname } = useAddress();
  for (const [pattern, view] of ROUTES) {
    const match = pattern.exec(pathname);
    // A new address is a new screen, as in the app.
    if (match) return <div key={pathname}>{view(match.groups ?? {})}</div>;
  }
  return <NotFoundView />;
}

/** Shows the screen of one address, and returns a person who can use it. */
export function renderApp(path: string) {
  goTo(path);
  const person = userEvent.setup();
  render(
    <AppProviders isRepeating={false}>
      <Screen />
    </AppProviders>,
  );
  return person;
}
