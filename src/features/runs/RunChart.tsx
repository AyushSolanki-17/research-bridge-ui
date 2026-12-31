import Link from "next/link";
import { Row, Rows } from "@/components/data/Rows";
import { Note } from "@/components/feedback/Messages";
import { Section } from "@/components/layout/Page";
import { scaleOf } from "./chart";
import { isNotRepeatable, type Run, withUnit } from "./runs";
import styles from "./runs.module.css";

/** More points than this have no names beside them. The list below has them all. */
const MOST_NAMED_POINTS = 12;

type Point = { run: Run; across: number; up: number };

type Axis = { name: string; unit: string };

type Baseline = { run_id: string; label: string } | null | undefined;

type RunChartProps = {
  runs: Run[];
  names: string[];
  hrefOf: (run: Run) => string;
  baseline?: Baseline;
};

function numberOf(run: Run, name: string): number | undefined {
  return run.results.find((result) => result.name === name)?.value;
}

function axisOf(runs: Run[], name: string): Axis {
  const unit = runs.flatMap((run) => run.results).find((result) => result.name === name)?.unit;
  return { name, unit: unit ?? "" };
}

function axisTitle({ name, unit }: Axis): string {
  return unit ? `${name}, ${unit}` : name;
}

function pointsOf(runs: Run[], across: string, up: string): Point[] {
  return runs.flatMap((run) => {
    const x = numberOf(run, across);
    const y = numberOf(run, up);
    return x === undefined || y === undefined ? [] : [{ run, across: x, up: y }];
  });
}

/** The first result against the second, one point for each run, and the same values as a list. */
export function RunChart({ runs, names, hrefOf, baseline }: RunChartProps) {
  const [upName, acrossName] = names;
  if (!upName || !acrossName) {
    return (
      <Section title="Chart" isTitleHidden>
        <Note>A chart needs two results, such as a score and memory.</Note>
      </Section>
    );
  }
  const points = pointsOf(runs, acrossName, upName);
  const up = axisOf(runs, upName);
  const across = axisOf(runs, acrossName);
  return (
    <Section title="Chart" isTitleHidden>
      {points.length === 0 ? (
        <Note>
          No chosen run has both {upName} and {acrossName}.
        </Note>
      ) : (
        <>
          <Plot points={points} up={up} across={across} baselineId={baseline?.run_id} />
          <p className={styles.legend}>
            <span>
              <i className={styles.dot} aria-hidden="true" />
              Recorded in full
            </span>
            <span>
              <i className={styles.ring} aria-hidden="true" />
              Code not committed or no seed
            </span>
            {baseline && (
              <span>
                <i className={styles.square} aria-hidden="true" />
                {baseline.label}
              </span>
            )}
          </p>
          <Rows>
            {points.map((point) => (
              <Row
                key={point.run.id}
                title={<Link href={hrefOf(point.run)}>Run {point.run.number}</Link>}
                detail={`${upName} ${withUnit(point.up, up.unit)}, ${acrossName} ${withUnit(
                  point.across,
                  across.unit,
                )}${isNotRepeatable(point.run) ? ". Code not committed or no seed" : ""}${
                  point.run.id === baseline?.run_id ? `. ${baseline.label}` : ""
                }`}
              />
            ))}
          </Rows>
        </>
      )}
    </Section>
  );
}

type PlotProps = { points: Point[]; up: Axis; across: Axis; baselineId: string | undefined };

function Plot({ points, up, across, baselineId }: PlotProps) {
  const horizontal = scaleOf(points.map((point) => point.across));
  const vertical = scaleOf(points.map((point) => point.up));
  const isNamed = points.length <= MOST_NAMED_POINTS;
  return (
    <div className={styles.chart}>
      <span className={styles.axis}>{axisTitle(up)}</span>
      <svg
        className={styles.plot}
        role="img"
        aria-label={`${axisTitle(up)} against ${axisTitle(across)}. The same values are listed below.`}
      >
        {vertical.ticks.map((tick) => (
          <g key={tick.value}>
            <line
              className={styles.grid}
              x1="0"
              x2="100%"
              y1={`${100 - tick.at}%`}
              y2={`${100 - tick.at}%`}
            />
            <text
              className={styles.tick}
              x="-8"
              y={`${100 - tick.at}%`}
              textAnchor="end"
              dy="0.35em"
            >
              {tick.value}
            </text>
          </g>
        ))}
        {horizontal.ticks.map((tick) => (
          <text
            key={tick.value}
            className={styles.tick}
            x={`${tick.at}%`}
            y="100%"
            dy="1.4em"
            textAnchor="middle"
          >
            {tick.value}
          </text>
        ))}
        {points.map((point) => {
          const x = horizontal.at(point.across);
          const isLeftOfName = x > 70;
          return (
            <g key={point.run.id}>
              {point.run.id === baselineId ? (
                // A square, so that the baseline does not rest on colour.
                <rect
                  className={styles.base}
                  x={`${x}%`}
                  y={`${100 - vertical.at(point.up)}%`}
                  width="12"
                  height="12"
                  transform="translate(-6 -6)"
                />
              ) : (
                <circle
                  className={isNotRepeatable(point.run) ? styles.unsure : styles.point}
                  cx={`${x}%`}
                  cy={`${100 - vertical.at(point.up)}%`}
                  r="6"
                />
              )}
              {isNamed && (
                <text
                  className={styles.name}
                  x={`${x}%`}
                  y={`${100 - vertical.at(point.up)}%`}
                  dx={isLeftOfName ? -10 : 10}
                  dy="-6"
                  textAnchor={isLeftOfName ? "end" : "start"}
                >
                  Run {point.run.number}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      <span className={styles.acrossTitle}>{axisTitle(across)}</span>
    </div>
  );
}
