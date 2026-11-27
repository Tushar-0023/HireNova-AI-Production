import { useEffect, useState } from "react";
import axios from "axios";
import styles from "../styles/AdminDashboard.module.css";

function AdminDashboard() {
  const [jobs, setJobs] = useState({});
  const [activeTab, setActiveTab] = useState("dashboard");

  // Controls recruiter sidebar from Navbar hamburger
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [title, setTitle] = useState("");
  const [company, setCompany] = useState("");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");

  const [selectedApplicant, setSelectedApplicant] = useState(null);

  const token = localStorage.getItem("token");

  /* =========================================================
     FETCH JOBS + APPLICANTS
  ========================================================= */

  const fetchJobs = async () => {
    try {
      const res = await axios.get("http://localhost:8800/api/jobs/admin/jobs", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const grouped = {};

      for (const item of res.data) {
        if (!grouped[item.jobId]) {
          grouped[item.jobId] = {
            title: item.title,
            company: item.company,
            location: item.location,
            description: item.jobDesc || "",
            applicants: [],
          };
        }

        if (item.application_id && item.name) {
          grouped[item.jobId].applicants.push({
            application_id: item.application_id,
            userId: item.userId,
            name: item.name,
            email: item.email,
            resume: item.resume || "",
            resume_file: item.resume_file || "",

            match_score:
              item.match_score !== null && item.match_score !== undefined
                ? Number(item.match_score)
                : null,

            matched_skills: item.matched_skills || "[]",
            missing_skills: item.missing_skills || "[]",
            experience_match: item.experience_match || "",
            ai_explanation: item.ai_explanation || "",
            status: item.status || "pending",
            applied_at: item.applied_at,
          });
        }
      }

      setJobs(grouped);
    } catch (err) {
      console.log("Fetch recruiter jobs error:", err);
    }
  };

  /* =========================================================
     INITIAL LOAD
  ========================================================= */

  useEffect(() => {
    fetchJobs();
  }, []);

  /* =========================================================
     NAVBAR HAMBURGER → SIDEBAR
  ========================================================= */

  useEffect(() => {
    const handleTabChange = (event) => {
      setActiveTab(event.detail);
    };

    window.addEventListener("recruiterTabChange", handleTabChange);

    return () => {
      window.removeEventListener("recruiterTabChange", handleTabChange);
    };
  }, []);

  /* =========================================================
     ADD JOB
  ========================================================= */

  const handleAddJob = async (e) => {
    e.preventDefault();

    try {
      await axios.post(
        "http://localhost:8800/api/jobs/add",
        {
          title,
          company,
          location,
          description,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      alert("Job added successfully");

      setTitle("");
      setCompany("");
      setLocation("");
      setDescription("");

      fetchJobs();
    } catch (err) {
      console.log(err);

      alert(err.response?.data?.message || "Error adding job");
    }
  };

  /* =========================================================
   VIEW CANDIDATE PDF RESUME
========================================================= */

  const handleViewResume = async (applicationId) => {
    try {
      const response = await axios.get(
        `http://localhost:8800/api/jobs/admin/applications/${applicationId}/resume`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          responseType: "blob",
        },
      );

      const pdfBlob = new Blob([response.data], {
        type: "application/pdf",
      });

      const pdfUrl = URL.createObjectURL(pdfBlob);

      window.open(pdfUrl, "_blank");
    } catch (err) {
      console.log("Resume viewing error:", err);
      alert("Unable to open candidate resume.");
    }
  };

  /* =========================================================
     DELETE JOB
  ========================================================= */

  const handleDeleteJob = async (jobId) => {
    if (!window.confirm("Delete this job?")) {
      return;
    }

    try {
      await axios.delete(`http://localhost:8800/api/jobs/delete/${jobId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      alert("Job deleted");

      fetchJobs();
    } catch (err) {
      console.log(err);

      alert("Error deleting job");
    }
  };

  /* =========================================================
     DELETE CANDIDATE
  ========================================================= */

  const handleDeleteCandidate = async (id) => {
    if (!id) {
      alert("Invalid candidate ID");
      return;
    }

    if (!window.confirm("Remove this candidate?")) {
      return;
    }

    try {
      await axios.delete(`http://localhost:8800/api/apply/delete/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      alert("Candidate removed");

      setSelectedApplicant(null);

      fetchJobs();
    } catch (err) {
      console.log(err);

      alert("Error removing candidate");
    }
  };

  /* =========================================================
     PARSE AI SKILLS
  ========================================================= */

  const parseSkills = (skills) => {
    if (!skills) {
      return [];
    }

    if (Array.isArray(skills)) {
      return skills;
    }

    try {
      const parsed = JSON.parse(skills);

      if (Array.isArray(parsed)) {
        return parsed;
      }

      return [];
    } catch {
      return [];
    }
  };

  /* =========================================================
     ALL APPLICANTS
  ========================================================= */

  const allApplicants = Object.values(jobs).flatMap((job) => job.applicants);

  /* =========================================================
     ANALYZED APPLICANTS
  ========================================================= */

  const analyzedApplicants = allApplicants.filter(
    (app) => app.match_score !== null && app.match_score !== undefined,
  );

  /* =========================================================
     AI AVERAGE
  ========================================================= */

  const averageScore =
    analyzedApplicants.length > 0
      ? Math.round(
          analyzedApplicants.reduce(
            (total, app) => total + Number(app.match_score),
            0,
          ) / analyzedApplicants.length,
        )
      : 0;

  /* =========================================================
     SCORE LABEL
  ========================================================= */

  const getScoreLabel = (score) => {
    if (score === null || score === undefined) {
      return "AI Analyzing";
    }

    if (score >= 80) {
      return "Strong Match";
    }

    if (score >= 60) {
      return "Good Match";
    }

    return "Weak Match";
  };

  return (
    <div className={styles.container}>
      {/* =================================================
          SIDEBAR
      ================================================= */}

      <div
        className={`${styles.sidebar} ${sidebarOpen ? styles.sidebarOpen : ""}`}
      >
        <h2 className={styles.logo}>HireNova AI 🤖</h2>

        <div className={styles.menu}>
          <p
            onClick={() => {
              setActiveTab("dashboard");
              setSidebarOpen(false);
            }}
          >
            📊 Dashboard
          </p>

          <p
            onClick={() => {
              setActiveTab("jobs");
              setSidebarOpen(false);
            }}
          >
            💼 Jobs
          </p>

          <p
            onClick={() => {
              setActiveTab("applicants");
              setSidebarOpen(false);
            }}
          >
            👥 Applicants
          </p>
        </div>
      </div>

      {/* =================================================
          MAIN
      ================================================= */}

      <div
        className={`${styles.main} ${
          activeTab === "dashboard" ? styles.dashboardMain : ""
        }`}
      >
        {" "}
        {/* =================================================
            DASHBOARD
        ================================================= */}
        {activeTab === "dashboard" && (
          <div className={styles.dashboard}>
            {/* TOP BAR */}
            <div className={styles.dashTopbar}>
              <div>
                <span className={styles.dashEyebrow}>
                  RECRUITER WORKSPACE / OVERVIEW
                </span>
                <h1>Dashboard Overview</h1>
                <p>Track your hiring activity and discover the right talent.</p>
              </div>

              <div className={styles.dashTopActions}>
                <span className={styles.dashLive}>
                  <i></i> AI ENGINE ONLINE
                </span>
                <span className={styles.dashDate}>
                  {new Date().toLocaleDateString("en-IN", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })}
                </span>
              </div>
            </div>

            {/* WELCOME BANNER */}
            <section className={styles.welcomeBanner}>
              <div className={styles.welcomeContent}>
                <span>WELCOME TO HIRENOVA AI</span>
                <h2>Build your next great team.</h2>
                <p>
                  Manage opportunities, review candidates and make smarter
                  recruitment decisions with AI-powered insights.
                </p>
                <div className={styles.welcomeActions}>
                  <button onClick={() => setActiveTab("jobs")}>
                    + Create a Job
                  </button>
                  <button onClick={() => setActiveTab("applicants")}>
                    Explore Applicants →
                  </button>
                </div>
              </div>
              <div className={styles.welcomeArtwork}>
                <div className={styles.welcomeRing}>
                  <div className={styles.welcomeCore}>✦</div>
                </div>
                <span>INTELLIGENT RECRUITMENT</span>
              </div>
            </section>

            {/* KPI CARDS */}
            <div className={styles.kpiGrid}>
              <div className={styles.kpiCard}>
                <div className={styles.kpiHeader}>
                  <span>JOB LISTINGS</span>
                  <div className={styles.kpiIcon}>▤</div>
                </div>
                <div className={styles.kpiValue}>
                  {Object.keys(jobs).length}
                </div>
                <p>Published opportunities</p>
                <div className={styles.kpiBottom}>
                  <span>Recruitment</span>
                  <strong>01</strong>
                </div>
              </div>

              <div className={styles.kpiCard}>
                <div className={styles.kpiHeader}>
                  <span>APPLICATIONS</span>
                  <div className={styles.kpiIcon}>♙</div>
                </div>
                <div className={styles.kpiValue}>{allApplicants.length}</div>
                <p>Total candidate applications</p>
                <div className={styles.kpiBottom}>
                  <span>Candidate pipeline</span>
                  <strong>02</strong>
                </div>
              </div>

              <div className={styles.kpiCard}>
                <div className={styles.kpiHeader}>
                  <span>AI ANALYZED</span>
                  <div className={styles.kpiIcon}>✧</div>
                </div>
                <div className={styles.kpiValue}>
                  {analyzedApplicants.length}
                </div>
                <p>Profiles evaluated by AI</p>
                <div className={styles.kpiBottom}>
                  <span>AI evaluation</span>
                  <strong>03</strong>
                </div>
              </div>

              <div className={`${styles.kpiCard} ${styles.kpiFeatured}`}>
                <div className={styles.kpiHeader}>
                  <span>AVERAGE AI MATCH</span>
                  <div className={styles.kpiIcon}>◎</div>
                </div>
                <div className={styles.kpiValue}>
                  {averageScore}
                  <small>%</small>
                </div>
                <p>Average candidate compatibility</p>
                <div className={styles.kpiBottom}>
                  <span>Matching intelligence</span>
                  <strong>04</strong>
                </div>
              </div>
            </div>

            {/* MAIN ANALYTICS */}
            <div className={styles.dashAnalytics}>
              {/* APPLICATION STATUS */}
              <section className={styles.dashPanel}>
                <div className={styles.dashPanelHeading}>
                  <div>
                    <span>HIRING PIPELINE</span>
                    <h2>Application Status</h2>
                  </div>
                  <span className={styles.panelSymbol}>◫</span>
                </div>

                <div className={styles.pipelineTotal}>
                  <strong>{allApplicants.length}</strong>
                  <span>Total applications received</span>
                </div>

                {allApplicants.length === 0 ? (
                  <div className={styles.dashEmpty}>
                    Application statistics will appear when candidates apply.
                  </div>
                ) : (
                  <div className={styles.pipelineList}>
                    {Object.entries(
                      allApplicants.reduce((summary, applicant) => {
                        const status = (
                          applicant.status || "pending"
                        ).toLowerCase();
                        summary[status] = (summary[status] || 0) + 1;
                        return summary;
                      }, {}),
                    ).map(([status, count]) => (
                      <div className={styles.pipelineItem} key={status}>
                        <div className={styles.pipelineLabel}>
                          <span>{status.replace(/_/g, " ")}</span>
                          <strong>{count}</strong>
                        </div>
                        <div className={styles.pipelineTrack}>
                          <div
                            className={styles.pipelineFill}
                            style={{
                              width: `${(count / allApplicants.length) * 100}%`,
                            }}
                          ></div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* AI RECRUITMENT PANEL */}
              <section className={styles.aiInsightPanel}>
                <div className={styles.aiInsightTop}>
                  <div className={styles.aiInsightIcon}>✦</div>
                  <span>HIRENOVA INTELLIGENCE</span>
                  <span className={styles.aiOnline}>LIVE</span>
                </div>

                <h2>AI-powered candidate matching</h2>
                <p>
                  Review candidate compatibility through resume analysis,
                  relevant skills and experience matching.
                </p>

                <div className={styles.aiInsightStats}>
                  <div>
                    <span>Profiles analyzed</span>
                    <strong>{analyzedApplicants.length}</strong>
                  </div>
                  <div>
                    <span>Average match</span>
                    <strong>{averageScore}%</strong>
                  </div>
                </div>

                <button onClick={() => setActiveTab("applicants")}>
                  Review Candidates <span>→</span>
                </button>
              </section>
            </div>

            {/* RECENT APPLICATIONS */}
            <section className={styles.dashPanel}>
              <div className={styles.dashPanelHeading}>
                <div>
                  <span>CANDIDATE ACTIVITY</span>
                  <h2>Recent Applications</h2>
                </div>
                <button
                  className={styles.panelLink}
                  onClick={() => setActiveTab("applicants")}
                >
                  View all applicants →
                </button>
              </div>

              {allApplicants.length === 0 ? (
                <div className={styles.dashEmpty}>
                  No applications received yet.
                </div>
              ) : (
                <div className={styles.dashTableWrap}>
                  <table className={styles.dashTable}>
                    <thead>
                      <tr>
                        <th>Candidate</th>
                        <th>Position</th>
                        <th>Applied Date</th>
                        <th>Status</th>
                        <th>AI Match</th>
                      </tr>
                    </thead>
                    <tbody>
                      {Object.entries(jobs)
                        .flatMap(([jobId, job]) =>
                          job.applicants.map((app) => ({
                            ...app,
                            jobId,
                            jobTitle: job.title,
                          })),
                        )
                        .sort(
                          (a, b) =>
                            new Date(b.applied_at || 0) -
                            new Date(a.applied_at || 0),
                        )
                        .slice(0, 5)
                        .map((app, index) => (
                          <tr key={app.application_id || index}>
                            <td>
                              <div className={styles.dashCandidate}>
                                <div className={styles.dashAvatar}>
                                  {app.name?.charAt(0)?.toUpperCase() || "C"}
                                </div>
                                <div>
                                  <strong>
                                    {app.name || "Unknown Candidate"}
                                  </strong>
                                  <small>{app.email}</small>
                                </div>
                              </div>
                            </td>
                            <td>{app.jobTitle}</td>
                            <td>
                              {app.applied_at
                                ? new Date(app.applied_at).toLocaleDateString(
                                    "en-IN",
                                  )
                                : "—"}
                            </td>
                            <td>
                              <span className={styles.dashStatusBadge}>
                                {app.status || "Pending"}
                              </span>
                            </td>
                            <td>
                              <strong className={styles.dashMatchScore}>
                                {app.match_score != null
                                  ? `${app.match_score}%`
                                  : "Pending"}
                              </strong>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            {/* JOB PERFORMANCE */}
            <section className={styles.dashPanel}>
              <div className={styles.dashPanelHeading}>
                <div>
                  <span>OPEN POSITIONS</span>
                  <h2>Job Performance</h2>
                </div>
                <button
                  className={styles.panelLink}
                  onClick={() => setActiveTab("jobs")}
                >
                  Manage jobs →
                </button>
              </div>

              {Object.keys(jobs).length === 0 ? (
                <div className={styles.dashEmpty}>
                  No jobs posted yet. Create your first job to get started.
                </div>
              ) : (
                <div className={styles.jobPerformanceList}>
                  {Object.entries(jobs).map(([jobId, job]) => {
                    const maxApplications = Math.max(
                      1,
                      ...Object.values(jobs).map(
                        (item) => item.applicants.length,
                      ),
                    );

                    return (
                      <div className={styles.jobPerformanceItem} key={jobId}>
                        <div className={styles.jobPerformanceInfo}>
                          <div className={styles.jobPerformanceIcon}>▤</div>
                          <div>
                            <strong>{job.title}</strong>
                            <span>
                              {job.company} · {job.location}
                            </span>
                          </div>
                        </div>
                        <div className={styles.jobPerformanceBar}>
                          <div className={styles.jobPerformanceTrack}>
                            <div
                              className={styles.jobPerformanceFill}
                              style={{
                                width: `${(job.applicants.length / maxApplications) * 100}%`,
                              }}
                            ></div>
                          </div>
                          <strong>{job.applicants.length}</strong>
                          <small>Applicants</small>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        )}
        {/* =================================================
    RECRUITER JOBS SECTION
================================================= */}
        {activeTab === "jobs" && (
          <section className={styles.manageJobsPage}>
            <div className={styles.managePageHeader}>
              <div>
                <span className={styles.manageEyebrow}>
                  RECRUITMENT MANAGEMENT
                </span>
                <h2 className={styles.manageTitle}>Manage Jobs</h2>
                <p className={styles.manageSubtitle}>
                  Create and manage your recruitment opportunities.
                </p>
              </div>

              <div className={styles.manageHeaderBadge}>
                <span className={styles.manageLiveDot}></span>
                {Object.keys(jobs).length} Active Listings
              </div>
            </div>

            {/* ADD JOB FORM */}
            <div className={styles.createJobPanel}>
              <div className={styles.createJobHeading}>
                <div className={styles.createJobIcon}>+</div>
                <div>
                  <h3>Create a New Position</h3>
                  <p>Enter the details of your new job opening.</p>
                </div>
              </div>

              <form onSubmit={handleAddJob}>
                <div className={styles.jobFormGrid}>
                  <div className={styles.jobField}>
                    <label>Job Title</label>
                    <input
                      type="text"
                      placeholder="e.g. Full Stack Developer"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      required
                    />
                  </div>

                  <div className={styles.jobField}>
                    <label>Company</label>
                    <input
                      type="text"
                      placeholder="Enter company name"
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      required
                    />
                  </div>

                  <div className={styles.jobField}>
                    <label>Job Location</label>
                    <input
                      type="text"
                      placeholder="e.g. Mohali, Punjab"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      required
                    />
                  </div>

                  <div className={styles.jobField}>
                    <label>Job Description</label>
                    <textarea
                      placeholder="Describe the role, responsibilities and requirements..."
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className={styles.createJobFooter}>
                  <span>
                    Make sure all job details are correct before publishing.
                  </span>

                  <button type="submit" className={styles.publishJobBtn}>
                    <span>+</span> Publish Job
                  </button>
                </div>
              </form>
            </div>

            {/* JOB LIST */}
            <div className={styles.manageJobsList}>
              <div className={styles.manageSectionHeading}>
                <div>
                  <h3>Your Job Listings</h3>
                  <p>Manage your currently posted opportunities.</p>
                </div>

                <span className={styles.manageCount}>
                  {Object.keys(jobs).length} Jobs
                </span>
              </div>

              {Object.keys(jobs).length === 0 ? (
                <div className={styles.manageEmptyState}>
                  <div className={styles.manageEmptyIcon}>✦</div>
                  <h3>No jobs posted yet</h3>
                  <p>Your published job openings will appear here.</p>
                </div>
              ) : (
                <div className={styles.manageJobGrid}>
                  {Object.keys(jobs).map((jobId) => (
                    <article key={jobId} className={styles.manageJobCard}>
                      <div className={styles.manageJobCardTop}>
                        <div className={styles.manageJobIcon}>▣</div>

                        <span className={styles.manageJobStatus}>
                          <span></span> Published
                        </span>
                      </div>

                      <h3>{jobs[jobId].title}</h3>

                      <p className={styles.manageJobCompany}>
                        {jobs[jobId].company}
                      </p>

                      <div className={styles.manageJobMeta}>
                        <span>
                          <span>⌖</span> {jobs[jobId].location}
                        </span>

                        <span>
                          <span>♙</span> {jobs[jobId].applicants.length}{" "}
                          Applicants
                        </span>
                      </div>

                      {jobs[jobId].description && (
                        <p className={styles.manageJobDescription}>
                          {jobs[jobId].description}
                        </p>
                      )}

                      <div className={styles.manageJobCardFooter}>
                        <span>Job ID: {jobId}</span>

                        <button
                          type="button"
                          className={styles.manageDeleteJobBtn}
                          onClick={() => handleDeleteJob(jobId)}
                        >
                          Delete Job
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}
        {/* =================================================
    RECRUITER APPLICANTS SECTION
================================================= */}
        {activeTab === "applicants" && (
          <section className={styles.manageApplicantsPage}>
            <div className={styles.managePageHeader}>
              <div>
                <span className={styles.manageEyebrow}>TALENT MANAGEMENT</span>
                <h2 className={styles.manageTitle}>Applicants</h2>
                <p className={styles.manageSubtitle}>
                  Review candidates and explore AI-powered resume insights.
                </p>
              </div>

              <div className={styles.manageHeaderBadge}>
                <span className={styles.manageLiveDot}></span>
                {allApplicants.length} Total Applicants
              </div>
            </div>

            {Object.keys(jobs).length === 0 ? (
              <div className={styles.manageEmptyState}>
                <div className={styles.manageEmptyIcon}>♙</div>
                <h3>No jobs available</h3>
                <p>Post a job first to start receiving applications.</p>
              </div>
            ) : (
              <div className={styles.manageApplicantJobs}>
                {Object.keys(jobs).map((jobId) => {
                  const job = jobs[jobId];

                  return (
                    <div key={jobId} className={styles.applicantJobPanel}>
                      {/* JOB HEADER */}
                      <div className={styles.applicantJobHeader}>
                        <div className={styles.applicantJobIdentity}>
                          <div className={styles.applicantJobIcon}>▣</div>

                          <div>
                            <span className={styles.manageEyebrow}>
                              JOB POSITION
                            </span>
                            <h3>{job.title}</h3>
                            <p>
                              {job.company} <span>·</span> {job.location}
                            </p>
                          </div>
                        </div>

                        <div className={styles.applicantJobCount}>
                          <strong>{job.applicants.length}</strong>
                          <span>Applicants</span>
                        </div>
                      </div>

                      {/* APPLICANTS */}
                      {job.applicants.length === 0 ? (
                        <div className={styles.noApplicants}>
                          <span>♙</span>
                          <p>
                            No applicants have applied for this position yet.
                          </p>
                        </div>
                      ) : (
                        <div className={styles.applicantList}>
                          {job.applicants.map((app) => (
                            <article
                              key={app.application_id}
                              className={styles.premiumApplicant}
                            >
                              {/* CANDIDATE INFO */}
                              <div className={styles.premiumCandidateInfo}>
                                <div className={styles.premiumCandidateAvatar}>
                                  {app.name
                                    ? app.name.charAt(0).toUpperCase()
                                    : "?"}
                                </div>

                                <div className={styles.premiumCandidateDetails}>
                                  <h4>{app.name}</h4>
                                  <p>{app.email}</p>
                                </div>
                              </div>

                              {/* AI MATCH */}
                              <div className={styles.applicantMetric}>
                                <span>AI MATCH SCORE</span>

                                <strong className={styles.applicantMatchScore}>
                                  {app.match_score !== null &&
                                  app.match_score !== undefined
                                    ? `${app.match_score}%`
                                    : "—"}
                                </strong>

                                <small>{getScoreLabel(app.match_score)}</small>
                              </div>

                              {/* EXPERIENCE */}
                              <div className={styles.applicantMetric}>
                                <span>EXPERIENCE</span>
                                <strong className={styles.applicantExperience}>
                                  {app.experience_match || "Analyzing..."}
                                </strong>
                              </div>

                              {/* ACTIONS */}
                              <div className={styles.applicantActions}>
                                <button
                                  type="button"
                                  className={styles.viewAnalysisBtn}
                                  onClick={() => setSelectedApplicant(app)}
                                >
                                  View AI Analysis <span>↗</span>
                                </button>

                                <button
                                  type="button"
                                  className={styles.removeApplicantBtn}
                                  onClick={() =>
                                    handleDeleteCandidate(app.application_id)
                                  }
                                >
                                  Remove
                                </button>
                              </div>
                            </article>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}
      </div>

      {/* =================================================
          AI ANALYSIS MODAL
      ================================================= */}

      {selectedApplicant && (
        <div
          className={styles.modal}
          onClick={() => setSelectedApplicant(null)}
        >
          <div
            className={styles.modalContent}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setSelectedApplicant(null)}
              style={{
                float: "right",
                border: "none",
                background: "transparent",
                fontSize: "22px",
                cursor: "pointer",
              }}
            >
              ✕
            </button>

            <h2>🤖 AI Candidate Analysis</h2>

            <h3>{selectedApplicant.name}</h3>

            <p>📧 {selectedApplicant.email}</p>

            <hr />

            <h3>💼 Job Role</h3>

            <p>This candidate was evaluated for the recruiter's job role.</p>

            <hr />

            <h1>{selectedApplicant.match_score ?? 0}%</h1>

            <p>AI Match Score</p>

            <p>
              <strong>{getScoreLabel(selectedApplicant.match_score)}</strong>
            </p>

            <hr />

            <h3>✅ Matched Skills</h3>

            {parseSkills(selectedApplicant.matched_skills).length > 0 ? (
              <ul>
                {parseSkills(selectedApplicant.matched_skills).map(
                  (skill, index) => (
                    <li key={index}>{skill}</li>
                  ),
                )}
              </ul>
            ) : (
              <p>No matched skills identified.</p>
            )}

            <h3>⚠️ Missing Skills</h3>

            {parseSkills(selectedApplicant.missing_skills).length > 0 ? (
              <ul>
                {parseSkills(selectedApplicant.missing_skills).map(
                  (skill, index) => (
                    <li key={index}>{skill}</li>
                  ),
                )}
              </ul>
            ) : (
              <p>No major missing skills.</p>
            )}

            <h3>💼 Experience Match</h3>

            <p>{selectedApplicant.experience_match || "Not available"}</p>

            <h3>🧠 AI Explanation</h3>

            <p>
              {selectedApplicant.ai_explanation ||
                "AI explanation not available."}
            </p>

            {selectedApplicant.resume_file && (
              <button
                onClick={() =>
                  handleViewResume(selectedApplicant.application_id)
                }
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "9px",
                  padding: "11px 20px",
                  marginTop: "12px",
                  marginRight: "12px",
                  background: "linear-gradient(135deg, #4f46e5, #7c3aed)",
                  color: "#ffffff",
                  border: "none",
                  borderRadius: "9px",
                  fontSize: "14px",
                  fontWeight: "600",
                  cursor: "pointer",
                  boxShadow: "0 4px 12px rgba(79, 70, 229, 0.25)",
                }}
              >
                📄 View Uploaded Resume PDF
              </button>
            )}

            <button onClick={() => setSelectedApplicant(null)}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminDashboard;
