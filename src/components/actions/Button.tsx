import Link from "next/link";
import type { ComponentProps } from "react";
import { cx } from "@/components/cx";
import styles from "./Button.module.css";

type Look = {
  variant?: "default" | "primary" | "ghost" | "danger";
  size?: "medium" | "small";
};

function classes({ variant = "default", size = "medium" }: Look, extra?: string) {
  return cx(styles.button, styles[variant], size === "small" && styles.small, extra);
}

export function Button({ variant, size, className, ...rest }: ComponentProps<"button"> & Look) {
  const look = { ...(variant && { variant }), ...(size && { size }) };
  return <button type="button" className={classes(look, className)} {...rest} />;
}

/** A link that looks like a button. It goes somewhere, so it stays a link. */
export function ButtonLink({
  variant,
  size,
  className,
  ...rest
}: ComponentProps<typeof Link> & Look) {
  const look = { ...(variant && { variant }), ...(size && { size }) };
  return <Link className={classes(look, className)} {...rest} />;
}
