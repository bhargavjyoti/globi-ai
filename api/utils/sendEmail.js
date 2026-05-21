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
    <div style="font-family: 'Inter', Helvetica, Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 12px; background-color: #ffffff;">
      <h2 style="text-align: center; color: #3b82f6; font-size: 24px; font-weight: 700; margin-bottom: 24px;">Welcome to GlobiAI!</h2>
      <p style="font-size: 16px; color: #334155; line-height: 1.6;">Hi <strong>${name}</strong>,</p>
      <p style="font-size: 16px; color: #334155; line-height: 1.6;">Thank you for registering with GlobiAI. To complete your signup and verify your account, please use the following 6-digit One-Time Password (OTP):</p>
      
      <div style="text-align: center; margin: 30px 0;">
        <span style="display: inline-block; font-size: 32px; font-weight: 800; letter-spacing: 6px; color: #1e3a8a; background-color: #eff6ff; padding: 12px 30px; border-radius: 8px; border: 1px dashed #bfdbfe;">
          ${otp}
        </span>
      </div>
      
      <p style="font-size: 14px; color: #64748b; line-height: 1.6; text-align: center;">This OTP is valid for <strong>10 minutes</strong>. If you did not request this, you can safely ignore this email.</p>
      
      <hr style="border: 0; border-top: 1px solid #f1f5f9; margin: 30px 0;" />
      
      <p style="font-size: 12px; color: #94a3b8; text-align: center;">
        GlobiAI Travel Assistant &copy; ${new Date().getFullYear()}<br/>
        Plan your dream itineraries powered by AI.
      </p>
    </div>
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
    <div style="font-family: 'Inter', Helvetica, Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 12px; background-color: #ffffff;">
      <h2 style="text-align: center; color: #ef4444; font-size: 24px; font-weight: 700; margin-bottom: 24px;">Reset Your GlobiAI Password</h2>
      <p style="font-size: 16px; color: #334155; line-height: 1.6;">Hi <strong>${name}</strong>,</p>
      <p style="font-size: 16px; color: #334155; line-height: 1.6;">We received a request to reset your GlobiAI password. Please use the following 6-digit One-Time Password (OTP) to proceed with resetting your password:</p>
      
      <div style="text-align: center; margin: 30px 0;">
        <span style="display: inline-block; font-size: 32px; font-weight: 800; letter-spacing: 6px; color: #991b1b; background-color: #fef2f2; padding: 12px 30px; border-radius: 8px; border: 1px dashed #fca5a5;">
          ${otp}
        </span>
      </div>
      
      <p style="font-size: 14px; color: #64748b; line-height: 1.6; text-align: center;">This OTP is valid for <strong>10 minutes</strong>. If you did not make this request, please change your password immediately or contact support.</p>
      
      <hr style="border: 0; border-top: 1px solid #f1f5f9; margin: 30px 0;" />
      
      <p style="font-size: 12px; color: #94a3b8; text-align: center;">
        GlobiAI Travel Assistant &copy; ${new Date().getFullYear()}<br/>
        Plan your dream itineraries powered by AI.
      </p>
    </div>
  `;

  return await sendEmail({
    email,
    subject: `${otp} is your GlobiAI Password Reset Code`,
    text: `Your GlobiAI password reset code is ${otp}. It will expire in 10 minutes.`,
    html: htmlContent,
  });
};
