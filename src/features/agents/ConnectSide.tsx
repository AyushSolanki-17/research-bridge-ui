import { Button, ButtonLink } from "@/components/actions/Button";
import { CopyBox } from "@/components/actions/CopyBox";
import { Row, Rows } from "@/components/data/Rows";
import { Icon } from "@/components/icons/Icon";
import { ButtonRow } from "@/components/layout/Bars";
import { Section } from "@/components/layout/Page";
import type { AgentPlaces } from "./agents";
import styles from "./agents.module.css";

type ConnectSideProps = {
  places: AgentPlaces;
  newToken?: string | undefined;
  onMakeToken: () => void;
};

export function ConnectSide({ places, newToken, onMakeToken }: ConnectSideProps) {
  return (
    <>
      <Section title="Sign-in does not open?">
        <p>
          Make a token and add it by hand. It works for one agent, ends after 30 days and can be
          cancelled at any time.
        </p>
        <ButtonRow>
          <Button size="small" onClick={onMakeToken}>
            <Icon name="key" size={15} />
            Make a token
          </Button>
        </ButtonRow>
        {newToken && <CopyBox label="Your token. It is shown only now" text={newToken} />}
      </Section>
      <Section title="How work starts">
        <p>You start the agent, as you do today. It then takes tasks from the queue.</p>
        <p className={styles.small}>No program is started from the browser.</p>
      </Section>
      <Section title="If the test fails">
        <Rows>
          <Row title="“Not found”" detail="Close the terminal, open it again and repeat step 1" />
          <Row title="“Not allowed”" detail="Sign in again and choose the project" />
        </Rows>
        {places.help && (
          <ButtonLink href={places.help} size="small">
            Help
          </ButtonLink>
        )}
      </Section>
    </>
  );
}
