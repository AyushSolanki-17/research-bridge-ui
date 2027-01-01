/** Every read and change of claims and proofs. */

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { useLoadedQuery } from "@/core/api/loaded";
import { apiPath, request } from "@/core/api/request";
import { projectKey } from "@/features/projects";
import {
  addProof,
  checkProof,
  createClaim,
  deleteProof,
  fetchClaim,
  fetchClaims,
  updateClaim,
} from "./api";
import type { CreateClaimBody, CreateProofBody, UpdateClaimBody } from "./claim";

function useReloadClaims(projectId: string, claimId?: string) {
  const queries = useQueryClient();
  return () => {
    void queries.invalidateQueries({ queryKey: projectKey(projectId) });
    if (claimId) void queries.invalidateQueries({ queryKey: ["claim", claimId] });
    void queries.invalidateQueries({ queryKey: ["links"] });
    void queries.invalidateQueries({ queryKey: ["trace"] });
  };
}

export function useClaims(projectId: string) {
  return useLoadedQuery({
    queryKey: [...projectKey(projectId), "claims"],
    queryFn: ({ signal }) => fetchClaims(projectId, signal),
  });
}

export function useClaim(claimId: string) {
  return useLoadedQuery({
    queryKey: ["claim", claimId],
    queryFn: ({ signal }) => fetchClaim(claimId, signal),
  });
}

export function useCreateClaim(projectId: string) {
  return useMutation({
    mutationFn: (body: CreateClaimBody) => createClaim(projectId, body),
    onSettled: useReloadClaims(projectId),
  });
}

export function useUpdateClaim(projectId: string, claimId: string) {
  return useMutation({
    mutationFn: (body: UpdateClaimBody) => updateClaim(claimId, body),
    onSettled: useReloadClaims(projectId, claimId),
  });
}

export function useAddProof(projectId: string, claimId: string) {
  return useMutation({
    mutationFn: (body: CreateProofBody) => addProof(claimId, body),
    onSettled: useReloadClaims(projectId, claimId),
  });
}

export function useCheckProof(projectId: string, claimId: string) {
  return useMutation({
    mutationFn: (proofId: string) => checkProof(proofId),
    onSettled: useReloadClaims(projectId, claimId),
    meta: { errorTitle: "We could not check the proof" },
  });
}

const manuscriptSectionsSchema = z.array(
  z.object({
    id: z.string(),
    sections: z.array(z.object({ id: z.string(), name: z.string(), claims: z.array(z.string()) })),
  }),
);

/** Lists which manuscript sections hold each claim, without importing the manuscripts feature. */
export function useClaimSections(projectId: string) {
  return useLoadedQuery({
    queryKey: [...projectKey(projectId), "claim-sections"],
    queryFn: ({ signal }) =>
      request(apiPath`/projects/${projectId}/manuscripts`, {
        schema: manuscriptSectionsSchema,
        signal,
      }),
  });
}

export function useDeleteProof(projectId: string, claimId: string) {
  return useMutation({
    mutationFn: (proofId: string) => deleteProof(proofId),
    onSettled: useReloadClaims(projectId, claimId),
  });
}
