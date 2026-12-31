/** The types of the home page, as the server sends them. */

export type HomeItem = {
  /** More kinds will come. Show `text`, never the kind. */
  kind: string;
  project: { id: string; short_name: string; name: string };
  title: string;
  text: string;
  date: string;
  /** Without one, the item opens its project. */
  ticket_id: string | null;
};

export type Home = {
  needs_decision: HomeItem[];
  blocked: HomeItem[];
  due: HomeItem[];
  recent: HomeItem[];
};

export function itemAddress({ project, ticket_id }: HomeItem): string {
  const address = `/projects/${project.id}`;
  return ticket_id ? `${address}/tickets/${ticket_id}` : address;
}
