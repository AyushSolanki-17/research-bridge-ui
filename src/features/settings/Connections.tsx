import { Button } from "@/components/actions/Button";
import { Row, Rows } from "@/components/data/Rows";
import { Note } from "@/components/feedback/Messages";
import { Icon } from "@/components/icons/Icon";
import { Section } from "@/components/layout/Page";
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
