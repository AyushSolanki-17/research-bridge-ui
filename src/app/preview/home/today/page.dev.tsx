"use client";

import { useState } from "react";
import { FAILED, LOADING, LONG_TEXT } from "@/components/preview/states";
import { Variants } from "@/components/preview/Variants";
import { Note } from "@/components/ui/Messages";
import { TodayView } from "@/features/home/TodayView";
import type { TodayData } from "@/features/home/today";
import { FIRST_DAY, SAMPLE_TODAY } from "@/features/home/todaySamples";

const long: TodayData = {
  ...SAMPLE_TODAY,
  decisions: SAMPLE_TODAY.decisions.map((item) => ({
    ...item,
    title: LONG_TEXT,
    detail: LONG_TEXT,
    options: item.options.map((option) => ({ ...option, label: LONG_TEXT })),
  })),
};

export default function TodayPreview() {
  const [done, setDone] = useState("");
  const answer = (id: string, option: string) => setDone(`Answered ${id}: ${option}`);
  const answered = {
    words: "Lowered to 2. Claude Code reads it when it next checks in.",
    onUndo: () => setDone("Undo"),
  };
  const view = (value: TodayData) => (
    <TodayView data={{ status: "ready", value }} onAnswer={answer} />
  );
  return (
    <>
      <Variants
        variants={{
          Ready: view(SAMPLE_TODAY),
          Answered: (
            <TodayView
              data={{ status: "ready", value: SAMPLE_TODAY }}
              onAnswer={answer}
              answered={answered}
            />
          ),
          "Nothing waits": view({ ...SAMPLE_TODAY, decisions: [] }),
          "First day": view(FIRST_DAY),
          "Long text": view(long),
          Loading: <TodayView data={LOADING} onAnswer={answer} />,
          Error: <TodayView data={FAILED} onAnswer={answer} />,
        }}
      />
      {done && <Note>{done}</Note>}
    </>
  );
}
