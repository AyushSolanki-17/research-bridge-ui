import { type FormEvent, useState } from "react";
import { Button } from "@/components/ui/Button";
import { CopyBox } from "@/components/ui/CopyBox";
import { type Column, DataTable } from "@/components/ui/DataTable";
import { Dialog } from "@/components/ui/Dialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { Choice, ChoiceGroup, Form, TextField } from "@/components/ui/Form";
import { Icon } from "@/components/ui/Icon";
import { LoadedView } from "@/components/ui/LoadedView";
import { ErrorMessage, Note } from "@/components/ui/Messages";
import { PageHeader, Section, Split } from "@/components/ui/Page";
import { formatMoment } from "@/lib/dates";
import type { Loaded } from "@/lib/useLoaded";
import {
  type Invitation,
  type InvitationRequest,
  isLastOwner,
  type NewInvitation,
  PERSONAL_MODE_TEXT,
  PERSONAL_MODE_TITLE,
  type PeopleData,
  type Person,
  ROLE_MEANS,
  ROLE_WORDS,
  type Role,
} from "./accounts";
import styles from "./accounts.module.css";

export type PeopleActions = {
  onInvite: (request: InvitationRequest) => void;
  onCancelInvitation: (id: string) => void;
  onChangeRole: (id: string, role: Role) => void;
  onRemove: (id: string) => void;
};

type PeopleViewProps = PeopleActions & {
  data: Loaded<PeopleData>;
  /** An invitation that was just made. Its link is shown until the person leaves. */
  newInvitation?: NewInvitation | undefined;
  error?: Error | undefined;
};

/** Who uses this server, their roles, and the links that let others in. */
export function PeopleView({ data, ...rest }: PeopleViewProps) {
  return (
    <>
      <PageHeader title="People" />
      <LoadedView data={data} label="Loading the people…">
        {(value) => <People data={value} {...rest} />}
      </LoadedView>
    </>
  );
}

type PeopleProps = Omit<PeopleViewProps, "data"> & { data: PeopleData };

function People({ data, newInvitation, error, ...actions }: PeopleProps) {
  const [removing, setRemoving] = useState<Person>();
  if (data.mode === "personal") {
    return <EmptyState title={PERSONAL_MODE_TITLE}>{PERSONAL_MODE_TEXT}</EmptyState>;
  }
  const isOwner = data.me.role === "owner";
  const list = (
    <>
      {error && <ErrorMessage error={error} />}
      <DataTable
        label="People"
        items={data.people}
        keyOf={(person) => person.id}
        columns={personColumns(data, actions.onChangeRole, setRemoving)}
      />
      {data.people.some((person) => isLastOwner(data.people, person)) && isOwner && (
        <p className={styles.foot}>
          The last owner cannot be removed or become a member. Make another person an owner first.
        </p>
      )}
      {data.invitations.length > 0 && (
        <Invitations invitations={data.invitations} onCancel={actions.onCancelInvitation} />
      )}
    </>
  );
  return (
    <>
      {isOwner ? (
        <Split aside={<Invite newInvitation={newInvitation} onInvite={actions.onInvite} />}>
          {list}
        </Split>
      ) : (
        list
      )}
      {removing && (
        <Dialog title={`Remove ${removing.name}?`} onClose={() => setRemoving(undefined)}>
          <p>
            They are signed out at once and their keys stop working. Their work stays and still
            shows their name.
          </p>
          <Button
            variant="danger"
            onClick={() => {
              actions.onRemove(removing.id);
              setRemoving(undefined);
            }}
          >
            Remove {removing.name}
          </Button>
        </Dialog>
      )}
    </>
  );
}

function personColumns(
  data: PeopleData,
  onChangeRole: PeopleActions["onChangeRole"],
  onRemove: (person: Person) => void,
): Column<Person>[] {
  const isOwner = data.me.role === "owner";
  const columns: Column<Person>[] = [
    {
      heading: "Person",
      cell: (person) => (
        <span className={styles.wrap}>
          {person.name}
          {person.id === data.me.id && " (you)"}
          {person.email && <span className={styles.below}>{person.email}</span>}
        </span>
      ),
    },
    {
      heading: "Role",
      cell: (person) =>
        isOwner && !isLastOwner(data.people, person) ? (
          <select
            className={styles.role}
            aria-label={`Role of ${person.name}`}
            value={person.role}
            onChange={(event) =>
              onChangeRole(person.id, event.target.value === "owner" ? "owner" : "member")
            }
          >
            <option value="owner">{ROLE_WORDS.owner}</option>
            <option value="member">{ROLE_WORDS.member}</option>
          </select>
        ) : (
          ROLE_WORDS[person.role]
        ),
    },
    {
      heading: "Last seen",
      cell: (person) => (person.last_seen_at ? formatMoment(person.last_seen_at) : "Never"),
    },
  ];
  if (!isOwner) return columns;
  return [
    ...columns,
    {
      heading: "Remove",
      cell: (person) =>
        !isLastOwner(data.people, person) && (
          <Button
            size="small"
            aria-label={`Remove ${person.name}`}
            onClick={() => onRemove(person)}
          >
            Remove
          </Button>
        ),
    },
  ];
}

type InvitationsProps = { invitations: Invitation[]; onCancel: (id: string) => void };

function Invitations({ invitations, onCancel }: InvitationsProps) {
  return (
    <Section title="Invitations not used yet" count={invitations.length}>
      <ul className={styles.stack}>
        {invitations.map((invitation) => (
          <li key={invitation.id} className={styles.invitation}>
            <span className={styles.wrap}>
              {invitation.name} · {ROLE_WORDS[invitation.role]}
              <span className={styles.below}>
                Works until {formatMoment(invitation.expires_at)}
              </span>
            </span>
            <Button
              size="small"
              aria-label={`Cancel the invitation of ${invitation.name}`}
              onClick={() => onCancel(invitation.id)}
            >
              Cancel
            </Button>
          </li>
        ))}
      </ul>
    </Section>
  );
}

type InviteProps = {
  newInvitation: NewInvitation | undefined;
  onInvite: (request: InvitationRequest) => void;
};

function Invite({ newInvitation, onInvite }: InviteProps) {
  const [name, setName] = useState("");
  const [role, setRole] = useState<Role>("member");

  function invite(event: FormEvent) {
    event.preventDefault();
    onInvite({ name: name.trim(), role });
    setName("");
  }

  return (
    <Section title="Invite">
      <Form onSubmit={invite}>
        <TextField
          label="Name"
          required
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
        <ChoiceGroup legend="Role">
          {(["member", "owner"] as const).map((choice) => (
            <Choice
              key={choice}
              type="radio"
              name="role"
              checked={role === choice}
              onChange={() => setRole(choice)}
              label={
                <>
                  {ROLE_WORDS[choice]}
                  <span className={styles.below}>{ROLE_MEANS[choice]}</span>
                </>
              }
            />
          ))}
        </ChoiceGroup>
        <Button type="submit" variant="primary">
          <Icon name="plus" />
          Make an invitation link
        </Button>
      </Form>
      {newInvitation ? (
        <CopyBox label={`Invitation link for ${newInvitation.name}`} text={newInvitation.link} />
      ) : (
        <Note>You send the link yourself. It works once, for 7 days.</Note>
      )}
    </Section>
  );
}
