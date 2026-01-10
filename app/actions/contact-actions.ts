"use server"

import nodemailer from "nodemailer"

interface ContactFormData {
  name: string
  company: string
  email: string
  interest: string
  message: string
  subscribe: boolean
}

export async function sendContactEmail(formData: ContactFormData) {
  try {
    // Validate environment variables
    const smtpHost = process.env.SMTP_HOST
    const smtpPort = process.env.SMTP_PORT
    const smtpUser = process.env.SMTP_USER
    const smtpPassword = process.env.SMTP_PASSWORD

    if (!smtpHost || !smtpPort || !smtpUser || !smtpPassword) {
      console.error("Missing SMTP configuration:", {
        host: !!smtpHost,
        port: !!smtpPort,
        user: !!smtpUser,
        password: !!smtpPassword,
      })
      throw new Error("Email service is not configured. Please contact support.")
    }

    // Create a transporter using the SMTP credentials
    // For Gmail/Google Workspace, port 587 with STARTTLS is recommended
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: Number(smtpPort),
      secure: smtpPort === "465", // true for 465, false for other ports (587, 25)
      auth: {
        user: smtpUser,
        pass: smtpPassword,
      },
      // Additional options for better compatibility with Google Workspace
      tls: {
        // Don't fail on invalid certs (useful for development, remove in production if needed)
        rejectUnauthorized: true,
      },
    })

    // Format the interest field to be more readable
    const formattedInterest = formatInterest(formData.interest)

    // Create the email content
    const mailOptions = {
      from: `"Aentic Website" <${process.env.SMTP_USER}>`,
      to: "kobo@aentic.ai",
      subject: `New Contact Form Submission: ${formattedInterest}`,
      text: `
Name: ${formData.name}
Company: ${formData.company}
Email: ${formData.email}
Interest: ${formattedInterest}
Message: ${formData.message || "No message provided"}
Subscribe to updates: ${formData.subscribe ? "Yes" : "No"}
      `,
      html: `
<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
  <h2 style="color: #0e1631;">New Contact Form Submission</h2>
  <p><strong>Name:</strong> ${formData.name}</p>
  <p><strong>Company:</strong> ${formData.company}</p>
  <p><strong>Email:</strong> <a href="mailto:${formData.email}">${formData.email}</a></p>
  <p><strong>Interest:</strong> ${formattedInterest}</p>
  <p><strong>Message:</strong> ${formData.message ? formData.message.replace(/\n/g, "<br>") : "No message provided"}</p>
  <p><strong>Subscribe to updates:</strong> ${formData.subscribe ? "Yes" : "No"}</p>
  <hr style="border: 1px solid #eee; margin: 20px 0;">
  <p style="color: #666; font-size: 12px;">This email was sent from the Aentic website contact form.</p>
</div>
      `,
    }

    // Verify connection before sending (optional but helpful for debugging)
    await transporter.verify()

    // Send the email
    const info = await transporter.sendMail(mailOptions)

    console.log("Email sent successfully:", info.messageId)

    return { success: true }
  } catch (error) {
    // Enhanced error logging for debugging
    console.error("Error sending email:", error)

    if (error instanceof Error) {
      // Log specific error details
      console.error("Error details:", {
        message: error.message,
        name: error.name,
        stack: error.stack,
      })

      // Provide user-friendly error messages
      if (error.message.includes("Invalid login")) {
        throw new Error("Email authentication failed. Please contact support.")
      } else if (error.message.includes("connection")) {
        throw new Error("Unable to connect to email server. Please try again later.")
      } else if (error.message.includes("not configured")) {
        throw new Error(error.message) // Pass through our custom message
      }
    }

    throw new Error("Failed to send email. Please try again or contact us at info@aentic.ai")
  }
}

// Helper function to format the interest value
function formatInterest(interest: string): string {
  const interestMap: Record<string, string> = {
    "ai-consulting": "AI Consulting",
    "app-development": "Custom App Development",
    "workflow-automation": "Workflow Automation",
    "predictive-analytics": "Predictive Analytics",
    "personalized-experiences": "Personalized Experiences",
    nlp: "Natural Language Processing",
    "computer-vision": "Computer Vision",
    general: "General Inquiry",
  }

  return interestMap[interest] || interest
}
