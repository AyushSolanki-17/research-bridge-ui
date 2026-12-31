import type { FormEventHandler, ReactNode } from "react";
import { Button } from "@/components/actions/Button";
import { Dialog } from "@/components/feedback/Dialog";
import { ErrorPanel } from "@/components/feedback/ErrorPanel";
import { Form } from "./Form";

type SaveFormProps = {
  /** From `useSaveForm`. */
  form: { submit: FormEventHandler; failure: Error | undefined; isSaving: boolean };
  /** What the button does, such as "Add ticket". */
  action: string;
  /** Such as "We could not save the ticket". */
  errorTitle?: string;
  variant?: "primary" | "default";
  children: ReactNode;
};

/** The fields, what went wrong, and the button that saves. */
export function SaveForm(props: SaveFormProps) {
  const { form, action, errorTitle, variant = "primary", children } = props;
  return (
    // Our own messages stand beside the fields, so the browser's are off.
    <Form onSubmit={form.submit} aria-label={action} noValidate>
      {children}
      {form.failure && <ErrorPanel error={form.failure} title={errorTitle} />}
      <div>
        <Button type="submit" variant={variant} disabled={form.isSaving}>
          {form.isSaving ? "Saving…" : action}
        </Button>
      </div>
    </Form>
  );
}

type FormDialogProps = SaveFormProps & { title: string; onClose: () => void };

/** The same in a window above the page. It stays open, with every typed word, until it is saved. */
export function FormDialog({ title, onClose, ...form }: FormDialogProps) {
  return (
    <Dialog title={title} onClose={onClose}>
      <SaveForm {...form} />
    </Dialog>
  );
}
