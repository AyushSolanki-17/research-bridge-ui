import { Button } from "@/components/ui/Button";
import { CopyBox } from "@/components/ui/CopyBox";
import { Icon } from "@/components/ui/Icon";
import { Note } from "@/components/ui/Messages";
import { Section } from "@/components/ui/Page";
import { Row, Rows } from "@/components/ui/Rows";
import type { Repository, ScriptKey } from "./settings";

type RepositoriesProps = {
  repositories: Repository[];
  onConnect: () => void;
  onDisconnect: (id: string) => void;
};

export function Repositories({ repositories, onConnect, onDisconnect }: RepositoriesProps) {
  return (
    <Section title="Repositories">
      {repositories.length === 0 && <Note>No repository is connected.</Note>}
      <Rows>
        {repositories.map((repository) => (
          <Row
            key={repository.id}
            title={<code>{repository.name}</code>}
            detail={repository.detail}
            end={
              <Button
                size="small"
                aria-label={`Disconnect ${repository.name}`}
                onClick={() => onDisconnect(repository.id)}
              >
                Disconnect
              </Button>
            }
          />
        ))}
      </Rows>
      <div>
        <Button size="small" onClick={onConnect}>
          <Icon name="plus" />
          Connect a repository
        </Button>
      </div>
    </Section>
  );
}

type ScriptKeysProps = {
  keys: ScriptKey[];
  newKey: string | undefined;
  onMakeKey: () => void;
  onRevokeKey: (id: string) => void;
};

export function ScriptKeys({ keys, newKey, onMakeKey, onRevokeKey }: ScriptKeysProps) {
  return (
    <Section title="Keys for scripts">
      <Note>A key can only add runs to this project. It cannot read anything.</Note>
      {newKey && <CopyBox label="Your new key. Copy it now, it is not shown again" text={newKey} />}
      <Rows>
        {keys.map((key) => (
          <Row
            key={key.id}
            title={key.name}
            detail={key.detail}
            end={
              <Button
                size="small"
                aria-label={`Revoke ${key.name}`}
                onClick={() => onRevokeKey(key.id)}
              >
                Revoke
              </Button>
            }
          />
        ))}
      </Rows>
      <div>
        <Button size="small" onClick={onMakeKey}>
          <Icon name="plus" />
          Make a key
        </Button>
      </div>
    </Section>
  );
}
