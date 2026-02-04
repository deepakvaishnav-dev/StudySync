import { userDataService } from "./userData";
import type { UserStats } from "./userData";
import emailjs from "@emailjs/browser";

const REPORT_KEY = "studysync_last_report_date";

// Helper to get env vars
const getEmailConfig = () => ({
  serviceId: import.meta.env.VITE_EMAILJS_SERVICE_ID,
  templateId: import.meta.env.VITE_EMAILJS_TEMPLATE_ID,
  publicKey: import.meta.env.VITE_EMAILJS_PUBLIC_KEY,
});

export const reportService = {
  // Send a real email using EmailJS
  sendEmail: async (
    toEmail: string,
    toName: string,
    subject: string,
    message: string,
    extraParams: Record<string, unknown> = {},
  ) => {
    const config = getEmailConfig();

    if (
      !config.serviceId ||
      !config.templateId ||
      !config.publicKey ||
      config.serviceId === "your_service_id"
    ) {
      console.warn("EmailJS credentials not set. Simulating email.");
      alert(
        `[SIMULATION] Sending email to ${toEmail}:\nSubject: ${subject}\n\n${message}`,
      );
      return;
    }

    // Send multiple variants to try and match whatever the user's template has
    const templateParams = {
      to_email: toEmail,
      email: toEmail, // Common variant
      user_email: toEmail, // Common variant
      reply_to: toEmail, // Often required
      recipient: toEmail, // Another variant

      to_name: toName,
      name: toName, // Variant

      subject: subject,
      message: message,

      ...extraParams, // Merge specific fields (score, rank, etc)
    };

    // console.log("[EmailJS] Sending with params:", templateParams);

    try {
      await emailjs.send(
        config.serviceId,
        config.templateId,
        templateParams,
        config.publicKey,
      );
      // console.log(`Email sent successfully to ${toEmail}`);
      // alert(`Email report sent to ${toEmail}!`);
    } catch (error) {
      console.error("Failed to send email:", error);

      const err = error as { status?: number; text?: string };
      if (
        err?.status === 422 ||
        err?.text?.includes("recipients address is empty")
      ) {
        alert(
          `Configuration Error: EmailJS rejected the recipient address.\n\n` +
            `FIX: Go to your EmailJS Dashboard -> Email Templates -> Open your Template -> Settings (or Edit).\n` +
            `Ensure the "To Email" field is set to: {{to_email}}\n` +
            `(Currently it might be empty or using a different variable name).`,
        );
      } else {
        alert("Failed to send email report. Check console for details.");
      }
    }
  },

  // Login Success Email
  sendLoginSuccessEmail: async (
    studentEmail: string,
    studentName: string,
    parentEmail?: string,
  ) => {
    const message = `Welcome back to StudySync, ${studentName}!\n\nWe noticed a new login on your account. Happy studying!`;

    // Send to Student
    await reportService.sendEmail(
      studentEmail,
      studentName,
      "Login Notification - StudySync",
      message,
    );

    // Send to Parent (if exists)
    if (parentEmail) {
      await reportService.sendEmail(
        parentEmail,
        "Parent",
        "Login Notification - StudySync",
        `Your child ${studentName} just logged in to StudySync.\n\n${message}`,
      );
    }
  },

  // Weekly Report
  checkAndSendWeeklyReport: async () => {
    const profile = userDataService.getUserProfile();
    if (!profile) return;

    const lastReportDate = localStorage.getItem(REPORT_KEY);
    const today = new Date();

    let shouldSend = false;
    if (!lastReportDate) {
      shouldSend = true;
    } else {
      const last = new Date(lastReportDate);
      const diffTime = Math.abs(today.getTime() - last.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      if (diffDays >= 7) {
        shouldSend = true;
      }
    }

    if (shouldSend) {
      const stats = userDataService.getStats();
      // Send to both
      if (profile.email) {
        await reportService.sendWeeklyReport(
          profile.email,
          profile.name,
          stats,
          "Student",
        );
      }
      if (profile.parentEmail) {
        await reportService.sendWeeklyReport(
          profile.parentEmail,
          profile.name,
          stats,
          "Parent",
        );
      }
      localStorage.setItem(REPORT_KEY, today.toISOString());
    }
  },

  sendWeeklyReport: async (
    email: string,
    studentName: string,
    stats: UserStats,
    recipientType: string,
  ) => {
    const message =
      `This is the Weekly Progress Report for ${studentName}.\n\n` +
      `Summary of activity:\n` +
      `----------------------------------------\n` +
      `🔥 Current Streak: ${stats.streakDays} days\n` +
      `📚 Total Study Time: ${(stats.totalStudyMinutes / 60).toFixed(1)} hours\n` +
      `📝 Notes Created: ${stats.totalNotes}\n` +
      `✅ Tests Taken: ${stats.totalTests}\n` +
      `----------------------------------------\n\n` +
      `Keep up the great support!`;

    await reportService.sendEmail(
      email,
      recipientType,
      `Weekly Progress Report: ${studentName}`,
      message,
    );
  },

  // New: Send Test Result Report
  sendTestResult: async (
    studentName: string,
    testDetails: {
      subject: string;
      score: number;
      total: number;
      percentage: string;
      weakTopics: string[];
      totalQuestions?: number; // Optional as total implies this
      timeTaken?: string;
      questions?: Array<{
        text: string;
        userAnswer: string;
        correctAnswer: string;
        isCorrect: boolean;
        explanation?: string;
      }>;
    },
  ) => {
    const profile = userDataService.getUserProfile();
    const date = new Date().toLocaleString();

    // console.log("[reportService] Received testDetails:", testDetails);

    let detailedBreakdown = "";
    if (testDetails.questions && testDetails.questions.length > 0) {
      // console.log("[reportService] Generating detailed breakdown for", testDetails.questions.length, "questions");
      detailedBreakdown =
        "\n\nDetailed Question Analysis:\n-----------------------------\n";
      testDetails.questions.forEach((q, i) => {
        const payment = q.isCorrect ? "✅ " : "❌ ";
        detailedBreakdown +=
          `Q${i + 1}: ${q.text}\n` +
          `   Status: ${payment}\n` +
          `   Your Answer: ${q.userAnswer || "Not Answered"}\n` +
          `   Correct Answer: ${q.correctAnswer}\n\n`;
      });
    } else {
      console.warn("[reportService] No questions provided via testDetails!");
      detailedBreakdown = "\n\n(Detailed question analysis not available)\n";
    }

    const message =
      `Test Completion Report\n` +
      `=====================\n` +
      `Student Name: ${studentName}\n` +
      `Date & Time: ${date}\n` +
      `Subject: ${testDetails.subject}\n` +
      `Score: ${testDetails.score}/${testDetails.total} (${testDetails.percentage}%)\n` +
      `Rank: #1 (Class Rank)\n` + // Placeholder as requested
      `Time Taken: ${testDetails.timeTaken || "N/A"}\n\n` +
      (testDetails.weakTopics.length > 0
        ? `Areas for Improvement:\n- ${testDetails.weakTopics.join("\n- ")}\n`
        : `Great job! No incorrect answers.\n`) +
      detailedBreakdown +
      `\nKeep practicing on StudySync!`;

    // Send to Parent
    if (profile?.parentEmail) {
      await reportService.sendEmail(
        profile.parentEmail,
        "Parent",
        `Test Result: ${testDetails.subject} - ${studentName}`,
        message,
        {
          score: testDetails.score,
          total_questions: testDetails.total,
          percentage: testDetails.percentage + "%",
          rank: "#1 (Class Rank)",
          test_date: date,
          time_taken: testDetails.timeTaken || "N/A",
          detailed_report: detailedBreakdown,
        },
      );
    }

    // Send to Student
    if (profile?.email) {
      await reportService.sendEmail(
        profile.email,
        studentName,
        `Your Test Result: ${testDetails.subject}`,
        message,
        {
          score: testDetails.score,
          total_questions: testDetails.total,
          percentage: testDetails.percentage + "%",
          rank: "#1 (Class Rank)",
          test_date: date,
          time_taken: testDetails.timeTaken || "N/A",
          detailed_report: detailedBreakdown,
        },
      );
    }
  },
};
