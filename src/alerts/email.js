import nodemailer from 'nodemailer';
import logger from './logger.js';

/**
 * Email alert service using Outlook/Microsoft 365
 */
class EmailAlertService {
  constructor() {
    this.transporter = null;
    this.initialized = false;
  }

  /**
   * Initialize email transporter with Outlook settings
   * @param {Object} config - Email configuration
   */
  async initialize(config) {
    if (!config || !config.enabled) {
      logger.info('Email alerts are disabled');
      return;
    }

    try {
      // Create Outlook/Microsoft 365 transporter
      this.transporter = nodemailer.createTransport({
        host: 'smtp-mail.outlook.com',  // Outlook SMTP server
        port: 587,                       // TLS port
        secure: false,                   // Use TLS
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASSWORD
        },
        tls: {
          ciphers: 'SSLv3',
          rejectUnauthorized: false
        }
      });

      // Verify connection
      await this.transporter.verify();
      this.initialized = true;
      logger.info(`Email service initialized: ${process.env.EMAIL_USER}`);
    } catch (error) {
      logger.error(`Failed to initialize email service: ${error.message}`);
      this.initialized = false;
    }
  }

  /**
   * Send alert email for failed checks
   * @param {Object} result - Scorecard run result
   * @param {Object} config - Email configuration
   */
  async sendAlert(result, config) {
    if (!this.initialized || !config.enabled) {
      return;
    }

    try {
      const { run_id, overall_score, status, checks } = result;

      // Determine if we should send based on triggers
      if (!this.shouldSendAlert(status, config.triggers)) {
        logger.info(`Email alert skipped for ${status} status`);
        return;
      }

      // Get failed checks
      const failedChecks = checks.filter(c => !c.passed);

      // Build email content
      const subject = this.buildSubject(overall_score, status, failedChecks.length);
      const htmlBody = this.buildHtmlBody(result, failedChecks);
      const textBody = this.buildTextBody(result, failedChecks);

      // Send email to all recipients
      for (const recipient of config.recipients) {
        await this.transporter.sendMail({
          from: `"Data Scorecard" <${process.env.EMAIL_USER}>`,
          to: recipient,
          subject: subject,
          text: textBody,
          html: htmlBody
        });

        logger.info(`Email alert sent to ${recipient} for run ${run_id}`);
      }
    } catch (error) {
      logger.error(`Failed to send email alert: ${error.message}`);
    }
  }

  /**
   * Check if alert should be sent based on triggers
   */
  shouldSendAlert(status, triggers) {
    if (!triggers || triggers.length === 0) {
      return true; // Send for all statuses if no triggers specified
    }
    return triggers.some(t => t.status === status);
  }

  /**
   * Build email subject line
   */
  buildSubject(score, status, failedCount) {
    const emoji = status === 'RED' ? '🔴' : status === 'YELLOW' ? '⚠️' : '✅';

    if (failedCount === 0) {
      return `${emoji} Data Quality Report: All Checks Passed (${score}%)`;
    }

    return `${emoji} Data Quality Alert: ${failedCount} Check${failedCount > 1 ? 's' : ''} Failed (${score}%)`;
  }

  /**
   * Build HTML email body
   */
  buildHtmlBody(result, failedChecks) {
    const { run_id, overall_score, status, checks, timestamp, duration_ms } = result;
    const statusColor = status === 'RED' ? '#DC2626' : status === 'YELLOW' ? '#D97706' : '#059669';
    const statusEmoji = status === 'RED' ? '🔴' : status === 'YELLOW' ? '⚠️' : '✅';

    return `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif; color: #334155; line-height: 1.6; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: linear-gradient(135deg, #0F172A 0%, #1E293B 100%); color: white; padding: 30px; border-radius: 8px 8px 0 0; }
    .header h1 { margin: 0; font-size: 24px; }
    .status-badge { display: inline-block; padding: 8px 16px; background: ${statusColor}; color: white; border-radius: 6px; margin-top: 10px; font-weight: 600; }
    .content { background: #ffffff; padding: 30px; border: 1px solid #E2E8F0; border-top: none; }
    .score-section { background: #F8FAFC; padding: 20px; border-radius: 8px; margin: 20px 0; text-align: center; }
    .score-number { font-size: 48px; font-weight: 300; color: ${statusColor}; margin: 10px 0; }
    .check-item { background: white; border: 1px solid #E2E8F0; padding: 15px; margin: 10px 0; border-radius: 6px; }
    .check-failed { border-left: 4px solid #DC2626; }
    .check-warning { border-left: 4px solid #D97706; }
    .check-passed { border-left: 4px solid #059669; }
    .check-name { font-weight: 600; color: #0F172A; margin-bottom: 8px; }
    .check-details { font-size: 14px; color: #64748B; }
    .stats { display: flex; justify-content: space-around; margin: 20px 0; }
    .stat { text-align: center; }
    .stat-value { font-size: 32px; font-weight: 600; color: #0F172A; }
    .stat-label { font-size: 12px; color: #64748B; text-transform: uppercase; letter-spacing: 0.5px; }
    .footer { background: #F8FAFC; padding: 20px; text-align: center; font-size: 12px; color: #94A3B8; border-radius: 0 0 8px 8px; }
    .button { display: inline-block; background: #0EA5E9; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 10px 0; font-weight: 600; }
    .divider { border-top: 1px solid #E2E8F0; margin: 20px 0; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>${statusEmoji} Data Quality Alert</h1>
      <div class="status-badge">${status}</div>
    </div>

    <div class="content">
      <div class="score-section">
        <div style="color: #64748B; font-size: 14px; text-transform: uppercase; letter-spacing: 1px;">Overall Quality Score</div>
        <div class="score-number">${overall_score}%</div>
        <div style="color: #64748B;">Run #${run_id.replace('run_', '')}</div>
      </div>

      <div class="stats">
        <div class="stat">
          <div class="stat-value">${checks.length}</div>
          <div class="stat-label">Total Checks</div>
        </div>
        <div class="stat">
          <div class="stat-value" style="color: #059669;">${checks.filter(c => c.passed).length}</div>
          <div class="stat-label">Passed</div>
        </div>
        <div class="stat">
          <div class="stat-value" style="color: #DC2626;">${failedChecks.length}</div>
          <div class="stat-label">Failed</div>
        </div>
      </div>

      ${failedChecks.length > 0 ? `
      <div class="divider"></div>
      <h2 style="color: #0F172A; font-size: 18px;">Issues Requiring Attention</h2>
      ${failedChecks.map(check => `
        <div class="check-item ${check.score < 85 ? 'check-failed' : 'check-warning'}">
          <div class="check-name">${check.score < 85 ? '🔴' : '⚠️'} ${check.name}</div>
          <div class="check-details">
            <strong>Score:</strong> ${check.score}% (Threshold: ${check.details.threshold}%)<br>
            <strong>Source:</strong> ${check.source} - Field: ${check.field}<br>
            <strong>Invalid Records:</strong> ${check.details.invalid_records} of ${check.details.total_records}
            ${check.description ? `<br><strong>Description:</strong> ${check.description}` : ''}
          </div>
        </div>
      `).join('')}
      ` : `
      <div class="divider"></div>
      <div style="text-align: center; padding: 20px; color: #059669;">
        <h2 style="margin: 0;">✅ All Checks Passed!</h2>
        <p>All data quality checks are within acceptable thresholds.</p>
      </div>
      `}

      <div class="divider"></div>
      <div style="text-align: center;">
        <a href="http://localhost:3000/api/scorecards/${run_id}" class="button">View Full Report</a>
      </div>

      <div style="margin-top: 20px; padding: 15px; background: #F8FAFC; border-radius: 6px; font-size: 12px; color: #64748B;">
        <strong>Run Details:</strong><br>
        Timestamp: ${new Date(timestamp).toLocaleString()}<br>
        Duration: ${duration_ms}ms<br>
        Run ID: ${run_id}
      </div>
    </div>

    <div class="footer">
      Data Scorecard MVP - Automated Quality Monitoring<br>
      This is an automated alert. Do not reply to this email.
    </div>
  </div>
</body>
</html>
    `;
  }

  /**
   * Build plain text email body
   */
  buildTextBody(result, failedChecks) {
    const { run_id, overall_score, status, checks, timestamp, duration_ms } = result;

    let text = `
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  DATA QUALITY ALERT
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Status: ${status === 'RED' ? '🔴 CRITICAL' : status === 'YELLOW' ? '⚠️ WARNING' : '✅ GOOD'}
Overall Score: ${overall_score}%

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

SUMMARY:
• Total Checks: ${checks.length}
• Passed: ${checks.filter(c => c.passed).length}
• Failed: ${failedChecks.length}

`;

    if (failedChecks.length > 0) {
      text += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\nISSUES REQUIRING ATTENTION:\n\n`;

      failedChecks.forEach((check, index) => {
        text += `${index + 1}. ${check.name}\n`;
        text += `   Score: ${check.score}% (Need: ${check.details.threshold}%)\n`;
        text += `   Source: ${check.source} - Field: ${check.field}\n`;
        text += `   Invalid: ${check.details.invalid_records} of ${check.details.total_records} records\n`;
        if (check.description) {
          text += `   Info: ${check.description}\n`;
        }
        text += `\n`;
      });
    } else {
      text += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n✅ All checks passed! All data quality checks are within acceptable thresholds.\n\n`;
    }

    text += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

VIEW DETAILS:
http://localhost:3000/api/scorecards/${run_id}

RUN INFORMATION:
• Timestamp: ${new Date(timestamp).toLocaleString()}
• Duration: ${duration_ms}ms
• Run ID: ${run_id}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Data Scorecard MVP - Automated Quality Monitoring
`;

    return text;
  }
}

// Create singleton instance
const emailService = new EmailAlertService();

export default emailService;
