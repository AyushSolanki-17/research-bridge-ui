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

type Labelled = { label: string; hint?: string };

/** The hint is beside the label and not inside it, so the field's name stays short. */
export function TextField({ label, hint, ...rest }: Labelled & ComponentProps<"input">) {
  const id = useId();
  const hintId = `${id}-hint`;
  return (
    <div className={styles.field}>
      <label className={styles.label} htmlFor={id}>
        {label}
      </label>
      <input
        id={id}
        className={styles.control}
        aria-describedby={hint ? hintId : undefined}
        {...rest}
      />
      {hint && (
        <small id={hintId} className={styles.hint}>
          {hint}
        </small>
      )}
    </div>
  );
}

export function TextAreaField({ label, ...rest }: Labelled & ComponentProps<"textarea">) {
  return (
    <label className={styles.label}>
      {label}
      <textarea className={cx(styles.control, styles.area)} {...rest} />
    </label>
  );
}

export function SelectField({ label, ...rest }: Labelled & ComponentProps<"select">) {
  return (
    <label className={styles.label}>
      {label}
      <span className={styles.select}>
        <select className={styles.control} {...rest} />
        <Icon name="chevronDown" />
      </span>
    </label>
  );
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

export function ChoiceGroup({ legend, children }: { legend: string; children: ReactNode }) {
  return (
    <fieldset className={styles.group}>
      <legend>{legend}</legend>
      {children}
    </fieldset>
  );
}
