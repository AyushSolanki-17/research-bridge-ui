import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { type DefaultValues, type FieldValues, type Path, useForm } from "react-hook-form";
import type { z } from "zod";
import { ApiError } from "@/core/errors/ApiError";

type SaveFormOptions<Values extends FieldValues> = {
  /** Checks the shape only, such as "required". The server decides every other rule. */
  schema: z.ZodType<Values, Values>;
  startValues: Values;
  /** Saves. When it fails, the form shows why and keeps everything that was typed. */
  onSave: (values: Values) => Promise<unknown>;
  /** Empties the form after saving, for a form that adds one thing after another. */
  isEmptiedAfterSaving?: boolean;
};

/** One form: its values, its checks, saving, and the error beside the field that caused it. */
export function useSaveForm<Values extends FieldValues>(options: SaveFormOptions<Values>) {
  const { schema, startValues, onSave, isEmptiedAfterSaving = false } = options;
  const [failure, setFailure] = useState<Error>();
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    // The library asks for a type that leaves fields out. All of them are here.
    defaultValues: startValues as DefaultValues<Values>,
  });
  const { errors, isSubmitting } = form.formState;

  const submit = form.handleSubmit(async (values) => {
    setFailure(undefined);
    try {
      await onSave(values);
      if (isEmptiedAfterSaving) form.reset();
    } catch (error) {
      if (!showBesideFields(error)) setFailure(toError(error));
    }
  });

  /** Returns whether every problem has a field here to stand beside. */
  function showBesideFields(error: unknown): boolean {
    if (!(error instanceof ApiError) || error.fields.length === 0) return false;
    if (!error.fields.every(({ field }) => field in startValues)) return false;
    for (const [index, { field, message }] of error.fields.entries()) {
      form.setError(field as Path<Values>, { message }, { shouldFocus: index === 0 });
    }
    return true;
  }

  /** What a field part needs: `<TextField label="Title" {...field("title")} />`. */
  function field(name: Path<Values>) {
    const message = errors[name]?.message;
    return { ...form.register(name), error: typeof message === "string" ? message : undefined };
  }

  return { field, submit, failure, isSaving: isSubmitting };
}

function toError(error: unknown): Error {
  return error instanceof Error ? error : new Error(String(error));
}
