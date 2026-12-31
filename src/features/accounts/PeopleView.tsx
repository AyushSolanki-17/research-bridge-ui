import { type FormEvent, useState } from "react";
import { Button, ButtonLink } from "@/components/actions/Button";
import { CopyBox } from "@/components/actions/CopyBox";
import { Menu } from "@/components/actions/Menu";
import { type Column, DataTable } from "@/components/data/DataTable";
import { Dialog } from "@/components/feedback/Dialog";
import { EmptyState } from "@/components/feedback/EmptyState";
import { ErrorPanel } from "@/components/feedback/ErrorPanel";
import { LoadedView } from "@/components/feedback/LoadedView";
import { Note } from "@/components/feedback/Messages";
import { Choice, ChoiceGroup, Form, TextAreaField, TextField } from "@/components/forms/Form";
import { Icon } from "@/components/icons/Icon";
import { PageHeader, Section, Split } from "@/components/layout/Page";
import type { Loaded } from "@/core/api/loaded";
import { formatDayOf, formatMoment } from "@/core/dates";
import {
  type Invitation,
  type InvitationRequest,
  isLastOwner,
  type NewInvitation,
  PERSONAL_MODE_TEXT,
  PERSONAL_MODE_TITLE,
  type PeopleData,
  type Person,
  ROLE_CAN,
  ROLE_MEANS,
  type Role,
  rolesOffered,
  roleWord,
} from "./accounts";
import styles from "./accounts.module.css";

export type PeopleActions = {
  onInvite: (request: InvitationRequest) => void;
  onCancelInvitation: (id: string) => void;
  onChangeRole: (id: string, role: Role) => void;
  onRemove: (id: string) => void;
  /** Left out until the owner can look at the app as another role. */
  onSeeAs?: ((role: Role) => void) | undefined;
};

type PeopleViewProps = PeopleActions & {
  data: Loaded<PeopleData>;
  /** An invitation that was just made. Its link is shown until the person leaves. */
  newInvitation?: NewInvitation | undefined;
  error?: Error | undefined;
  /** The other pages about the same project, when they exist. */
  links?: { label: string; href: string }[] | undefined;
};

/** Who uses this server, their roles, and the links that let others in. */
export function PeopleView({ data, links = [], ...rest }: PeopleViewProps) {
  return (
    <>
      <PageHeader
        title="People"
        actions={
          <>
            {links.map((link) => (
              <ButtonLink key={link.label} href={link.href} size="small">
                {link.label}
              </ButtonLink>
            ))}
            {rest.onSeeAs && data.status === "ready" && data.value.me.role === "owner" && (
              <Menu
                label="See as another role"
                items={rolesOffered(data.value.has_narrow_roles).map((role) => ({
                  label: roleWord(role, data.value.has_narrow_roles),
                  onChoose: () => rest.onSeeAs?.(role),
                }))}
              />
            )}
          </>
        }
      />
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
      {error && <ErrorPanel error={error} />}
      <DataTable
        label="People"
        items={linesOf(data)}
        keyOf={(line) => line.id}
        columns={personColumns(data, actions, setRemoving)}
      />
      {data.people.some((person) => isLastOwner(data.people, person)) && isOwner && (
        <p className={styles.foot}>
          The last owner cannot be removed or get another role. Make another person an owner first.
        </p>
      )}
    </>
  );
  return (
    <>
      {isOwner ? (
        <Split
          aside={<Invite data={data} newInvitation={newInvitation} onInvite={actions.onInvite} />}
        >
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

type Line =
  | { id: string; person: Person; invitation?: undefined }
  | { id: string; invitation: Invitation; person?: undefined };

/** People first, then the invitations that nobody has used yet. */
function linesOf(data: PeopleData): Line[] {
  return [
    ...data.people.map((person) => ({ id: person.id, person })),
    ...data.invitations.map((invitation) => ({ id: invitation.id, invitation })),
  ];
}

function personColumns(
  data: PeopleData,
  actions: Pick<PeopleActions, "onChangeRole" | "onCancelInvitation">,
  onRemove: (person: Person) => void,
): Column<Line>[] {
  const isOwner = data.me.role === "owner";
  const word = (role: Role) => roleWord(role, data.has_narrow_roles);
  const columns: Column<Line>[] = [
    {
      heading: "Person",
      cell: ({ person, invitation }) => (
        <span className={styles.personCell}>
          {person ? person.name : invitation.name}
          {person?.id === data.me.id && " (you)"}
          {person?.email && <span className={styles.below}>{person.email}</span>}
        </span>
      ),
    },
    {
      heading: "Role",
      cell: ({ person, invitation }) => {
        if (!person) return word(invitation.role);
        if (!isOwner || isLastOwner(data.people, person)) return word(person.role);
        return (
          <select
            className={styles.role}
            aria-label={`Role of ${person.name}`}
            value={person.role}
            onChange={(event) => actions.onChangeRole(person.id, event.target.value as Role)}
          >
            {rolesOffered(data.has_narrow_roles).map((role) => (
              <option key={role} value={role}>
                {word(role)}
              </option>
            ))}
          </select>
        );
      },
    },
    { heading: "Can", cell: (line) => ROLE_CAN[(line.person ?? line.invitation).role] },
    {
      heading: "Last seen",
      cell: ({ person, invitation }) => {
        if (person) return person.last_seen_at ? formatMoment(person.last_seen_at) : "Never";
        return (
          <span>
            Never
            <span className={styles.below}>
              Invited {formatDayOf(invitation.created_at)}, until{" "}
              {formatDayOf(invitation.expires_at)}
            </span>
          </span>
        );
      },
    },
  ];
  if (!isOwner) return columns;
  return [
    ...columns,
    {
      heading: "Remove",
      cell: ({ person, invitation }) => {
        if (!person) {
          return (
            <Button
              size="small"
              aria-label={`Cancel the invitation of ${invitation.name}`}
              onClick={() => actions.onCancelInvitation(invitation.id)}
            >
              Cancel
            </Button>
          );
        }
        return (
          !isLastOwner(data.people, person) && (
            <Button
              size="small"
              aria-label={`Remove ${person.name}`}
              onClick={() => onRemove(person)}
            >
              Remove
            </Button>
          )
        );
      },
    },
  ];
}

type InviteProps = {
  data: PeopleData;
  newInvitation: NewInvitation | undefined;
  onInvite: (request: InvitationRequest) => void;
};

function Invite({ data, newInvitation, onInvite }: InviteProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [role, setRole] = useState<Role>("member");
  const sendsEmail = data.sends_email ?? false;

  function invite(event: FormEvent) {
    event.preventDefault();
    const request = { name: name.trim(), role };
    onInvite(sendsEmail ? { ...request, email, message: message.trim() } : request);
    setName("");
    setEmail("");
    setMessage("");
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
        {sendsEmail && (
          <TextField
            label="Email"
            type="email"
            required
            placeholder="name@example.edu"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        )}
        <ChoiceGroup legend="Role">
          {rolesOffered(data.has_narrow_roles).map((choice) => (
            <Choice
              key={choice}
              type="radio"
              name="role"
              checked={role === choice}
              onChange={() => setRole(choice)}
              label={
                <>
                  {roleWord(choice, data.has_narrow_roles)}
                  <span className={styles.below}>{ROLE_MEANS[choice]}</span>
                </>
              }
            />
          ))}
        </ChoiceGroup>
        {sendsEmail && (
          <TextAreaField
            label="Message"
            rows={3}
            value={message}
            onChange={(event) => setMessage(event.target.value)}
          />
        )}
        <Button type="submit" variant="primary">
          <Icon name="plus" />
          {sendsEmail ? "Send invitation" : "Make an invitation link"}
        </Button>
      </Form>
      {newInvitation ? (
        <CopyBox label={`Invitation link for ${newInvitation.name}`} text={newInvitation.link} />
      ) : (
        <Note>
          {sendsEmail ? "The link" : "You send the link yourself. It"} works once, for 7 days.
        </Note>
      )}
    </Section>
  );
}
