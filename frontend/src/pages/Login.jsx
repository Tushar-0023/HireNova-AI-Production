import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import styles from "../styles/Login.module.css";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      const res = await axios.post(
        `${import.meta.env.VITE_API_URL}/api/auth/login`,
        {
          email,
          password,
        },
      );

      // Save token + user
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));

      // Role based redirect
      if (res.data.user.role === "recruiter") {
        navigate("/recruiter-dashboard");
      } else {
        navigate("/dashboard");
      }
    } catch (err) {
      console.log(err);
      alert(err.response?.data?.message || "Login failed");
    }
  };

  return (
    <div className={styles.container}>
      {/* Animated background elements */}
      <div className={styles.backgroundGlow}></div>
      <div className={styles.backgroundOrb}></div>
      <div className={styles.backgroundGrid}></div>

      {/* Left visual section */}
      <section className={styles.visualSection}>
        <div className={styles.brand}>
          <div className={styles.brandIcon}>H</div>
          <span>
            HireNova<span className={styles.brandAccent}> AI</span>
          </span>
        </div>

        <div className={styles.visualContent}>
          <div className={styles.eyebrow}>
            <span className={styles.statusDot}></span>
            INTELLIGENCE MEETS OPPORTUNITY
          </div>

          <h1>
            Welcome back
            <br />
            to a smarter
            <br />
            <span>career journey.</span>
          </h1>

          <p className={styles.description}>
            Your next opportunity is waiting. Sign in to explore intelligent job
            matches, track applications, and move closer to your goals.
          </p>

          {/* Animated AI visual */}
          <div className={styles.aiVisual}>
            <div className={`${styles.orbit} ${styles.orbitOne}`}></div>
            <div className={`${styles.orbit} ${styles.orbitTwo}`}></div>
            <div className={`${styles.orbit} ${styles.orbitThree}`}></div>
            <div className={styles.core}>
              <div className={styles.coreInner}>
                <span>H</span>
              </div>
            </div>

            <div className={`${styles.node} ${styles.nodeOne}`}>✦</div>
            <div className={`${styles.node} ${styles.nodeTwo}`}>AI</div>
            <div className={`${styles.node} ${styles.nodeThree}`}>↗</div>
          </div>

          <div className={styles.visualCaption}>
            <span className={styles.captionLine}></span>
            POWERED BY INTELLIGENT MATCHING
          </div>
        </div>

        <div className={styles.visualFooter}>
          <span>YOUR FUTURE. YOUR OPPORTUNITY.</span>
          <span>© HIRENOVA AI</span>
        </div>
      </section>

      {/* Right login section */}
      <section className={styles.formSection}>
        <div className={styles.formCard}>
          <div className={styles.mobileBrand}>
            <div className={styles.brandIcon}>H</div>
            <span>
              HireNova<span className={styles.brandAccent}> AI</span>
            </span>
          </div>

          <div className={styles.formHeading}>
            <div className={styles.formEyebrow}>YOUR JOURNEY CONTINUES</div>

            <h2>
              Sign in<span>.</span>
            </h2>

            <p>Welcome back! Enter your details to access your account.</p>
          </div>

          <form onSubmit={handleLogin} className={styles.form}>
            <div className={styles.fieldGroup}>
              <label htmlFor="login-email">Email address</label>

              <div className={styles.inputWrapper}>
                <span className={styles.inputIcon}>✉</span>
                <input
                  id="login-email"
                  className={styles.input}
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                />
              </div>
            </div>

            <div className={styles.fieldGroup}>
              <label htmlFor="login-password">Password</label>

              <div className={styles.inputWrapper}>
                <span className={styles.inputIcon}>⌑</span>
                <input
                  id="login-password"
                  className={styles.input}
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                />
              </div>
            </div>

            <button type="submit" className={styles.button}>
              <span>Access your account</span>
              <span className={styles.buttonArrow}>→</span>
            </button>
          </form>

          <div className={styles.divider}>
            <span></span>
            <p>SECURE ACCESS</p>
            <span></span>
          </div>

          <div className={styles.securityNote}>
            <span className={styles.securityIcon}>✧</span>
            Your account is protected with secure authentication.
          </div>

          <div className={styles.formBottom}>
            New to HireNova AI?
            <button
              type="button"
              className={styles.registerLink}
              onClick={() => navigate("/register")}
            >
              Create an account
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
