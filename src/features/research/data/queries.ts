/** Every read and change of research questions, hypotheses and decisions. */

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useLoadedQuery } from "@/core/api/loaded";
import { projectKey } from "@/features/projects";
import {
  createDecision,
  createHypothesis,
  createQuestion,
  fetchDecision,
  fetchDecisions,
  fetchHypotheses,
  fetchQuestion,
  fetchQuestionExperiments,
  fetchQuestions,
  replaceDecision,
  updateHypothesis,
  updateQuestion,
} from "./api";
import type {
  CreateDecisionBody,
  CreateHypothesisBody,
  CreateQuestionBody,
  UpdateHypothesisBody,
  UpdateQuestionBody,
} from "./research";

function useReloadResearch(projectId: string) {
  const queries = useQueryClient();
  return () => {
    void queries.invalidateQueries({ queryKey: projectKey(projectId) });
    void queries.invalidateQueries({ queryKey: ["links"] });
    void queries.invalidateQueries({ queryKey: ["trace"] });
  };
}

export function useQuestions(projectId: string) {
  return useLoadedQuery({
    queryKey: [...projectKey(projectId), "questions"],
    queryFn: ({ signal }) => fetchQuestions(projectId, signal),
  });
}

export function useQuestion(questionId: string) {
  return useLoadedQuery({
    queryKey: ["question", questionId],
    queryFn: ({ signal }) => fetchQuestion(questionId, signal),
  });
}

export function useQuestionExperiments(projectId: string) {
  return useLoadedQuery({
    queryKey: [...projectKey(projectId), "question-experiments"],
    queryFn: ({ signal }) => fetchQuestionExperiments(projectId, signal),
  });
}

export function useHypotheses(projectId: string) {
  return useLoadedQuery({
    queryKey: [...projectKey(projectId), "hypotheses"],
    queryFn: ({ signal }) => fetchHypotheses(projectId, signal),
  });
}

export function useDecisions(projectId: string) {
  return useLoadedQuery({
    queryKey: [...projectKey(projectId), "decisions"],
    queryFn: ({ signal }) => fetchDecisions(projectId, signal),
  });
}

export function useDecision(decisionId: string) {
  return useLoadedQuery({
    queryKey: ["decision", decisionId],
    queryFn: ({ signal }) => fetchDecision(decisionId, signal),
  });
}

export function useCreateQuestion(projectId: string) {
  return useMutation({
    mutationFn: (body: CreateQuestionBody) => createQuestion(projectId, body),
    onSettled: useReloadResearch(projectId),
  });
}

export function useUpdateQuestion(projectId: string, questionId: string) {
  const queries = useQueryClient();
  return useMutation({
    mutationFn: (body: UpdateQuestionBody) => updateQuestion(questionId, body),
    onSettled: () => {
      void queries.invalidateQueries({ queryKey: ["question", questionId] });
      void queries.invalidateQueries({ queryKey: projectKey(projectId) });
      void queries.invalidateQueries({ queryKey: ["links"] });
      void queries.invalidateQueries({ queryKey: ["trace"] });
    },
  });
}

export function useCreateHypothesis(projectId: string) {
  return useMutation({
    mutationFn: (body: CreateHypothesisBody) => createHypothesis(projectId, body),
    onSettled: useReloadResearch(projectId),
  });
}

export function useUpdateHypothesis(projectId: string) {
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: UpdateHypothesisBody }) =>
      updateHypothesis(id, body),
    onSettled: useReloadResearch(projectId),
  });
}

export function useCreateDecision(projectId: string) {
  return useMutation({
    mutationFn: (body: CreateDecisionBody) => createDecision(projectId, body),
    onSettled: useReloadResearch(projectId),
  });
}

export function useReplaceDecision(projectId: string, decisionId: string) {
  const queries = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateDecisionBody) => replaceDecision(decisionId, body),
    onSettled: () => {
      void queries.invalidateQueries({ queryKey: ["decision", decisionId] });
      void queries.invalidateQueries({ queryKey: ["links"] });
      void queries.invalidateQueries({ queryKey: ["trace"] });
      // Waited for: the new decision opens next, and must be in the project's list by then.
      return queries.invalidateQueries({ queryKey: projectKey(projectId) });
    },
  });
}
