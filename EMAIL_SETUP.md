# Email Alerts Setup Guide - Outlook/Microsoft 365

Complete guide to setting up email alerts using your Outlook email address.

---

## Quick Setup (5 Minutes)

### Step 1: Get Your App Password

**IMPORTANT:** You need an **App Password**, NOT your regular Outlook password!

#### For Outlook/Microsoft 365 Accounts:

1. **Go to Microsoft Account Security**
   - Visit: https://account.microsoft.com/security
   - Sign in with your Outlook account

2. **Navigate to Security Settings**
   - Click on **"Security"** tab
   - Scroll to **"Advanced security options"**

3. **Enable Two-Step Verification** (if not already enabled)
   - Click **"Two-step verification"**
   - Turn it **ON**
   - Follow the setup wizard (you'll need your phone)

4. **Create App Password**
   - Go back to Security page
   - Click **"App passwords"**
   - Click **"Create a new app password"**
   - Give it a name: **"Data Scorecard"**
   - **Copy the generated password** (16 characters, looks like: `abcd efgh ijkl mnop`)

---

### Step 2: Configure Your Application

1. **Open the `.env` file** in your project root:
   ```bash
   # Located at: AI Training - Data Scorecard/.env
   ```

2. **Add your credentials:**
   ```env
   # Your Outlook email address
   EMAIL_USER=your-email@outlook.com

   # The app password you just created (remove spaces)
   EMAIL_PASSWORD=abcdefghijklmnop

   PORT=3000
   ```

   **Example:**
   ```env
   EMAIL_USER=john.smith@outlook.com
   EMAIL_PASSWORD=xyzw1234abcd5678
   PORT=3000
   ```

---

### Step 3: Configure Recipients

1. **Open `config.yaml`**

2. **Update the recipients list:**
   ```yaml
   alerts:
     email:
       enabled: true
       recipients:
         - your-email@outlook.com      # Your email
         - colleague@company.com        # Add more recipients
         - manager@company.com
       triggers:
         - status: RED      # Critical alerts
         - status: YELLOW   # Warning alerts
   ```

---

### Step 4: Test Email Alerts

1. **Start the server:**
   ```bash
   npm start
   ```

2. **Run a scorecard check:**
   ```bash
   curl -X POST http://localhost:3000/api/scorecards/run
   ```

3. **Check your email!**
   - You should receive an email within 5-10 seconds
   - Check spam folder if you don't see it

---

## Troubleshooting

### ❌ "Authentication Failed" Error

**Problem:** Wrong email or app password

**Solution:**
1. Double-check your email address in `.env`
2. Verify you're using the **app password**, not your regular password
3. Make sure there are no spaces in the app password
4. Regenerate a new app password if needed

---

### ❌ "Connection Timeout" Error

**Problem:** Network or firewall blocking SMTP

**Solution:**
1. Check your internet connection
2. Disable VPN temporarily
3. Check if your firewall blocks port 587
4. Try from a different network

---

### ❌ "Email service not initialized"

**Problem:** Configuration not loaded or email disabled

**Solution:**
1. Verify `config.yaml` has `enabled: true`
2. Check `.env` file exists and has credentials
3. Restart the server
4. Check server logs for initialization errors

---

### ❌ Emails not being sent

**Problem:** Triggers not matching or email disabled

**Solution:**
1. Check if your scorecard status matches triggers in `config.yaml`
2. Verify `enabled: true` in config
3. Check console logs for email sending status
4. Try running with `status: GREEN` trigger to test

---

### ❌ "App Passwords" option not available

**Problem:** Two-step verification not enabled or work/school account restrictions

**Solution:**
1. Enable two-step verification first
2. Wait 15 minutes after enabling
3. If using work/school account, contact IT admin
4. Use personal Outlook account instead

---

## Email Alert Configuration Options

### Basic Configuration
```yaml
alerts:
  email:
    enabled: true
    recipients:
      - email@outlook.com
    triggers:
      - status: RED
```

### Multiple Recipients
```yaml
alerts:
  email:
    enabled: true
    recipients:
      - data-team@company.com
      - ops-lead@company.com
      - manager@company.com
    triggers:
      - status: RED
      - status: YELLOW
```

### Critical Only
```yaml
alerts:
  email:
    enabled: true
    recipients:
      - oncall@company.com
    triggers:
      - status: RED  # Only send for critical issues
```

### All Statuses (Including Success)
```yaml
alerts:
  email:
    enabled: true
    recipients:
      - reports@company.com
    triggers:
      - status: RED
      - status: YELLOW
      - status: GREEN  # Send for all statuses
```

### Disable Emails Temporarily
```yaml
alerts:
  email:
    enabled: false  # Set to false to disable
    recipients:
      - email@outlook.com
    triggers:
      - status: RED
```

---

## What You'll Receive

### Sample Email Alert (RED Status)

**Subject:**
```
🔴 Data Quality Alert: 3 Checks Failed (83.8%)
```

**Email Content:**
- Professional HTML email with your branding
- Overall score with color-coded status
- Summary statistics (passed/failed counts)
- Detailed breakdown of failed checks
- Record counts and failure reasons
- Direct link to full report
- Timestamp and run details

### Sample Email Alert (GREEN Status)

**Subject:**
```
✅ Data Quality Report: All Checks Passed (97.5%)
```

**Email Content:**
- Success message
- Overall score
- Confirmation that all checks passed
- Link to full report

---

## Security Best Practices

### ✅ DO:
- Use app-specific passwords (never your main password)
- Store credentials in `.env` file (never commit to git)
- Add `.env` to `.gitignore`
- Rotate app passwords every 90 days
- Use different app passwords for different applications

### ❌ DON'T:
- Never commit `.env` file to version control
- Never share your app password
- Don't use your main Outlook password
- Don't hardcode credentials in code
- Don't email your credentials

---

## Alternative Email Providers

### Gmail
1. Use **App Password** from Google Account settings
2. SMTP: `smtp.gmail.com`
3. Port: `587`
4. TLS: `true`

**Update in `src/alerts/email.js`:**
```javascript
host: 'smtp.gmail.com',  // Change from outlook
```

### Other Providers
- **Yahoo:** `smtp.mail.yahoo.com:587`
- **Office 365:** `smtp.office365.com:587`
- **Custom SMTP:** Update host/port in `email.js`

---

## Testing Your Setup

### Test 1: Verify Configuration
```bash
# Check if .env file exists
cat .env

# Should show:
# EMAIL_USER=your-email@outlook.com
# EMAIL_PASSWORD=your-app-password
```

### Test 2: Check Server Initialization
```bash
npm start

# Look for this log:
# [2025-10-23 09:36:23] info: Email service initialized: your-email@outlook.com
```

### Test 3: Run Assessment
```bash
curl -X POST http://localhost:3000/api/scorecards/run

# Check console for:
# [2025-10-23 09:36:40] info: Email alert sent to your-email@outlook.com
```

### Test 4: Check Email
- Open Outlook
- Look for email from yourself
- Check spam folder if not in inbox

---

## Email Delivery Times

- **Local/Fast Internet:** 2-5 seconds
- **Slow Internet:** 10-30 seconds
- **First Time:** May take up to 1 minute

---

## Need Help?

### Common Issues Checklist:
- [ ] Two-step verification enabled?
- [ ] App password created (not regular password)?
- [ ] `.env` file has correct credentials?
- [ ] No spaces in app password?
- [ ] `config.yaml` has `enabled: true`?
- [ ] Recipients list not empty?
- [ ] Trigger matches scorecard status?
- [ ] Server restarted after changes?

### Still Not Working?

1. Check server console logs for errors
2. Verify email settings in `config.yaml`
3. Test with a different email address
4. Try generating a new app password
5. Check your internet/firewall settings

---

## Advanced Configuration

### Custom Email Templates

Edit `src/alerts/email.js` to customize:
- HTML email design
- Subject line format
- Email content
- Branding/logo

### Schedule Email Reports

Combine with cron jobs for scheduled reports:
```bash
# Run daily at 8 AM and send report
0 8 * * * curl -X POST http://localhost:3000/api/scorecards/run
```

### Multiple Email Configurations

Create different alert profiles for different teams:
```yaml
alerts:
  email_critical:
    enabled: true
    recipients: [oncall@company.com]
    triggers: [{status: RED}]

  email_daily:
    enabled: true
    recipients: [team@company.com]
    triggers: [{status: RED}, {status: YELLOW}, {status: GREEN}]
```

---

## Success! 🎉

Once configured, you'll automatically receive professional email alerts whenever data quality issues are detected!

**Questions?** Check the main `README.md` or `QUICKSTART.md` files.
