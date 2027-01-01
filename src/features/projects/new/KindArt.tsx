import type { ReactNode } from "react";
import type { ProjectKind } from "../data/project";
import styles from "../projects.module.css";

const DRAWINGS: Record<ProjectKind, ReactNode> = {
  engineering: (
    <>
      <rect x="59" y="12" width="26" height="4" rx="2.0" fill="var(--ink2)" opacity="0.8" />
      <rect x="129" y="12" width="26" height="4" rx="2.0" fill="var(--ink2)" opacity="0.8" />
      <rect x="199" y="12" width="26" height="4" rx="2.0" fill="var(--ink2)" opacity="0.8" />
      <rect x="59" y="24" width="62" height="30" rx="4" fill="var(--card)" stroke="var(--line)" />
      <rect x="67" y="32" width="36" height="4" rx="2.0" fill="var(--ink)" opacity="0.75" />
      <rect x="67" y="42" width="28" height="4" rx="2.0" fill="var(--ctl)" opacity="0.55" />
      <circle cx="110" cy="39" r="4.500" fill="none" stroke="var(--org)" strokeWidth="2" />
      <rect x="59" y="58" width="62" height="30" rx="4" fill="var(--card)" stroke="var(--line)" />
      <rect x="67" y="66" width="36" height="4" rx="2.0" fill="var(--ink)" opacity="0.75" />
      <rect x="67" y="76" width="28" height="4" rx="2.0" fill="var(--ctl)" opacity="0.55" />
      <circle cx="110" cy="73" r="4.500" fill="none" stroke="var(--org)" strokeWidth="2" />
      <rect x="129" y="24" width="62" height="30" rx="4" fill="var(--card)" stroke="var(--line)" />
      <rect x="137" y="32" width="36" height="4" rx="2.0" fill="var(--ink)" opacity="0.75" />
      <rect x="137" y="42" width="28" height="4" rx="2.0" fill="var(--ctl)" opacity="0.55" />
      <circle cx="180" cy="39" r="4.500" fill="none" stroke="var(--org)" strokeWidth="2" />
      <g>
        <rect x="129" y="58" width="62" height="30" rx="4" fill="var(--card)" stroke="var(--org)" />
        <rect x="137" y="66" width="34" height="4" rx="2.0" fill="var(--ink)" opacity="0.75" />
        <rect x="137" y="76" width="24" height="4" rx="2.0" fill="var(--ctl)" opacity="0.55" />
        <circle cx="180" cy="73" r="4.500" fill="var(--org)" />
      </g>
      <rect x="199" y="24" width="62" height="30" rx="4" fill="var(--card)" stroke="var(--line)" />
      <rect x="207" y="32" width="36" height="4" rx="2.0" fill="var(--ink)" opacity="0.75" />
      <rect x="207" y="42" width="28" height="4" rx="2.0" fill="var(--ctl)" opacity="0.55" />
      <circle cx="250" cy="39" r="6.500" fill="var(--green)" />
      <path
        d="M247.2 39l2 2.200 3.800-4.200"
        fill="none"
        stroke="var(--card)"
        strokeWidth="1.700"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect x="199" y="58" width="62" height="30" rx="4" fill="var(--card)" stroke="var(--line)" />
      <rect x="207" y="66" width="36" height="4" rx="2.0" fill="var(--ink)" opacity="0.75" />
      <rect x="207" y="76" width="28" height="4" rx="2.0" fill="var(--ctl)" opacity="0.55" />
      <circle cx="250" cy="73" r="6.500" fill="var(--green)" />
      <path
        d="M247.2 73l2 2.200 3.800-4.200"
        fill="none"
        stroke="var(--card)"
        strokeWidth="1.700"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect x="199" y="92" width="62" height="30" rx="4" fill="var(--card)" stroke="var(--line)" />
      <rect x="207" y="100" width="36" height="4" rx="2.0" fill="var(--ink)" opacity="0.75" />
      <rect x="207" y="110" width="28" height="4" rx="2.0" fill="var(--ctl)" opacity="0.55" />
      <circle cx="250" cy="107" r="6.500" fill="var(--green)" />
      <path
        d="M247.2 107l2 2.200 3.800-4.200"
        fill="none"
        stroke="var(--card)"
        strokeWidth="1.700"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </>
  ),
  research: (
    <>
      <rect x="66" y="14" width="76" height="100" rx="4" fill="var(--card)" stroke="var(--line)" />
      <rect x="76" y="26" width="40" height="5" rx="2.5" fill="var(--ink)" opacity="0.8" />
      <rect x="76" y="40" width="56" height="4" rx="2.0" fill="var(--ctl)" opacity="0.55" />
      <rect x="76" y="49" width="50" height="4" rx="2.0" fill="var(--ctl)" opacity="0.55" />
      <rect x="73" y="57" width="62" height="11" rx="2" fill="var(--hl)" />
      <rect x="76" y="60" width="54" height="4" rx="2.0" fill="var(--ink)" opacity="0.7" />
      <rect x="76" y="75" width="56" height="4" rx="2.0" fill="var(--ctl)" opacity="0.55" />
      <rect x="76" y="84" width="42" height="4" rx="2.0" fill="var(--ctl)" opacity="0.55" />
      <rect x="76" y="93" width="52" height="4" rx="2.0" fill="var(--ctl)" opacity="0.55" />
      <path
        d="M135 62.500H176V38M176 62.500V90"
        fill="none"
        stroke="var(--blue)"
        strokeWidth="1.500"
      />
      <rect x="168" y="22" width="88" height="34" rx="4" fill="var(--card)" stroke="var(--line)" />
      <rect x="176" y="31" width="16" height="16" rx="4" fill="var(--blue)" />
      <path
        d="M180.500 39l2.500 2.600 4.500-5"
        fill="none"
        stroke="var(--card)"
        strokeWidth="1.800"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect x="199" y="32" width="46" height="4" rx="2.0" fill="var(--ink)" opacity="0.75" />
      <rect x="199" y="42" width="34" height="4" rx="2.0" fill="var(--ctl)" opacity="0.55" />
      <rect x="168" y="72" width="88" height="34" rx="4" fill="var(--card)" stroke="var(--line)" />
      <rect x="176" y="81" width="16" height="16" rx="4" fill="var(--blue)" />
      <path
        d="M180.500 89l2.500 2.600 4.500-5"
        fill="none"
        stroke="var(--card)"
        strokeWidth="1.800"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect x="199" y="82" width="46" height="4" rx="2.0" fill="var(--ink)" opacity="0.75" />
      <rect x="199" y="92" width="34" height="4" rx="2.0" fill="var(--ctl)" opacity="0.55" />
    </>
  ),
  both: (
    <>
      <rect x="52" y="14" width="76" height="100" rx="4" fill="var(--card)" stroke="var(--line)" />
      <rect x="62" y="26" width="40" height="5" rx="2.5" fill="var(--ink)" opacity="0.8" />
      <rect x="62" y="40" width="56" height="4" rx="2.0" fill="var(--ctl)" opacity="0.55" />
      <rect x="62" y="49" width="50" height="4" rx="2.0" fill="var(--ctl)" opacity="0.55" />
      <rect x="59" y="57" width="62" height="11" rx="2" fill="var(--hl)" />
      <rect x="62" y="60" width="54" height="4" rx="2.0" fill="var(--ink)" opacity="0.7" />
      <rect x="62" y="75" width="56" height="4" rx="2.0" fill="var(--ctl)" opacity="0.55" />
      <rect x="62" y="84" width="42" height="4" rx="2.0" fill="var(--ctl)" opacity="0.55" />
      <rect x="62" y="93" width="52" height="4" rx="2.0" fill="var(--ctl)" opacity="0.55" />
      <path d="M121 62.500H198" fill="none" stroke="var(--ink)" strokeWidth="1.500" />
      <circle cx="160" cy="62.500" r="13" fill="var(--ink)" />
      <g
        transform="translate(152 54.500) scale(.667)"
        fill="none"
        stroke="var(--card)"
        strokeWidth="2.400"
        strokeLinecap="round"
      >
        <path d="M9 17H7A5 5 0 0 1 7 7h2M15 7h2a5 5 0 1 1 0 10h-2M8 12h8" />
      </g>
      <rect x="198" y="13" width="70" height="30" rx="4" fill="var(--card)" stroke="var(--line)" />
      <rect x="206" y="21" width="44" height="4" rx="2.0" fill="var(--ink)" opacity="0.75" />
      <rect x="206" y="31" width="36" height="4" rx="2.0" fill="var(--ctl)" opacity="0.55" />
      <circle cx="257" cy="28" r="4.500" fill="none" stroke="var(--org)" strokeWidth="2" />
      <rect x="198" y="47.5" width="70" height="30" rx="4" fill="var(--card)" stroke="var(--org)" />
      <rect x="206" y="55.5" width="40" height="4" rx="2.0" fill="var(--ink)" opacity="0.75" />
      <rect x="206" y="65.5" width="28" height="4" rx="2.0" fill="var(--ctl)" opacity="0.55" />
      <circle cx="257" cy="62.500" r="4.500" fill="var(--org)" />
      <rect x="198" y="82" width="70" height="30" rx="4" fill="var(--card)" stroke="var(--line)" />
      <rect x="206" y="90" width="44" height="4" rx="2.0" fill="var(--ink)" opacity="0.75" />
      <rect x="206" y="100" width="36" height="4" rx="2.0" fill="var(--ctl)" opacity="0.55" />
      <circle cx="257" cy="97" r="6.500" fill="var(--green)" />
      <path
        d="M254.2 97l2 2.200 3.800-4.200"
        fill="none"
        stroke="var(--card)"
        strokeWidth="1.700"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </>
  ),
};

/** A small picture of what a kind of project holds. Decoration: the words beside it say it. */
export function KindArt({ kind }: { kind: ProjectKind }) {
  return (
    <svg className={styles.art} viewBox="0 0 320 128" aria-hidden="true">
      {DRAWINGS[kind]}
    </svg>
  );
}
