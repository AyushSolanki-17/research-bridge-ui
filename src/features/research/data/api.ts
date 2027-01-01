import { z } from "zod";
import { apiPath, request } from "@/core/api/request";
import {
  type CreateDecisionBody,
  type CreateHypothesisBody,
  type CreateQuestionBody,
  type DecisionRecord,
  decisionSchema,
  type HypothesisRecord,
  hypothesisSchema,
  type QuestionExperiment,
  type QuestionRecord,
  questionExperimentSchema,
  questionSchema,
  type UpdateHypothesisBody,
  type UpdateQuestionBody,
} from "./research";

export function fetchQuestions(projectId: string, signal?: AbortSignal): Promise<QuestionRecord[]> {
  return request(apiPath`/projects/${projectId}/questions`, {
    schema: z.array(questionSchema),
    signal,
  });
}

export function fetchQuestion(questionId: string, signal?: AbortSignal): Promise<QuestionRecord> {
  return request(apiPath`/questions/${questionId}`, {
    schema: questionSchema,
    signal,
  });
}

export function createQuestion(
  projectId: string,
  body: CreateQuestionBody,
): Promise<QuestionRecord> {
  return request(apiPath`/projects/${projectId}/questions`, {
    schema: questionSchema,
    method: "POST",
    body,
  });
}

export function updateQuestion(
  questionId: string,
  body: UpdateQuestionBody,
): Promise<QuestionRecord> {
  return request(apiPath`/questions/${questionId}`, {
    schema: questionSchema,
    method: "PATCH",
    body,
  });
}

export function fetchHypotheses(
  projectId: string,
  signal?: AbortSignal,
): Promise<HypothesisRecord[]> {
  return request(apiPath`/projects/${projectId}/hypotheses`, {
    schema: z.array(hypothesisSchema),
    signal,
  });
}

export function createHypothesis(
  projectId: string,
  body: CreateHypothesisBody,
): Promise<HypothesisRecord> {
  return request(apiPath`/projects/${projectId}/hypotheses`, {
    schema: hypothesisSchema,
    method: "POST",
    body,
  });
}

export function updateHypothesis(
  hypothesisId: string,
  body: UpdateHypothesisBody,
): Promise<HypothesisRecord> {
  return request(apiPath`/hypotheses/${hypothesisId}`, {
    schema: hypothesisSchema,
    method: "PATCH",
    body,
  });
}

export function fetchDecisions(projectId: string, signal?: AbortSignal): Promise<DecisionRecord[]> {
  return request(apiPath`/projects/${projectId}/decisions`, {
    schema: z.array(decisionSchema),
    signal,
  });
}

export function fetchDecision(decisionId: string, signal?: AbortSignal): Promise<DecisionRecord> {
  return request(apiPath`/decisions/${decisionId}`, {
    schema: decisionSchema,
    signal,
  });
}

export function createDecision(
  projectId: string,
  body: CreateDecisionBody,
): Promise<DecisionRecord> {
  return request(apiPath`/projects/${projectId}/decisions`, {
    schema: decisionSchema,
    method: "POST",
    body,
  });
}

export function replaceDecision(
  decisionId: string,
  body: CreateDecisionBody,
): Promise<DecisionRecord> {
  return request(apiPath`/decisions/${decisionId}/replace`, {
    schema: decisionSchema,
    method: "POST",
    body,
  });
}

export function fetchQuestionExperiments(
  projectId: string,
  signal?: AbortSignal,
): Promise<QuestionExperiment[]> {
  return request(apiPath`/projects/${projectId}/experiments`, {
    schema: z.array(questionExperimentSchema),
    signal,
  });
}
