import { render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { HomeView } from "@/features/home/home/HomeView";
import { PaperView } from "@/features/paper-search/paper/PaperView";
import { SearchView } from "@/features/paper-search/search/SearchView";
import { ProjectsView } from "@/features/projects/list/ProjectsView";
import { NewProjectView } from "@/features/projects/new/NewProjectView";
import { ProjectView } from "@/features/projects/project/ProjectView";
import { SprintsView } from "@/features/sprints/list/SprintsView";
import { BoardView } from "@/features/tickets/board/BoardView";
import { TicketListView } from "@/features/tickets/list/TicketListView";
import { TicketView } from "@/features/tickets/ticket/TicketView";
import { NotFoundView } from "@/shell/NotFoundView";
import { goTo, useAddress } from "./router";

type Params = Record<string, string>;

/** The same addresses as the folders in `src/app`. */
const ROUTES: [RegExp, (params: Params) => ReactNode][] = [
  [/^\/$/, () => <HomeView />],
  [/^\/discover$/, () => <SearchView />],
  [/^\/papers\/(?<paperId>[^/]+)$/, ({ paperId = "" }) => <PaperView paperId={paperId} />],
  [/^\/projects$/, () => <ProjectsView />],
  [/^\/projects\/new$/, () => <NewProjectView />],
  [
    /^\/projects\/(?<projectId>[^/]+)$/,
    ({ projectId = "" }) => <ProjectView projectId={projectId} />,
  ],
  [
    /^\/projects\/(?<projectId>[^/]+)\/board$/,
    ({ projectId = "" }) => <BoardView projectId={projectId} />,
  ],
  [
    /^\/projects\/(?<projectId>[^/]+)\/sprints$/,
    ({ projectId = "" }) => <SprintsView projectId={projectId} />,
  ],
  [
    /^\/projects\/(?<projectId>[^/]+)\/tickets$/,
    ({ projectId = "" }) => <TicketListView projectId={projectId} />,
  ],
  [
    /^\/projects\/(?<projectId>[^/]+)\/tickets\/(?<ticketId>[^/]+)$/,
    ({ projectId = "", ticketId = "" }) => <TicketView projectId={projectId} ticketId={ticketId} />,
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
  render(<Screen />);
  return person;
}
