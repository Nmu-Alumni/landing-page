import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import layout from "../../styles/CommunityPages.module.css";
import styles from "./Volunteer.module.css";
import Loader from "../../components/ui/loader/Loader";
import VolunteerForm from "./VolunteerForm";
import { useAuth } from "../../context/auth/useAuth";
import { retryUnlessClientError } from "../../api/mentorship";
import { getMyVolunteerApplication, volunteerKeys, type VolunteerApplication, type VolunteerStatus } from "../../api/volunteer";
import { committeeLabel, VOLUNTEER_COMMITTEES } from "../../constants/volunteer";

const STATUS: Record<VolunteerStatus, { label: string; text: string }> = {
  pending: { label: "Received", text: "We have your application. Our team will review it. Check this page for updates." },
  under_review: { label: "Under review", text: "Our team is reviewing your application. Check this page for updates." },
  accepted: { label: "Accepted", text: "Your application has been accepted. Welcome to the team, and thank you for giving back." },
  declined: { label: "Not accepted", text: "We were unable to accept this application. You are welcome to apply again." },
};

export default function Volunteer() {
  return (
    <div className={layout.page}>
      <section className={layout.hero} aria-labelledby="volunteer-title">
        <div className={`${layout.heroInner} ${layout.listingHeroInner}`}>
          <h1 id="volunteer-title">Volunteer <em>With Us</em></h1>
          <p>
            Thank you for your interest in giving back to your alma mater. We are seeking passionate and
            committed alumni to volunteer their time and expertise to support our programs and fellow graduates.
          </p>
          <div className={layout.heroActions}>
            <a href="#apply">Apply to volunteer</a>
            <a href="#committees">See the committees</a>
          </div>
        </div>
      </section>

      <section id="committees" aria-labelledby="committees-title" className={styles.anchor}>
        <div className={layout.sectionIntro}>
          <h2 id="committees-title">Where you can help</h2>
          <p>
            Pick a first and a second choice when you apply. Set Coordinators are not on this list because each set
            chooses its own.
          </p>
        </div>
        <ul className={`${layout.listingContainer} ${styles.committees}`}>
          {VOLUNTEER_COMMITTEES.map((committee) => (
            <li key={committee.value} className={`${layout.listingCard} ${styles.committee}`}>
              <h3>{committee.label}</h3>
              <p>{committee.description}</p>
            </li>
          ))}
        </ul>
      </section>

      <section id="apply" aria-labelledby="apply-title" className={`${styles.anchor} ${styles.apply}`}>
        <div className={styles.applyInner}>
          <h2 id="apply-title">Volunteer application</h2>
          <p className={styles.lead}>
            This application form is open exclusively to verified alumni of Nigeria Maritime University (NMU).
          </p>
          <ApplyPanel />
        </div>
      </section>
    </div>
  );
}

/** Decides what this visitor should see: log in, their application, or the form. */
function ApplyPanel() {
  const { user, isDemo, isLoading } = useAuth();
  const queryClient = useQueryClient();
  const [reapplying, setReapplying] = useState(false);
  const userId = user?.id ?? "";
  const isStaff = user?.memberType === "Staff";
  const canApply = !!user && !isDemo && !isStaff;
  const mine = useQuery({
    queryKey: volunteerKeys.mine(userId),
    queryFn: getMyVolunteerApplication,
    enabled: canApply,
    retry: retryUnlessClientError,
  });

  if (isLoading) return <Loader label="Loading…" />;

  if (isStaff && !isDemo) {
    return (
      <div className={styles.panel}>
        <h3>For alumni accounts</h3>
        <p>Your account is registered as staff. Only verified NMU alumni can apply to volunteer.</p>
      </div>
    );
  }

  if (!canApply) {
    return (
      <div className={styles.panel}>
        <h3>{isDemo ? "Use your alumni account" : "Log in to apply"}</h3>
        <p>
          {isDemo
            ? "The demo account can't send applications. Log in with your own alumni account to apply."
            : "Applications are linked to your alumni account, so we can confirm you are an NMU graduate and you can follow your progress here."}
        </p>
        <div className={styles.actions}>
          <Link to="/login" state={{ from: "/volunteer" }} className={styles.primary}>Log in</Link>
          <Link to="/register" className={styles.secondary}>Create an account</Link>
        </div>
      </div>
    );
  }

  if (mine.isPending) return <Loader label="Checking your application…" />;
  // Only a failed first load: a failed background refresh must not close a half-filled form.
  if (mine.isLoadingError) {
    return (
      <div className={styles.panel} role="alert">
        <p>We couldn't check your application. Please check your connection and try again.</p>
        <div className={styles.actions}>
          <button type="button" className={styles.primary} onClick={() => void mine.refetch()}>Retry</button>
        </div>
      </div>
    );
  }

  if (mine.data && !reapplying) {
    return <ApplicationStatus application={mine.data} onReapply={() => setReapplying(true)} />;
  }
  return (
    <VolunteerForm
      key={user.id}
      user={user}
      onSubmitted={(application) => {
        queryClient.setQueryData(volunteerKeys.mine(userId), application);
        setReapplying(false);
      }}
      onRecheck={async () => {
        // An earlier attempt may have been saved even though its reply was lost.
        const { data } = await mine.refetch();
        if (data && data.status !== "declined") setReapplying(false);
      }}
    />
  );
}

function ApplicationStatus({ application, onReapply }: { application: VolunteerApplication; onReapply: () => void }) {
  const status = STATUS[application.status];
  const submitted = new Date(application.createdAt).toLocaleDateString("en-NG", { day: "numeric", month: "long", year: "numeric" });
  return (
    <div className={styles.panel} role="status">
      <span className={styles.badge} data-status={application.status}>{status.label}</span>
      <h3>Your application</h3>
      <p>{status.text}</p>
      <dl className={styles.summary}>
        <div><dt>Submitted</dt><dd>{submitted}</dd></div>
        {application.assignedTo && <div><dt>Your committee</dt><dd>{committeeLabel(application.assignedTo)}</dd></div>}
        <div><dt>Graduating set</dt><dd>{application.graduationYear}</dd></div>
        <div><dt>First choice</dt><dd>{committeeLabel(application.firstChoice)}</dd></div>
        <div><dt>Second choice</dt><dd>{committeeLabel(application.secondChoice)}</dd></div>
        {application.stateChapter && <div><dt>State to lead</dt><dd>{application.stateChapter}</dd></div>}
        <div><dt>Certificate</dt><dd>{application.certificate.name}</dd></div>
      </dl>
      {application.status === "declined" && (
        <div className={styles.actions}>
          <button type="button" className={styles.primary} onClick={onReapply}>Apply again</button>
        </div>
      )}
    </div>
  );
}
