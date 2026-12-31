"use client";

import { useState } from "react";
import { Button, ButtonLink } from "@/components/actions/Button";
import { CopyBox } from "@/components/actions/CopyBox";
import { Menu } from "@/components/actions/Menu";
import { Dialog } from "@/components/feedback/Dialog";
import {
  Choice,
  ChoiceGroup,
  SelectField,
  TextAreaField,
  TextField,
} from "@/components/forms/Form";
import { ReasonBox } from "@/components/forms/ReasonBox";
import { Tabs } from "@/components/layout/Tabs";
import { ApiError } from "@/core/errors/ApiError";
import { PreviewPage, Sample } from "@/shell/preview/Preview";

export default function ControlsPreview() {
  const [chosen, setChosen] = useState("Nothing yet");
  const [isOpen, setIsOpen] = useState(false);
  return (
    <PreviewPage title="Buttons, fields, menus and tabs">
      <Sample title="Buttons">
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
          <Button>Keep</Button>
          <Button variant="primary">Check again</Button>
          <Button variant="ghost">Close</Button>
          <Button variant="danger">Delete</Button>
          <Button size="small">Small</Button>
          <Button disabled>Not available</Button>
          <ButtonLink href="/preview/shared/controls">A link</ButtonLink>
        </div>
      </Sample>
      <Sample title="Fields">
        <TextField label="Name" hint="A short hint" defaultValue="Text" />
        <TextAreaField label="Why" rows={2} defaultValue="Because" />
        <SelectField label="Level" defaultValue="basics">
          <option value="basics">I know the basics</option>
          <option value="new">New to me</option>
        </SelectField>
        <ChoiceGroup legend="Choices">
          <Choice type="checkbox" label="Checkbox" defaultChecked />
          <Choice type="radio" name="choice" label="Choice" defaultChecked />
          <Choice type="checkbox" label="Switch" isSwitch defaultChecked />
        </ChoiceGroup>
      </Sample>
      <Sample title="Menu">
        <Menu
          label="More"
          items={["Move to Review", "Give to an agent", "Add a reason"].map((label) => ({
            label,
            onChoose: () => setChosen(label),
          }))}
        />
        <p>Chosen: {chosen}</p>
      </Sample>
      <Sample title="Tabs">
        <Tabs
          label="Parts of the ticket"
          tabs={[
            { id: "record", label: "Work record", count: 2, content: <p>The work record.</p> },
            { id: "checks", label: "Checks", count: 3, content: <p>The checks.</p> },
            { id: "history", label: "History", content: <p>The history.</p> },
          ]}
        />
      </Sample>
      <Sample title="Reason box">
        <ReasonBox confirm="Drop the question" onSave={setChosen} onCancel={() => undefined} />
        <ReasonBox confirm="Save" onSave={setChosen} isSaving />
        <ReasonBox
          confirm="Save"
          onSave={setChosen}
          error={new ApiError("unavailable", "The server said no.")}
        />
      </Sample>
      <Sample title="Copy box">
        <CopyBox label="Command for a script" text="curl -s http://127.0.0.1:8000/health" />
        <CopyBox label="A very long key" text={"x".repeat(160)} />
      </Sample>
      <Sample title="Dialog">
        <Button onClick={() => setIsOpen(true)}>Open the dialog</Button>
      </Sample>
      {isOpen && (
        <Dialog title="Delete this note?" onClose={() => setIsOpen(false)}>
          <p>You can bring it back for 30 days.</p>
        </Dialog>
      )}
    </PreviewPage>
  );
}
