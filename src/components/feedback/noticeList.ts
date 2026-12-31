/** The popups for quick actions, which have no form or section to show their result in. */

import { createContext, useContext } from "react";

export type Notice = {
  id: number;
  title: string;
  text: string;
  isError: boolean;
};

const MOST_AT_ONCE = 3;

/** Keeps the open popups. The app makes one of these and shares it through the context. */
export class NoticeList {
  #notices: readonly Notice[] = [];
  #lastId = 0;
  readonly #listeners = new Set<() => void>();

  readonly subscribe = (listener: () => void): (() => void) => {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  };

  readonly read = (): readonly Notice[] => this.#notices;

  /** Says that something worked. It leaves by itself. */
  succeed(title: string): void {
    this.#add({ title, text: "", isError: false });
  }

  /** Says that something failed. It stays until the person closes it. */
  fail(title: string, text: string): void {
    this.#add({ title, text, isError: true });
  }

  readonly close = (id: number): void => {
    this.#set(this.#notices.filter((notice) => notice.id !== id));
  };

  #add(notice: Omit<Notice, "id">): void {
    this.#lastId += 1;
    this.#set([...this.#notices, { ...notice, id: this.#lastId }].slice(-MOST_AT_ONCE));
  }

  #set(notices: readonly Notice[]): void {
    this.#notices = notices;
    for (const listener of this.#listeners) listener();
  }
}

export const NoticeContext = createContext<NoticeList | null>(null);

export function useNotices(): NoticeList {
  const notices = useContext(NoticeContext);
  if (!notices) throw new Error("useNotices needs a NoticeContext around it. See AppProviders.");
  return notices;
}
