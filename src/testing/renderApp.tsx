import { render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { ClaimDetailPage } from "@/features/claims/ClaimDetailPage";
import { ClaimsPage } from "@/features/claims/ClaimsPage";
import { EpicDetailPage } from "@/features/epics/EpicDetailPage";
import { EpicsPage } from "@/features/epics/EpicsPage";
import { ConcludePage } from "@/features/experiments/ConcludePage";
import { ExperimentDetailPage } from "@/features/experiments/ExperimentDetailPage";
import { ExperimentsPage } from "@/features/experiments/ExperimentsPage";
import { HomePage } from "@/features/home/home/HomePage";
import { PaperDetailPage } from "@/features/library/PaperDetailPage";
import { PapersPage } from "@/features/library/PapersPage";
import { PaperPlanPage } from "@/features/manuscripts/PaperPlanPage";
import { PaperPage } from "@/features/paper-search/paper/PaperPage";
import { SearchPage } from "@/features/paper-search/search/SearchPage";
import { ProjectsPage } from "@/features/projects/list/ProjectsPage";
import { NewProjectPage } from "@/features/projects/new/NewProjectPage";
import { ProjectPage } from "@/features/projects/project/ProjectPage";
import { DecisionPage } from "@/features/research/DecisionPage";
import { QuestionPage } from "@/features/research/QuestionPage";
import { QuestionsPage } from "@/features/research/QuestionsPage";
import { ProjectSettingsPage } from "@/features/settings/ProjectSettingsPage";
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
  [
    /^\/projects\/(?<projectId>[^/]+)\/questions$/,
    ({ projectId = "" }) => <QuestionsPage projectId={projectId} />,
  ],
  [
    /^\/projects\/(?<projectId>[^/]+)\/questions\/(?<questionId>[^/]+)$/,
    ({ projectId = "", questionId = "" }) => (
      <QuestionPage projectId={projectId} questionId={questionId} />
    ),
  ],
  [
    /^\/projects\/(?<projectId>[^/]+)\/decisions$/,
    ({ projectId = "" }) => <QuestionsPage projectId={projectId} />,
  ],
  [
    /^\/projects\/(?<projectId>[^/]+)\/decisions\/(?<decisionId>[^/]+)$/,
    ({ projectId = "", decisionId = "" }) => (
      <DecisionPage projectId={projectId} decisionId={decisionId} />
    ),
  ],
  [
    /^\/projects\/(?<projectId>[^/]+)\/papers$/,
    ({ projectId = "" }) => <PapersPage projectId={projectId} />,
  ],
  [
    /^\/projects\/(?<projectId>[^/]+)\/papers\/(?<paperId>[^/]+)$/,
    ({ projectId = "", paperId = "" }) => (
      <PaperDetailPage projectId={projectId} paperId={paperId} />
    ),
  ],
  [
    /^\/projects\/(?<projectId>[^/]+)\/experiments$/,
    ({ projectId = "" }) => <ExperimentsPage projectId={projectId} />,
  ],
  [
    /^\/projects\/(?<projectId>[^/]+)\/experiments\/(?<experimentId>[^/]+)$/,
    ({ projectId = "", experimentId = "" }) => (
      <ExperimentDetailPage projectId={projectId} experimentId={experimentId} />
    ),
  ],
  [
    /^\/projects\/(?<projectId>[^/]+)\/experiments\/(?<experimentId>[^/]+)\/conclude$/,
    ({ projectId = "", experimentId = "" }) => (
      <ConcludePage projectId={projectId} experimentId={experimentId} />
    ),
  ],
  [
    /^\/projects\/(?<projectId>[^/]+)\/claims$/,
    ({ projectId = "" }) => <ClaimsPage projectId={projectId} />,
  ],
  [
    /^\/projects\/(?<projectId>[^/]+)\/claims\/(?<claimId>[^/]+)$/,
    ({ projectId = "", claimId = "" }) => (
      <ClaimDetailPage projectId={projectId} claimId={claimId} />
    ),
  ],
  [
    /^\/projects\/(?<projectId>[^/]+)\/paper-plan$/,
    ({ projectId = "" }) => <PaperPlanPage projectId={projectId} />,
  ],
  [
    /^\/projects\/(?<projectId>[^/]+)\/epics$/,
    ({ projectId = "" }) => <EpicsPage projectId={projectId} />,
  ],
  [
    /^\/projects\/(?<projectId>[^/]+)\/epics\/(?<epicId>[^/]+)$/,
    ({ projectId = "", epicId = "" }) => <EpicDetailPage projectId={projectId} epicId={epicId} />,
  ],
  [
    /^\/projects\/(?<projectId>[^/]+)\/settings$/,
    ({ projectId = "" }) => <ProjectSettingsPage projectId={projectId} />,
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
