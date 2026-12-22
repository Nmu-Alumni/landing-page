
import { apiRequest } from "./client";
import type { Pagination } from "./mentorship";

/* ---------- Job types ---------- */

// Job types accepted by the backend.
export type ApiJobType =
  | "full_time"
  | "part_time"
  | "contract"
  | "internship"
  | "remote";

/* ---------- Job interfaces ---------- */

// Information required when creating a job.
export interface JobInput {
  title: string;
  company: string;
  location?: string;
  type?: ApiJobType;
  description?: string;
  applyUrl?: string;
  contactEmail?: string;
  salaryRange?: string;
  deadline?: string | null;
}

// Information about the member who posted a job.
export interface JobOwner {
  _id: string;
  fullName: string;
}

// Complete job information returned by the backend.
export interface Job {
  _id: string;
  title: string;
  company: string;
  location?: string;
  type: ApiJobType;
  description?: string;
  applyUrl?: string;
  contactEmail?: string;
  salaryRange?: string;
  deadline?: string | null;

  postedBy?: string | JobOwner | null;

  isActive: boolean;
  isApproved: boolean;
  isFeatured: boolean;

  approvedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

// Filters for searching and retrieving public jobs.
export interface JobFilters {
  search?: string;
  location?: string;
  type?: ApiJobType;
  page?: number;
  limit?: number;
}

// Fields that can be changed when editing a job.
export type JobUpdateInput = Partial<JobInput> & {
  isActive?: boolean;
};

/* ---------- Query keys ---------- */

export const jobKeys = {
  all: ["jobs"] as const,

  lists: () => [...jobKeys.all, "list"] as const,

  list: (filters: JobFilters) =>
    [...jobKeys.lists(), filters] as const,

  details: () => [...jobKeys.all, "detail"] as const,

  detail: (id: string) =>
    [...jobKeys.details(), id] as const,

  mine: () => [...jobKeys.all, "mine"] as const,
};

/* ---------- API functions ---------- */

// Fetch publicly available jobs.
export const listJobs = async (filters: JobFilters = {}) => {
  const response = await apiRequest<Job[]>("/jobs", {
    auth: false,
    query: { ...filters },
  });

  if (!response.pagination) {
    throw new Error("Jobs response did not include pagination data.");
  }

  return {
    jobs: response.data,
    pagination: response.pagination as Pagination,
  };
};

// Fetch one job using its ID.
export const getJob = async (id: string) => {
  const response = await apiRequest<Job>(
    `/jobs/${encodeURIComponent(id)}`,
    { auth: false }
  );

  return response.data;
};

// Fetch all jobs submitted by the logged-in member.
// Includes pending jobs that are not yet publicly visible.
export const myJobs = async () => {
  const response = await apiRequest<Job[]>("/jobs/mine");

  return response.data;
};

// Submit a new job for admin approval.
export const createJob = async (job: JobInput) => {
  const response = await apiRequest<Job>("/jobs", {
    method: "POST",
    body: job,
  });

  return {
    job: response.data,
    message: response.message,
  };
};

// Update an existing job.
// Send only the fields that have changed.
export const updateJob = async (
  id: string,
  changes: JobUpdateInput
) => {
  const response = await apiRequest<Job>(
    `/jobs/${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      body: changes,
    }
  );

  return response.data;
};

// Delete a job listing.
export const deleteJob = async (id: string) => {
  const response = await apiRequest<{ id: string }>(
    `/jobs/${encodeURIComponent(id)}`,
    {
      method: "DELETE",
    }
  );

  return response.data;
};
