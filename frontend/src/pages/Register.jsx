import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import styles from "../styles/Register.module.css";

function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();

    try {
      await axios.post(`${import.meta.env.VITE_API_URL}/api/auth/register`, {
        name,
        email,
        password,
      });

      alert("Registration Successful");
      navigate("/login");
    } catch (error) {
      console.log(error);

      alert(
        error.response?.data?.message ||
          error.response?.data?.error ||
          error.message ||
          "Registration failed",
      );
    }
  };

  return (
    <div className={styles.container}>
      {/* Left branding section */}
      <section className={styles.visualSection}>
        <div className={styles.visualGlow}></div>

        <div className={styles.brand}>
          <div className={styles.brandIcon}>H</div>
          <span>
            HireNova<span className={styles.brandAccent}> AI</span>
          </span>
        </div>

        <div className={styles.visualContent}>
          <div className={styles.eyebrow}>
            <span className={styles.statusDot}></span>
            THE FUTURE OF HIRING
          </div>

          <h1>
            Your next
            <br />
            opportunity
            <br />
            <span>starts here.</span>
          </h1>

          <p className={styles.visualDescription}>
            Create your account and discover smarter career opportunities
            powered by artificial intelligence.
          </p>

          <div className={styles.featureList}>
            <div className={styles.feature}>
              <span className={styles.featureIcon}>✦</span>
              <div>
                <strong>AI-powered matching</strong>
                <p>Discover jobs that match your skills.</p>
              </div>
            </div>

            <div className={styles.feature}>
              <span className={styles.featureIcon}>↗</span>
              <div>
                <strong>Track your applications</strong>
                <p>Keep your career journey organized.</p>
              </div>
            </div>
          </div>
        </div>

        <div className={styles.visualFooter}>
          <span>INTELLIGENCE MEETS OPPORTUNITY</span>
          <span>© HIRENOVA AI</span>
        </div>
      </section>

      {/* Right registration section */}
      <section className={styles.formSection}>
        <div className={styles.formCard}>
          <div className={styles.mobileBrand}>
            <div className={styles.brandIcon}>H</div>
            <span>
              HireNova<span className={styles.brandAccent}> AI</span>
            </span>
          </div>

          <div className={styles.formHeading}>
            <div className={styles.formEyebrow}>GET STARTED TODAY</div>

            <h2>
              Create your account<span>.</span>
            </h2>

            <p>
              Join HireNova AI and take the next step in your career journey.
            </p>
          </div>

          <form onSubmit={handleRegister} className={styles.form}>
            <div className={styles.fieldGroup}>
              <label htmlFor="register-name">Full name</label>
              <input
                id="register-name"
                className={styles.input}
                type="text"
                placeholder="Enter your full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                autoComplete="name"
              />
            </div>

            <div className={styles.fieldGroup}>
              <label htmlFor="register-email">Email address</label>
              <input
                id="register-email"
                className={styles.input}
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </div>

            <div className={styles.fieldGroup}>
              <label htmlFor="register-password">Password</label>
              <input
                id="register-password"
                className={styles.input}
                type="password"
                placeholder="Create a password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="new-password"
              />
            </div>

            <button className={styles.button} type="submit">
              <span>Create account</span>
              <span className={styles.buttonArrow}>→</span>
            </button>
          </form>

          <div className={styles.formBottom}>
            <span>Already have an account?</span>
            <button
              type="button"
              className={styles.loginLink}
              onClick={() => navigate("/login")}
            >
              Sign in
            </button>
          </div>

          <div className={styles.securityNote}>
            <span>✧</span>
            Your information is securely handled.
          </div>
        </div>
      </section>
    </div>
  );
}

export default Register;
