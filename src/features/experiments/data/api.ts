import { z } from "zod";
import { apiPath, request } from "@/core/api/request";
import {
  type ConcludeExperimentBody,
  type CreateExperimentBody,
  type ExperimentRecord,
  experimentSchema,
} from "./experiment";

export function fetchExperiments(
  projectId: string,
  signal?: AbortSignal,
): Promise<ExperimentRecord[]> {
  return request(apiPath`/projects/${projectId}/experiments`, {
    schema: z.array(experimentSchema),
    signal,
  });
}

export function fetchExperiment(
  experimentId: string,
  signal?: AbortSignal,
): Promise<ExperimentRecord> {
  return request(apiPath`/experiments/${experimentId}`, {
    schema: experimentSchema,
    signal,
  });
}

export function createExperiment(
  projectId: string,
  body: CreateExperimentBody,
): Promise<ExperimentRecord> {
  return request(apiPath`/projects/${projectId}/experiments`, {
    schema: experimentSchema,
    method: "POST",
    body,
  });
}

export function startExperiment(experimentId: string, version: number): Promise<ExperimentRecord> {
  return request(apiPath`/experiments/${experimentId}/start`, {
    schema: experimentSchema,
    method: "POST",
    body: { version },
  });
}

export function concludeExperiment(
  experimentId: string,
  body: ConcludeExperimentBody,
): Promise<ExperimentRecord> {
  return request(apiPath`/experiments/${experimentId}/conclude`, {
    schema: experimentSchema,
    method: "POST",
    body,
  });
}
