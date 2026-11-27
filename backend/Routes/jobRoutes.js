import express from "express";
import jwt from "jsonwebtoken";
import { db } from "../db.js";
import path from "node:path";
import { fileURLToPath } from "node:url";

const router = express.Router();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const resumeUploadDir = path.join(__dirname, "../uploads/resumes");

/* ================= VERIFY RECRUITER ================= */
const verifyRecruiter = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({
      message: "Login required",
    });
  }

  const token = authHeader.split(" ")[1];

  jwt.verify(token, "secretkey", (err, user) => {
    if (err) {
      return res.status(403).json({
        message: "Invalid token",
      });
    }

    if (user.role !== "recruiter") {
      return res.status(403).json({
        message: "Recruiter access only",
      });
    }

    req.user = user;
    next();
  });
};

/* ================= GET ALL JOBS ================= */
router.get("/", (req, res) => {
  db.query("SELECT * FROM jobs ORDER BY id DESC", (err, data) => {
    if (err) {
      return res.status(500).json(err);
    }

    return res.json(data);
  });
});

/* ================= ADD JOB ================= */
router.post("/add", verifyRecruiter, (req, res) => {
  const { title, company, location, description } = req.body;

  if (!title || !company || !location || !description) {
    return res.status(400).json({
      message: "All job fields are required",
    });
  }

  const q = `
    INSERT INTO jobs
    (title, company, location, description)
    VALUES (?, ?, ?, ?)
  `;

  db.query(q, [title, company, location, description], (err) => {
    if (err) {
      return res.status(500).json(err);
    }

    return res.json({
      message: "Job added successfully",
    });
  });
});

/* ================= ADMIN JOBS ================= */
router.get("/admin/jobs", verifyRecruiter, (req, res) => {
  const q = `
    SELECT
      jobs.id AS jobId,
      jobs.title,
      jobs.company,
      jobs.location,
      jobs.description AS jobDesc,

      applications.id AS application_id,
      applications.user_id AS userId,
      applications.resume,
      applications.resume_file,

      applications.match_score,
      applications.matched_skills,
      applications.missing_skills,
      applications.experience_match,
      applications.ai_explanation,

      applications.status,
      applications.applied_at,

      users.name,
      users.email

    FROM jobs

    LEFT JOIN applications
      ON jobs.id = applications.job_id

    LEFT JOIN users
      ON applications.user_id = users.id

    ORDER BY jobs.id DESC, applications.match_score DESC
  `;

  db.query(q, (err, data) => {
    if (err) {
      console.error("Admin jobs error:", err);

      return res.status(500).json({
        message: err.message,
      });
    }

    return res.json(data);
  });
});

/* ================= ADMIN STATS ================= */
router.get("/admin/stats", verifyRecruiter, (req, res) => {
  db.query("SELECT COUNT(*) AS totalJobs FROM jobs", (err, jobsData) => {
    if (err) {
      return res.status(500).json(err);
    }

    db.query(
      "SELECT COUNT(*) AS totalApps FROM applications",
      (err2, appsData) => {
        if (err2) {
          return res.status(500).json(err2);
        }

        return res.json({
          totalJobs: jobsData[0].totalJobs,
          totalApps: appsData[0].totalApps,
          hired: 0,
        });
      },
    );
  });
});

/* ================= DELETE JOB ================= */
router.delete("/delete/:id", verifyRecruiter, (req, res) => {
  const jobId = req.params.id;

  db.query("DELETE FROM applications WHERE job_id = ?", [jobId], (err) => {
    if (err) {
      return res.status(500).json(err);
    }

    db.query("DELETE FROM jobs WHERE id = ?", [jobId], (err2) => {
      if (err2) {
        return res.status(500).json(err2);
      }

      return res.json({
        message: "Job deleted successfully",
      });
    });
  });
});

/* ================= VIEW CANDIDATE RESUME PDF ================= */

router.get(
  "/admin/applications/:applicationId/resume",
  verifyRecruiter,
  (req, res) => {
    const applicationId = req.params.applicationId;

    const q = `
      SELECT resume_file
      FROM applications
      WHERE id = ?
    `;

    db.query(q, [applicationId], (err, data) => {
      if (err) {
        return res.status(500).json({
          message: "Database error",
        });
      }

      if (data.length === 0 || !data[0].resume_file) {
        return res.status(404).json({
          message: "Resume PDF not found",
        });
      }

      const filePath = path.join(
        resumeUploadDir,
        path.basename(data[0].resume_file),
      );

      return res.sendFile(filePath, (fileError) => {
        if (fileError && !res.headersSent) {
          return res.status(404).json({
            message: "Resume PDF file not found",
          });
        }
      });
    });
  },
);

export default router;
