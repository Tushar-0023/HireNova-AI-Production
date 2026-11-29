import { useEffect, useState } from "react";
import axios from "axios";
import styles from "../styles/Dashboard.module.css";

function Dashboard() {
  const [stats, setStats] = useState({
    totalJobs: 0,
    appliedJobs: 0,
    avgScore: 0,
  });

  useEffect(() => {
    const token = localStorage.getItem("token");
    const API = import.meta.env.VITE_API_URL;

    axios
      .get(`${API}/api/apply/user/stats`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      .then((res) => setStats(res.data))
      .catch((err) => console.log(err));
  }, []);

  const score = Math.min(100, Math.max(0, Number(stats.avgScore) || 0));

  const totalJobs = Number(stats.totalJobs) || 0;
  const appliedJobs = Number(stats.appliedJobs) || 0;

  const insight =
    score >= 80
      ? "Excellent compatibility! Your average AI match score shows strong alignment with the opportunities you've applied for."
      : score >= 60
        ? "You're building a promising profile. Keep exploring relevant opportunities and focus on roles that match your strengths."
        : score > 0
          ? "There's room to improve your job compatibility. Explore roles that better align with your skills and experience."
          : "Your career journey starts here. Explore available opportunities and let HireNova AI help you discover your potential.";

  return (
    <main className={styles.container}>
      {/* Background effects */}
      <div className={styles.ambientGlow}></div>
      <div className={styles.backgroundGrid}></div>

      <div className={styles.dashboardContent}>
        {/* TOP HEADER */}
        <header className={styles.topHeader}>
          <div className={styles.breadcrumb}>
            <span className={styles.breadcrumbDot}></span>
            CANDIDATE WORKSPACE
            <span className={styles.breadcrumbDivider}>/</span>
            OVERVIEW
          </div>

          <div className={styles.headerMeta}>
            <span className={styles.liveIndicator}></span>
            AI POWERED CAREER SPACE
          </div>
        </header>

        {/* HERO SECTION */}
        <section className={styles.hero}>
          <div className={styles.heroContent}>
            <div className={styles.heroTag}>
              <span>✦</span>
              YOUR CAREER, REIMAGINED
            </div>

            <h1>
              Your next opportunity
              <br />
              starts <span>with you.</span>
            </h1>

            <p className={styles.heroDescription}>
              Welcome to your personal career space. Track your applications,
              explore opportunities and discover what makes your profile stand
              out with HireNova AI.
            </p>

            <div className={styles.heroFooter}>
              <div className={styles.heroAccent}></div>
              <span>
                Every application is a step towards your next big move.
              </span>
            </div>
          </div>

          {/* HERO SCORE VISUAL */}
          <div className={styles.heroVisual}>
            <div className={`${styles.orbit} ${styles.orbitOne}`}></div>
            <div className={`${styles.orbit} ${styles.orbitTwo}`}></div>
            <div
              className={styles.scoreRing}
              style={{ "--score-angle": `${score * 3.6}deg` }}
            >
              <div className={styles.scoreRingInner}>
                <span className={styles.scoreLabel}>AI MATCH</span>
                <strong>
                  {Math.round(score)}
                  <small>%</small>
                </strong>
                <span className={styles.scoreCaption}>Average score</span>
              </div>
            </div>

            <div className={styles.floatingBadge}>
              <span className={styles.sparkle}>✦</span>
              AI INSIGHTS
            </div>

            <div className={styles.visualCaption}>
              <span className={styles.visualDot}></span>
              YOUR PROFILE SNAPSHOT
            </div>
          </div>

          <div className={styles.heroBottomLine}></div>
        </section>

        {/* SECTION HEADING */}
        <section className={styles.sectionHeading}>
          <div>
            <span className={styles.sectionEyebrow}>YOUR PERFORMANCE</span>
            <h2>
              Career at a glance<span>.</span>
            </h2>
          </div>

          <p>A clear view of your opportunities and progress.</p>
        </section>

        {/* STATISTICS */}
        <section className={styles.statsGrid}>
          {/* AVAILABLE JOBS */}
          <article className={`${styles.statCard} ${styles.jobsCard}`}>
            <div className={styles.statTop}>
              <div className={`${styles.statIcon} ${styles.purpleIcon}`}>
                <span>▤</span>
              </div>
              <span className={styles.statIndex}>01 / DISCOVER</span>
            </div>

            <div className={styles.statInfo}>
              <span className={styles.statLabel}>AVAILABLE OPPORTUNITIES</span>
              <h3>{totalJobs.toLocaleString("en-IN")}</h3>
              <p>Jobs waiting to be explored</p>
            </div>

            <div className={styles.statDecoration}>
              <span></span>
              <span></span>
              <span></span>
              <span></span>
              <span></span>
            </div>

            <div className={styles.cardBottom}>
              <span>EXPLORE YOUR POTENTIAL</span>
              <span className={styles.cardArrow}>↗</span>
            </div>
          </article>

          {/* APPLIED JOBS */}
          <article className={`${styles.statCard} ${styles.appliedCard}`}>
            <div className={styles.statTop}>
              <div className={`${styles.statIcon} ${styles.cyanIcon}`}>
                <span>↗</span>
              </div>
              <span className={styles.statIndex}>02 / ACTIVITY</span>
            </div>

            <div className={styles.statInfo}>
              <span className={styles.statLabel}>YOUR APPLICATIONS</span>
              <h3>{appliedJobs.toLocaleString("en-IN")}</h3>
              <p>Opportunities you've applied for</p>
            </div>

            <div className={styles.activityVisual}>
              <div className={styles.activityLine}></div>
              <div className={styles.activityPoint}></div>
              <div className={styles.activityPoint}></div>
              <div className={styles.activityPoint}></div>
              <div className={styles.activityPoint}></div>
            </div>

            <div className={styles.cardBottom}>
              <span>YOUR CAREER JOURNEY</span>
              <span className={styles.cardArrow}>↗</span>
            </div>
          </article>

          {/* MATCH SCORE */}
          <article className={`${styles.statCard} ${styles.matchCard}`}>
            <div className={styles.statTop}>
              <div className={`${styles.statIcon} ${styles.greenIcon}`}>
                <span>✧</span>
              </div>
              <span className={styles.statIndex}>03 / INTELLIGENCE</span>
            </div>

            <div className={styles.statInfo}>
              <span className={styles.statLabel}>AVERAGE AI MATCH</span>
              <h3>
                {Math.round(score)}
                <small>%</small>
              </h3>
              <p>Your average compatibility score</p>
            </div>

            <div className={styles.miniProgress}>
              <div
                className={styles.miniProgressFill}
                style={{ width: `${score}%` }}
              ></div>
            </div>

            <div className={styles.cardBottom}>
              <span>POWERED BY HIRENOVA AI</span>
              <span className={styles.cardArrow}>✦</span>
            </div>
          </article>
        </section>

        {/* LOWER DASHBOARD */}
        <section className={styles.insightsGrid}>
          {/* AI INSIGHT */}
          <article className={styles.aiPanel}>
            <div className={styles.aiPanelGlow}></div>

            <div className={styles.aiPanelHeader}>
              <div className={styles.aiIcon}>
                <span>✧</span>
              </div>

              <div>
                <span className={styles.aiEyebrow}>INTELLIGENCE ENGINE</span>
                <h2>AI Career Insights</h2>
              </div>

              <span className={styles.aiStatus}>
                <span></span>
                ACTIVE
              </span>
            </div>

            <div className={styles.aiPanelBody}>
              <span className={styles.insightLabel}>
                YOUR PERSONALIZED INSIGHT
              </span>

              <p>{insight}</p>
            </div>

            <div className={styles.aiPanelFooter}>
              <span>✦ ANALYZED BY HIRENOVA AI</span>
              <span>YOUR CAREER COMPANION</span>
            </div>
          </article>

          {/* PROGRESS PANEL */}
          <article className={styles.progressPanel}>
            <div className={styles.progressHeader}>
              <div>
                <span className={styles.sectionEyebrow}>PERFORMANCE</span>
                <h2>Match strength</h2>
              </div>

              <span className={styles.progressIcon}>↗</span>
            </div>

            <div className={styles.progressScore}>
              <strong>{Math.round(score)}%</strong>
              <span>Average compatibility</span>
            </div>

            <div className={styles.progressTrack}>
              <div
                className={styles.progressFill}
                style={{ width: `${score}%` }}
              >
                <span></span>
              </div>
            </div>

            <div className={styles.progressScale}>
              <span>0%</span>
              <span>50%</span>
              <span>100%</span>
            </div>

            <div className={styles.progressDivider}></div>

            <div className={styles.progressNote}>
              <span className={styles.noteIcon}>✦</span>
              <p>
                Your match score reflects your average compatibility with the
                jobs you've applied for.
              </p>
            </div>
          </article>
        </section>

        {/* FOOTER */}
        <footer className={styles.dashboardFooter}>
          <div className={styles.footerBrand}>
            <span className={styles.footerLogo}>H</span>
            <span>
              HIRENOVA <strong>AI</strong>
            </span>
          </div>

          <span className={styles.footerMessage}>
            BUILT FOR YOUR NEXT BIG OPPORTUNITY.
          </span>

          <span className={styles.footerVersion}>
            CAREER WORKSPACE <span>•</span> 01
          </span>
        </footer>
      </div>
    </main>
  );
}

export default Dashboard;
