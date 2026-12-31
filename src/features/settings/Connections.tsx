import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Note } from "@/components/ui/Messages";
import { Section } from "@/components/ui/Page";
import { Row, Rows } from "@/components/ui/Rows";
import type { Repository } from "./settings";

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
