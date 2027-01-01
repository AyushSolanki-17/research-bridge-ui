import { z } from "zod";
import { apiPath, request } from "@/core/api/request";
import {
  type ClaimRecord,
  type CreateClaimBody,
  type CreateProofBody,
  claimSchema,
  type ProofRecord,
  proofSchema,
  type UpdateClaimBody,
} from "./claim";

export function fetchClaims(projectId: string, signal?: AbortSignal): Promise<ClaimRecord[]> {
  return request(apiPath`/projects/${projectId}/claims`, {
    schema: z.array(claimSchema),
    signal,
  });
}

export function fetchClaim(claimId: string, signal?: AbortSignal): Promise<ClaimRecord> {
  return request(apiPath`/claims/${claimId}`, {
    schema: claimSchema,
    signal,
  });
}

export function createClaim(projectId: string, body: CreateClaimBody): Promise<ClaimRecord> {
  return request(apiPath`/projects/${projectId}/claims`, {
    schema: claimSchema,
    method: "POST",
    body,
  });
}

export function updateClaim(claimId: string, body: UpdateClaimBody): Promise<ClaimRecord> {
  return request(apiPath`/claims/${claimId}`, {
    schema: claimSchema,
    method: "PATCH",
    body,
  });
}

export function addProof(claimId: string, body: CreateProofBody): Promise<ProofRecord> {
  return request(apiPath`/claims/${claimId}/proofs`, {
    schema: proofSchema,
    method: "POST",
    body,
  });
}

export function checkProof(proofId: string): Promise<ProofRecord> {
  return request(apiPath`/proofs/${proofId}/check`, {
    schema: proofSchema,
    method: "POST",
  });
}

export function deleteProof(proofId: string): Promise<void> {
  return request(apiPath`/proofs/${proofId}`, {
    schema: z.null(),
    method: "DELETE",
  }).then(() => undefined);
}
