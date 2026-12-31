"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/actions/Button";
import { LoadedView } from "@/components/feedback/LoadedView";
import { Icon } from "@/components/icons/Icon";
import { PageHeader, Split } from "@/components/layout/Page";
import { Tabs } from "@/components/layout/Tabs";
import type { Loaded } from "@/core/api/useLoaded";
import { TemplateSide } from "./TemplateSide";
import { GuidelineList, TemplateList } from "./TemplateTables";
import type { TemplatesData } from "./templates";

export type TemplateActions = {
  onBringIn: () => void;
  onNewTemplate: () => void;
  onEditTemplate: (templateId: string) => void;
  onNewGuideline: () => void;
  onEditGuideline: (guidelineId: string) => void;
};

type TemplatesViewProps = TemplateActions & {
  data: Loaded<TemplatesData>;
  addHref: string;
  agentsHref: string;
};

/** What people and agents follow when they write something. */
export function TemplatesView({ data, addHref, agentsHref, ...actions }: TemplatesViewProps) {
  return (
    <>
      <PageHeader
        title="Templates and guidelines"
        summary="What you and your agents follow when you write something"
        actions={
          <>
            <Button onClick={actions.onBringIn}>
              <Icon name="uploadTray" size={15} />
              Bring in templates
            </Button>
            <Button variant="primary" onClick={actions.onNewTemplate}>
              <Icon name="plus" size={15} />
              New template
            </Button>
          </>
        }
      />
      <LoadedView data={data} label="Loading the templates…">
        {(value) => <Forms data={value} addHref={addHref} agentsHref={agentsHref} {...actions} />}
      </LoadedView>
    </>
  );
}

type FormsProps = Omit<TemplatesViewProps, "data"> & { data: TemplatesData };

/** Holds which template is shown beside the list. */
function Forms({ data, addHref, agentsHref, ...actions }: FormsProps) {
  const [openId, setOpenId] = useState(data.templates[0]?.id);
  const open = data.templates.find((item) => item.id === openId) ?? data.templates[0];
  const tabs = [
    {
      id: "templates",
      label: "Templates",
      content: (
        <TemplateList
          templates={data.templates}
          openId={open?.id}
          addHref={addHref}
          onOpen={setOpenId}
          onEdit={actions.onEditTemplate}
        />
      ),
    },
    {
      id: "guidelines",
      label: "Guidelines",
      content: (
        <GuidelineList
          guidelines={data.guidelines}
          onEdit={actions.onEditGuideline}
          onNew={actions.onNewGuideline}
        />
      ),
    },
  ];
  return (
    <Split
      aside={
        <TemplateSide open={open} agents={<Link href={agentsHref}>What agents may do</Link>} />
      }
    >
      <Tabs label="Templates and guidelines" tabs={tabs} />
    </Split>
  );
}
