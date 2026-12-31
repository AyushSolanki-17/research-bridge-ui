import Link from "next/link";
import { Button } from "@/components/actions/Button";
import { Row, Rows } from "@/components/data/Rows";
import { Tag } from "@/components/data/Tag";
import { Note } from "@/components/feedback/Messages";
import { Choice } from "@/components/forms/Form";
import { Section } from "@/components/layout/Page";
import { formatMoment } from "@/core/dates";
import type { Artifact, ArtifactDetail, LinkKind, Readers } from "./artifacts";

type ArtifactSideProps = {
  detail: ArtifactDetail;
  onCompare: (artifactId: string, version: number) => void;
  onReaders: (artifactId: string, readers: Readers) => void;
};

const GROUPS: [kind: LinkKind, title: string, whenEmpty: string][] = [
  ["ticket", "Belongs to", "No ticket links to it."],
  ["run", "Runs", "No run links to it."],
  ["claim", "Claims that use it", "No claim uses it yet."],
  ["code", "Code that uses it", "No code uses it yet."],
];

export function ArtifactSide({ detail, onCompare, onReaders }: ArtifactSideProps) {
  const { artifact, readers } = detail;
  return (
    <>
      {GROUPS.map(([kind, title, whenEmpty]) => (
        <Links key={kind} artifact={artifact} kind={kind} title={title} whenEmpty={whenEmpty} />
      ))}
      <Versions artifact={artifact} onCompare={onCompare} />
      <WhoReads readers={readers} onChange={(next) => onReaders(artifact.id, next)} />
    </>
  );
}

type LinksProps = { artifact: Artifact; kind: LinkKind; title: string; whenEmpty: string };

function Links({ artifact, kind, title, whenEmpty }: LinksProps) {
  const links = artifact.links.filter((link) => link.kind === kind);
  return (
    <Section title={title}>
      {links.length === 0 && <Note>{whenEmpty}</Note>}
      {links.length > 0 && (
        <Rows>
          {links.map((link) => (
            <Row
              key={link.href + link.label}
              title={<Link href={link.href}>{link.label}</Link>}
              detail={link.detail}
              end={link.is_checked && <Tag tone="green">Passed</Tag>}
            />
          ))}
        </Rows>
      )}
    </Section>
  );
}

type VersionsProps = {
  artifact: Artifact;
  onCompare: (artifactId: string, version: number) => void;
};

function Versions({ artifact, onCompare }: VersionsProps) {
  const newestFirst = [...artifact.versions].sort((one, other) => other.number - one.number);
  return (
    <Section title="Versions">
      {newestFirst.length === 0 && <Note>Only its address is kept, so it has no versions.</Note>}
      {newestFirst.length > 0 && (
        <Rows>
          {newestFirst.map((version) => (
            <Row
              key={version.number}
              title={`Version ${version.number}`}
              detail={[formatMoment(version.saved_at), version.note].filter(Boolean).join(" · ")}
              end={
                version.number === artifact.version ? (
                  <Tag tone="solid">Latest</Tag>
                ) : (
                  <Button
                    size="small"
                    aria-label={`Compare version ${version.number}`}
                    onClick={() => onCompare(artifact.id, version.number)}
                  >
                    Compare
                  </Button>
                )
              }
            />
          ))}
        </Rows>
      )}
    </Section>
  );
}

const READERS: [key: keyof Readers, label: string][] = [
  ["people", "People in this project"],
  ["agents", "Agents, when their ticket links to it"],
  ["guests", "Guests with the dossier"],
];

function WhoReads({ readers, onChange }: { readers: Readers; onChange: (next: Readers) => void }) {
  return (
    <Section title="Who may read it">
      {READERS.map(([key, label]) => (
        <Choice
          key={key}
          type="checkbox"
          label={label}
          checked={readers[key]}
          onChange={(event) => onChange({ ...readers, [key]: event.target.checked })}
        />
      ))}
    </Section>
  );
}
