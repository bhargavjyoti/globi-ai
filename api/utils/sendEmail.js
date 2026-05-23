import nodemailer from 'nodemailer';

/**
 * Custom email sender helper using Nodemailer configured for Brevo SMTP.
 * @param {Object} options - Sending options (email, subject, html, text)
 */
export const sendEmail = async (options) => {
  const transporter = nodemailer.createTransport({
    host: 'smtp-relay.brevo.com',
    port: 587,
    secure: false, // true for 465, false for other ports
    auth: {
      user: process.env.BREVO_EMAIL,
      pass: process.env.BREVO_SMTP_KEY,
    },
  });

  const mailOptions = {
    from: `"GlobiAI Travel" <${process.env.BREVO_SENDER || process.env.BREVO_EMAIL}>`,
    to: options.email,
    subject: options.subject,
    text: options.text,
    html: options.html,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log(`Email sent successfully: ${info.messageId}`);
    return info;
  } catch (error) {
    console.error(`Error sending email: ${error.message}`);
    throw new Error('Failed to send verification email. Please try again.');
  }
};

/**
 * Send OTP Verification Email for Account Activation
 */
export const sendVerificationOtpEmail = async (email, name, otp) => {
  const htmlContent = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Welcome to GlobiAI</title>
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Geist:wght@400;500;700;800&family=Geist+Mono:wght@700&display=swap');
          body {
            font-family: 'Geist', 'Inter', -apple-system, BlinkMacSystemFont, Arial, sans-serif;
            background-color: #fafafa;
            margin: 0;
            padding: 0;
            -webkit-font-smoothing: antialiased;
          }
          .email-card {
            max-width: 520px;
            min-height: 520px;
            margin: 60px auto;
            background-color: #ffffff;
            border: 1px solid #f4f4f5;
            border-radius: 32px;
            padding: 60px 48px;
            box-shadow: 0 20px 40px rgba(0, 0, 0, 0.02);
            box-sizing: border-box;
          }
          .top-bar {
            height: 6px;
            background: linear-gradient(90deg, #ff803e 0%, #f59e0b 100%);
            margin: -60px -48px 48px -48px;
            border-radius: 32px 32px 0 0;
          }
          .brand-title {
            font-size: 26px;
            font-weight: 800;
            color: #18181b;
            letter-spacing: -0.8px;
            line-height: 1.2;
          }
          .brand-tagline {
            font-size: 10px;
            font-weight: 700;
            color: #a1a1aa;
            text-transform: uppercase;
            letter-spacing: 2.5px;
            margin-top: 8px;
          }
          .welcome-title {
            font-size: 22px;
            color: #18181b;
            font-weight: 800;
            text-align: center;
            margin-top: 0;
            margin-bottom: 16px;
            letter-spacing: -0.4px;
          }
          .welcome-text {
            font-size: 14px;
            color: #4b5563;
            line-height: 1.7;
            text-align: center;
            margin-top: 0;
            margin-bottom: 36px;
          }
          .otp-container {
            text-align: center;
            margin: 40px 0;
          }
          .otp-box {
            display: inline-block;
            font-family: 'Geist Mono', 'Courier New', Courier, monospace;
            font-size: 40px;
            font-weight: 800;
            letter-spacing: 8px;
            color: #ff803e;
            background-color: #fff8f4;
            padding: 20px 36px;
            border-radius: 20px;
            border: 1px solid #fee2d5;
            text-shadow: 0 1px 1px rgba(255, 128, 62, 0.03);
            user-select: all;
            -webkit-user-select: all;
            -moz-user-select: all;
            -ms-user-select: all;
            cursor: pointer;
          }
          .otp-tip {
            font-size: 11px;
            color: #a1a1aa;
            margin-top: 14px;
            font-weight: 500;
          }
          .footer-section {
            border-top: 1px solid #f4f4f5;
            margin-top: 48px;
            padding-top: 32px;
            text-align: center;
          }
          .footer-text {
            font-size: 11px;
            color: #a1a1aa;
            line-height: 1.8;
            margin: 0;
          }
        </style>
      </head>
      <body>
        <div style="background-color: #fafafa; padding: 40px 20px;">
          <div class="email-card">
            <!-- Gradient Top Border -->
            <div class="top-bar"></div>
            
            <!-- Branding Header -->
            <div style="text-align: center; margin-bottom: 48px;">
              <div class="brand-title">
                Globi<span style="color: #ff803e;">AI</span>
              </div>
              <div class="brand-tagline">
                AI That Travels With You
              </div>
            </div>

            <!-- Card Body Content -->
            <h2 class="welcome-title">Welcome to the Voyage!</h2>
            
            <p class="welcome-text">
              Hi <strong>${name}</strong>,<br/>
              Thank you for registering with GlobiAI. To verify your email address and activate your smart travel portal, please use the 6-digit One-Time Password (OTP) below:
            </p>
            
            <!-- Dynamic Highlightable OTP -->
            <div class="otp-container">
              <div class="otp-box" title="Click once to copy code">
                ${otp}
              </div>
              <div class="otp-tip">
                💡 Tip: Click once to highlight & copy the code
              </div>
            </div>
            
            <p style="font-size: 12px; color: #9ca3af; line-height: 1.6; text-align: center; margin-bottom: 0;">
              This verification code is active for <strong>10 minutes</strong>.<br/>
              If you did not initiate this registration, you can safely ignore this email.
            </p>
            
            <!-- Footer -->
            <div class="footer-section">
              <p class="footer-text">
                GlobiAI Travel Assistant &copy; ${new Date().getFullYear()}<br/>
                Chart and synthesize your dream itineraries automatically.<br/>
                <span style="color: #ff803e; font-weight: 600;">AI That Travels With You</span>
              </p>
            </div>
          </div>
        </div>
      </body>
    </html>
  `;

  return await sendEmail({
    email,
    subject: `${otp} is your GlobiAI Verification Code`,
    text: `Your GlobiAI verification code is ${otp}. It will expire in 10 minutes.`,
    html: htmlContent,
  });
};

/**
 * Send OTP Verification Email for Password Reset
 */
export const sendResetOtpEmail = async (email, name, otp) => {
  const htmlContent = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Reset Your GlobiAI Password</title>
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Geist:wght@400;500;700;800&family=Geist+Mono:wght@700&display=swap');
          body {
            font-family: 'Geist', 'Inter', -apple-system, BlinkMacSystemFont, Arial, sans-serif;
            background-color: #fafafa;
            margin: 0;
            padding: 0;
            -webkit-font-smoothing: antialiased;
          }
          .email-card {
            max-width: 520px;
            min-height: 520px;
            margin: 60px auto;
            background-color: #ffffff;
            border: 1px solid #f4f4f5;
            border-radius: 32px;
            padding: 60px 48px;
            box-shadow: 0 20px 40px rgba(0, 0, 0, 0.02);
            box-sizing: border-box;
          }
          .top-bar {
            height: 6px;
            background: linear-gradient(90deg, #ff803e 0%, #f59e0b 100%);
            margin: -60px -48px 48px -48px;
            border-radius: 32px 32px 0 0;
          }
          .brand-title {
            font-size: 26px;
            font-weight: 800;
            color: #18181b;
            letter-spacing: -0.8px;
            line-height: 1.2;
          }
          .brand-tagline {
            font-size: 10px;
            font-weight: 700;
            color: #a1a1aa;
            text-transform: uppercase;
            letter-spacing: 2.5px;
            margin-top: 8px;
          }
          .welcome-title {
            font-size: 22px;
            color: #18181b;
            font-weight: 800;
            text-align: center;
            margin-top: 0;
            margin-bottom: 16px;
            letter-spacing: -0.4px;
          }
          .welcome-text {
            font-size: 14px;
            color: #4b5563;
            line-height: 1.7;
            text-align: center;
            margin-top: 0;
            margin-bottom: 36px;
          }
          .otp-container {
            text-align: center;
            margin: 40px 0;
          }
          .otp-box {
            display: inline-block;
            font-family: 'Geist Mono', 'Courier New', Courier, monospace;
            font-size: 40px;
            font-weight: 800;
            letter-spacing: 8px;
            color: #ff803e;
            background-color: #fff8f4;
            padding: 20px 36px;
            border-radius: 20px;
            border: 1px solid #fee2d5;
            text-shadow: 0 1px 1px rgba(255, 128, 62, 0.03);
            user-select: all;
            -webkit-user-select: all;
            -moz-user-select: all;
            -ms-user-select: all;
            cursor: pointer;
          }
          .otp-tip {
            font-size: 11px;
            color: #a1a1aa;
            margin-top: 14px;
            font-weight: 500;
          }
          .footer-section {
            border-top: 1px solid #f4f4f5;
            margin-top: 48px;
            padding-top: 32px;
            text-align: center;
          }
          .footer-text {
            font-size: 11px;
            color: #a1a1aa;
            line-height: 1.8;
            margin: 0;
          }
        </style>
      </head>
      <body>
        <div style="background-color: #fafafa; padding: 40px 20px;">
          <div class="email-card">
            <!-- Gradient Top Border -->
            <div class="top-bar"></div>
            
            <!-- Branding Header -->
            <div style="text-align: center; margin-bottom: 48px;">
              <div class="brand-title">
                Globi<span style="color: #ff803e;">AI</span>
              </div>
              <div class="brand-tagline">
                AI That Travels With You
              </div>
            </div>

            <!-- Card Body Content -->
            <h2 class="welcome-title">Reset Your Password</h2>
            
            <p class="welcome-text">
              Hi <strong>${name}</strong>,<br/>
              We received a request to change your password. To authorize this reset and choose a new password, please use the 6-digit One-Time Password (OTP) below:
            </p>
            
            <!-- Dynamic Highlightable OTP -->
            <div class="otp-container">
              <div class="otp-box" title="Click once to copy code">
                ${otp}
              </div>
              <div class="otp-tip">
                💡 Tip: Click once to highlight & copy the code
              </div>
            </div>
            
            <p style="font-size: 12px; color: #9ca3af; line-height: 1.6; text-align: center; margin-bottom: 0;">
              This reset code is active for <strong>10 minutes</strong>.<br/>
              If you did not request a password reset, please change your password or contact support.
            </p>
            
            <!-- Footer -->
            <div class="footer-section">
              <p class="footer-text">
                GlobiAI Travel Assistant &copy; ${new Date().getFullYear()}<br/>
                Chart and synthesize your dream itineraries automatically.<br/>
                <span style="color: #ff803e; font-weight: 600;">AI That Travels With You</span>
              </p>
            </div>
          </div>
        </div>
      </body>
    </html>
  `;

  return await sendEmail({
    email,
    subject: `${otp} is your GlobiAI Password Reset Code`,
    text: `Your GlobiAI password reset code is ${otp}. It will expire in 10 minutes.`,
    html: htmlContent,
  });
};
