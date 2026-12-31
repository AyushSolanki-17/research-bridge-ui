import { type ComponentProps, type ReactNode, useId } from "react";
import { cx } from "@/components/cx";
import { Icon } from "@/components/icons/Icon";
import styles from "./Form.module.css";

/** A form, one field below the other. */
export function Form({ className, ...rest }: ComponentProps<"form">) {
  return <form className={cx(styles.form, className)} {...rest} />;
}

/** Fields that stand side by side while there is room. */
export function FieldRow({ children }: { children: ReactNode }) {
  return <div className={styles.row}>{children}</div>;
}

type Labelled = {
  label: string;
  hint?: string | undefined;
  /** What is wrong with the value. It stands below the field and is read out with it. */
  error?: string | undefined;
};

type FieldFrameProps = Labelled & { id: string; children: ReactNode };

/** The label, hint and error are beside the field and not inside its label, so its name stays short. */
function FieldFrame({ id, label, hint, error, children }: FieldFrameProps) {
  return (
    <div className={styles.field}>
      <label className={styles.label} htmlFor={id}>
        {label}
      </label>
      {children}
      {hint && (
        <small id={`${id}-hint`} className={styles.hint}>
          {hint}
        </small>
      )}
      {error && (
        <small id={`${id}-error`} className={styles.error}>
          {error}
        </small>
      )}
    </div>
  );
}

/** Joins a field with its hint and its error, for screen readers. */
function describedBy(id: string, { hint, error }: Omit<Labelled, "label">) {
  const ids = [error && `${id}-error`, hint && `${id}-hint`].filter(Boolean).join(" ");
  return { "aria-describedby": ids || undefined, "aria-invalid": error ? true : undefined };
}

export function TextField({ label, hint, error, ...rest }: Labelled & ComponentProps<"input">) {
  const id = useId();
  return (
    <FieldFrame id={id} label={label} hint={hint} error={error}>
      <input id={id} className={styles.control} {...describedBy(id, { hint, error })} {...rest} />
    </FieldFrame>
  );
}

export function TextAreaField({
  label,
  hint,
  error,
  ...rest
}: Labelled & ComponentProps<"textarea">) {
  const id = useId();
  return (
    <FieldFrame id={id} label={label} hint={hint} error={error}>
      <textarea
        id={id}
        className={cx(styles.control, styles.area)}
        {...describedBy(id, { hint, error })}
        {...rest}
      />
    </FieldFrame>
  );
}

export function SelectField({ label, hint, error, ...rest }: Labelled & ComponentProps<"select">) {
  const id = useId();
  return (
    <FieldFrame id={id} label={label} hint={hint} error={error}>
      <span className={styles.select}>
        <select
          id={id}
          className={styles.control}
          {...describedBy(id, { hint, error })}
          {...rest}
        />
        <Icon name="chevronDown" />
      </span>
    </FieldFrame>
  );
}

/** One line to search with. Its label is only read out, because its place explains it. */
export function SearchField({ label, ...rest }: { label: string } & ComponentProps<"input">) {
  return <input type="search" aria-label={label} {...rest} />;
}

type ChoiceProps = ComponentProps<"input"> & {
  label: ReactNode;
  type: "checkbox" | "radio";
  /** Draws a checkbox as a switch, for a setting that works at once. */
  isSwitch?: boolean;
};

export function Choice({ label, isSwitch, ...rest }: ChoiceProps) {
  return (
    <label className={styles.choice}>
      <input
        {...rest}
        className={cx(isSwitch && styles.switch)}
        role={isSwitch ? "switch" : undefined}
      />
      <span>{label}</span>
    </label>
  );
}

type ChoiceGroupProps = { legend: string; error?: string | undefined; children: ReactNode };

export function ChoiceGroup({ legend, error, children }: ChoiceGroupProps) {
  const errorId = useId();
  return (
    <fieldset className={styles.group} aria-describedby={error ? errorId : undefined}>
      <legend>{legend}</legend>
      {children}
      {error && (
        <small id={errorId} className={styles.error}>
          {error}
        </small>
      )}
    </fieldset>
  );
}
