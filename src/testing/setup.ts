import { cleanup } from "@testing-library/react";
import { createElement, type ReactNode } from "react";
import { afterEach, vi } from "vitest";

vi.mock("next/navigation", async () => {
  const { router, useAddress } = await import("./router");
  return {
    useRouter: () => router,
    usePathname: () => useAddress().pathname,
    useSearchParams: () => useAddress().searchParams,
  };
});

// A plain link that moves the test's router, as the real one moves the page.
vi.mock("next/link", async () => {
  const { goTo } = await import("./router");
  type LinkProps = { href: string; children: ReactNode };
  return {
    default: ({ href, children, ...rest }: LinkProps) =>
      createElement(
        "a",
        {
          ...rest,
          href,
          onClick: (event: MouseEvent) => {
            event.preventDefault();
            goTo(href);
          },
        },
        children,
      ),
  };
});

// jsdom does not know dialogs yet.
HTMLDialogElement.prototype.showModal = function showModal() {
  this.open = true;
};
HTMLDialogElement.prototype.close = function close() {
  this.open = false;
};

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});
