# 🎉 Email Alerts Setup Complete!

Your Data Scorecard application is now configured to send email alerts to **jessica@procogia.com**

---

## ✅ What's Been Configured

### Email Settings
- **Recipient:** jessica@procogia.com
- **Alert Triggers:** RED (Critical) and YELLOW (Warning)
- **Email Provider:** Microsoft 365/ProCogia SMTP

### Files Updated
- ✅ `config.yaml` - jessica@procogia.com added as recipient
- ✅ `.env` - Email user set to jessica@procogia.com
- ✅ Email alert module created with professional HTML templates
- ✅ Integration with scorecard engine complete

---

## 🔑 NEXT STEP: Add Your App Password

**You need to add your ProCogia email app password to `.env` file**

### Quick Steps:

1. **Get Your App Password:**
   - Go to: https://account.microsoft.com/security
   - Sign in with: **jessica@procogia.com**
   - Enable **Two-Step Verification** (if not already enabled)
   - Create **App Password** named "Data Scorecard"
   - Copy the 16-character password (looks like: `abcd efgh ijkl mnop`)

2. **Update `.env` File:**
   ```bash
   # Open: .env file
   # Replace this line:
   EMAIL_PASSWORD=your-app-password-here

   # With your actual app password (remove spaces):
   EMAIL_PASSWORD=abcdefghijklmnop
   ```

3. **Restart Server:**
   ```bash
   # Kill current server (Ctrl+C in terminal)
   npm start
   ```

4. **Test Email Alerts:**
   ```bash
   curl -X POST http://localhost:3000/api/scorecards/run
   ```

   **Check your inbox!** You should receive an email within 5-10 seconds.

---

## 📧 What You'll Receive

### Email Subject Examples:
```
🔴 Data Quality Alert: 3 Checks Failed (83.8%)
⚠️ Data Quality Alert: 1 Check Failed (88.0%)
✅ Data Quality Report: All Checks Passed (97.5%)
```

### Email Content:
- **Professional HTML design** with ProCogia branding capability
- **Overall quality score** with color-coded status
- **Summary statistics** (passed/failed counts)
- **Detailed check results** with failure reasons
- **Direct link** to full report API
- **Timestamp and run details**

---

## 🛠️ Configuration Files

### `config.yaml` (Already Updated)
```yaml
alerts:
  email:
    enabled: true
    recipients:
      - jessica@procogia.com  # ✅ Your email added
    triggers:
      - status: RED      # Critical alerts
      - status: YELLOW   # Warning alerts
```

### `.env` (Needs App Password)
```env
EMAIL_USER=jessica@procogia.com        # ✅ Already set
EMAIL_PASSWORD=your-app-password-here  # ⚠️ YOU NEED TO ADD THIS
PORT=3000
```

---

## 🚨 Important Notes

### Security:
- **NEVER** commit `.env` file to git (already in `.gitignore`)
- **NEVER** use your regular ProCogia password
- **ALWAYS** use an app-specific password
- If working with a team, each person needs their own app password

### ProCogia Email:
- Since you're using `@procogia.com`, this is likely a **Microsoft 365** corporate account
- You **must** have **Two-Step Verification** enabled
- You may need to contact ProCogia IT if app passwords are disabled
- Alternative: Use a personal Outlook account for testing

---

## 🔧 Troubleshooting

### ❌ "App Passwords" Option Not Available

**This is common with corporate accounts.**

**Solutions:**
1. Contact ProCogia IT support to enable app passwords
2. Use a personal Outlook/Gmail account for testing:
   - Update `EMAIL_USER` in `.env`
   - Update recipient in `config.yaml`
3. Ask IT to whitelist the Data Scorecard app

### ❌ "Authentication Failed"

**Causes:**
- Wrong app password
- Two-step verification not enabled
- Corporate policy blocking app passwords

**Solutions:**
1. Regenerate app password
2. Verify two-step verification is ON
3. Contact ProCogia IT

### ❌ No Email Received

**Check:**
1. Is server showing: `[info]: Email alert sent to jessica@procogia.com`?
2. Check spam/junk folder
3. Verify status matches triggers (RED or YELLOW)
4. Check console for email errors

---

## 📚 Full Documentation

- **`EMAIL_SETUP.md`** - Complete setup guide with screenshots
- **`QUICKSTART.md`** - General usage guide
- **`README.md`** - Full application documentation

---

## ✅ Testing Checklist

Before going live, test these scenarios:

- [ ] Server starts without errors
- [ ] Email service initialized log appears
- [ ] Run scorecard check completes
- [ ] Email sent log appears in console
- [ ] Email received in inbox (check spam)
- [ ] Email HTML renders correctly
- [ ] Links in email work
- [ ] Try with RED status (critical)
- [ ] Try with YELLOW status (warning)

---

## 🎯 Current Status

### Completed:
✅ Email alert system built
✅ Outlook/Microsoft 365 support added
✅ Professional HTML email templates created
✅ jessica@procogia.com configured as recipient
✅ Integration with scorecard engine complete
✅ Documentation created

### Pending:
⚠️ **ADD APP PASSWORD TO `.env` FILE**
⚠️ Restart server after adding password
⚠️ Test email delivery

---

## 🚀 Once App Password Added

Your application will automatically:
1. ✅ Send email when checks fail (RED status)
2. ✅ Send email for warnings (YELLOW status)
3. ✅ Include detailed failure analysis
4. ✅ Provide direct links to reports
5. ✅ Log all email activity to console

---

## 💡 Next Steps After Testing

1. **Add More Recipients** (Optional):
   ```yaml
   recipients:
     - jessica@procogia.com
     - teammate@procogia.com
     - manager@procogia.com
   ```

2. **Adjust Triggers** (Optional):
   ```yaml
   triggers:
     - status: RED  # Only critical (remove YELLOW)
   ```

3. **Customize Email Template** (Advanced):
   - Edit `src/alerts/email.js`
   - Add ProCogia branding/logo
   - Customize subject lines

4. **Schedule Automated Checks** (Optional):
   - Use cron jobs for daily reports
   - Integrate with CI/CD pipelines

---

## 📞 Need Help?

1. Check `EMAIL_SETUP.md` for detailed instructions
2. Review console logs for errors
3. Contact ProCogia IT for corporate email issues
4. Test with personal email as alternative

---

## 🎊 You're Almost Done!

Just add your app password to `.env` and restart the server.
Then run a test check and watch your inbox! 📧

**Questions?** Check the documentation files or review the console logs.
