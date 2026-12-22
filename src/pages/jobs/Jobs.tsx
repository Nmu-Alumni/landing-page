import layout from "../../styles/CommunityPages.module.css";
import {
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from "react";
import { useNavigate } from "react-router-dom";
import {
  Plus,
  Search,
  X,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import styles from "./Jobs.module.css";
import JobCard from "../../components/pages/jobs-comps/job-card/JobCard";

import {
  listJobs,
  createJob,
  jobKeys,
} from "../../components/pages/jobs-comps/job-list/jobsStore";

import type {
  ApiJobType,
  JobFilters,
  JobInput,
} from "../../api/job";

import { useAuth } from "../../context/auth/useAuth";

type TypeFilter = "all" | ApiJobType;

const TYPES: { value: TypeFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "full_time", label: "Full-time" },
  { value: "part_time", label: "Part-time" },
  { value: "contract", label: "Contract" },
  { value: "internship", label: "Internship" },
  { value: "remote", label: "Remote" },
];

const emptyForm = {
  title: "",
  company: "",
  location: "",
  type: "full_time" as ApiJobType,
  description: "",
  applyUrl: "",
  contactEmail: "",
  salaryRange: "",
  deadline: "",
};

type JobFormState = typeof emptyForm;

const JOBS_PER_PAGE = 12;

const Jobs = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [type, setType] = useState<TypeFilter>("all");
  const [page, setPage] = useState(1);

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<JobFormState>(emptyForm);
  const [successMessage, setSuccessMessage] = useState("");

  // Debounce search to avoid sending a request for every keystroke.
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 350);

    return () => clearTimeout(timer);
  }, [search]);

  // Build the filters sent to the backend.
  const filters = useMemo<JobFilters>(
    () => ({
      ...(debouncedSearch ? { search: debouncedSearch } : {}),
      ...(type !== "all" ? { type } : {}),
      page,
      limit: JOBS_PER_PAGE,
    }),
    [debouncedSearch, type, page]
  );

  // Fetch publicly available jobs.
  const {
    data,
    isPending,
    isError,
    error,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: jobKeys.list(filters),
    queryFn: () => listJobs(filters),
    placeholderData: keepPreviousData,
  });

  // Submit a new job to the backend.
  const createJobMutation = useMutation({
    mutationFn: (job: JobInput) => createJob(job),

    onSuccess: (result) => {
      setSuccessMessage(
        result.job.isApproved
          ? result.message
          : "Your job has been submitted and is waiting for approval."
      );

      setForm(emptyForm);
      setShowForm(false);

      // Refresh public listings and the member's own jobs.
      void queryClient.invalidateQueries({
        queryKey: jobKeys.lists(),
      });

      void queryClient.invalidateQueries({
        queryKey: jobKeys.mine(),
      });
    },
  });

  const jobs = data?.jobs ?? [];
  const pagination = data?.pagination;
  const totalPages = Math.max(pagination?.pages ?? 1, 1);

  const handlePostJobClick = () => {
    if (!isAuthenticated) {
      navigate("/login", { state: { from: "/jobs" } });
      return;
    }

    setSuccessMessage("");
    createJobMutation.reset();
    setShowForm(true);
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const payload: JobInput = {
      title: form.title.trim(),
      company: form.company.trim(),
      type: form.type,
    };

    // Include optional fields only when supplied.
    if (form.location.trim()) {
      payload.location = form.location.trim();
    }

    if (form.description.trim()) {
      payload.description = form.description.trim();
    }

    if (form.applyUrl.trim()) {
      payload.applyUrl = form.applyUrl.trim();
    }

    if (form.contactEmail.trim()) {
      payload.contactEmail = form.contactEmail.trim();
    }

    if (form.salaryRange.trim()) {
      payload.salaryRange = form.salaryRange.trim();
    }

    if (form.deadline) {
      payload.deadline = new Date(
        `${form.deadline}T23:59:59+01:00`
      ).toISOString();
    }

    // Do not automatically retry a failed creation request.
    createJobMutation.mutate(payload);
  };

  return (
    <div className={layout.page}>
      <section className={layout.hero} aria-labelledby="jobs-title">
        <div className={`${layout.heroInner} ${layout.listingHeroInner}`}>
          <h1 id="jobs-title">
            Job <em>Board</em>
          </h1>

          <p>
            Exclusive career opportunities shared by alumni and employers
            across the maritime industry.
          </p>

          <div className={layout.heroActions}>
            <a href="#browse-jobs">Browse jobs</a>
          </div>
        </div>
      </section>

      <div className={layout.listingControls} id="browse-jobs" tabIndex={-1}>
        <div className={styles.controlsInner}>
          <div className={styles.searchWrap}>
            <Search className={styles.searchIcon} size={18} />

            <input
              type="search"
              placeholder="Search jobs by title, company, location…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className={styles.searchInput}
              aria-label="Search job listings"
            />
          </div>

          <div
            className={styles.tabs}
            role="group"
            aria-label="Filter by job type"
          >
            {TYPES.map((item) => (
              <button
                key={item.value}
                type="button"
                aria-pressed={type === item.value}
                className={styles.tab}
                onClick={() => {
                  setType(item.value);
                  setPage(1);
                }}
              >
                {item.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            className={styles.postBtn}
            onClick={handlePostJobClick}
          >
            <Plus size={16} /> Post a Job
          </button>
        </div>
      </div>

      <section className={styles.section}>
        <div className={layout.listingContainer}>
          {successMessage && (
            <p role="status" className={styles.successMessage}>
              {successMessage}
            </p>
          )}

          {isPending ? (
            <div className={styles.empty} role="status">
              Loading jobs...
            </div>
          ) : isError ? (
            <div className={styles.empty} role="alert">
              <p>
                {error instanceof Error
                  ? error.message
                  : "Unable to load jobs. Please try again."}
              </p>

              <button
                type="button"
                className={styles.retryBtn}
                onClick={() => void refetch()}
              >
                Try again
              </button>
            </div>
          ) : jobs.length === 0 ? (
            <div className={styles.empty}>
              <p>No jobs match your search.</p>
            </div>
          ) : (
            <>
              {isFetching && (
                <p className={styles.fetchingMessage} role="status">
                  Updating job listings...
                </p>
              )}

              <div className={styles.grid}>
                {jobs.map((job) => (
                  <JobCard key={job._id} job={job} />
                ))}
              </div>

              {totalPages > 1 && (
                <div className={styles.pagination}>
                  <button
                    type="button"
                    className={styles.pageBtn}
                    disabled={page <= 1}
                    onClick={() => setPage((current) => current - 1)}
                    aria-label="Previous page"
                  >
                    <ChevronLeft size={18} />
                    Previous
                  </button>

                  <span>
                    Page {pagination?.page ?? page} of {totalPages}
                  </span>

                  <button
                    type="button"
                    className={styles.pageBtn}
                    disabled={page >= totalPages}
                    onClick={() => setPage((current) => current + 1)}
                    aria-label="Next page"
                  >
                    Next
                    <ChevronRight size={18} />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {showForm && (
        <div
          className={styles.modalOverlay}
          onClick={() => {
            if (!createJobMutation.isPending) setShowForm(false);
          }}
        >
          <div
            className={styles.modal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="post-job-title"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className={styles.modalClose}
              onClick={() => setShowForm(false)}
              aria-label="Close"
              disabled={createJobMutation.isPending}
            >
              <X size={20} />
            </button>

            <h2 id="post-job-title">Post a Job</h2>

            <form className={styles.form} onSubmit={handleSubmit}>
              <div className={styles.field}>
                <label htmlFor="title">Job Title</label>
                <input
                  id="title"
                  required
                  minLength={3}
                  maxLength={150}
                  value={form.title}
                  onChange={(e) =>
                    setForm({ ...form, title: e.target.value })
                  }
                />
              </div>

              <div className={styles.row}>
                <div className={styles.field}>
                  <label htmlFor="company">Company</label>
                  <input
                    id="company"
                    required
                    minLength={2}
                    maxLength={150}
                    value={form.company}
                    onChange={(e) =>
                      setForm({ ...form, company: e.target.value })
                    }
                  />
                </div>

                <div className={styles.field}>
                  <label htmlFor="location">Location (optional)</label>
                  <input
                    id="location"
                    value={form.location}
                    onChange={(e) =>
                      setForm({ ...form, location: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className={styles.field}>
                <label htmlFor="type">Job Type</label>
                <select
                  id="type"
                  value={form.type}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      type: e.target.value as ApiJobType,
                    })
                  }
                >
                  {TYPES.filter((item) => item.value !== "all").map(
                    (item) => (
                      <option key={item.value} value={item.value}>
                        {item.label}
                      </option>
                    )
                  )}
                </select>
              </div>

              <div className={styles.field}>
                <label htmlFor="description">Description (optional)</label>
                <textarea
                  id="description"
                  rows={4}
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                />
              </div>

              <div className={styles.field}>
                <label htmlFor="applyUrl">Application URL (optional)</label>
                <input
                  id="applyUrl"
                  type="url"
                  placeholder="https://example.com/apply"
                  value={form.applyUrl}
                  onChange={(e) =>
                    setForm({ ...form, applyUrl: e.target.value })
                  }
                />
              </div>

              <div className={styles.field}>
                <label htmlFor="contactEmail">
                  Application Email (optional)
                </label>
                <input
                  id="contactEmail"
                  type="email"
                  value={form.contactEmail}
                  onChange={(e) =>
                    setForm({ ...form, contactEmail: e.target.value })
                  }
                />
              </div>

              <div className={styles.row}>
                <div className={styles.field}>
                  <label htmlFor="salaryRange">Salary Range (optional)</label>
                  <input
                    id="salaryRange"
                    placeholder="e.g. N400k"
                    value={form.salaryRange}
                    onChange={(e) =>
                      setForm({ ...form, salaryRange: e.target.value })
                    }
                  />
                </div>

                <div className={styles.field}>
                  <label htmlFor="deadline">
                    Application Deadline (optional)
                  </label>
                  <input
                    id="deadline"
                    type="date"
                    value={form.deadline}
                    onChange={(e) =>
                      setForm({ ...form, deadline: e.target.value })
                    }
                  />
                </div>
              </div>

              {createJobMutation.isError && (
                <p className={styles.formError} role="alert">
                  {createJobMutation.error instanceof Error
                    ? createJobMutation.error.message
                    : "Unable to submit your job. Please try again."}
                </p>
              )}

              <div className={styles.formActions}>
                <button
                  type="button"
                  className={styles.cancelBtn}
                  onClick={() => setShowForm(false)}
                  disabled={createJobMutation.isPending}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className={styles.submitBtn}
                  disabled={createJobMutation.isPending}
                >
                  {createJobMutation.isPending
                    ? "Submitting..."
                    : "Post Job"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Jobs;
