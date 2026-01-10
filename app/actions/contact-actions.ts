"use server"

import { Resend } from "resend"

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
    // Validate Resend API key
    const resendApiKey = process.env.RESEND_API_KEY

    if (!resendApiKey) {
      console.error("Missing RESEND_API_KEY environment variable")
      throw new Error("Email service is not configured. Please contact support.")
    }

    // Initialize Resend
    const resend = new Resend(resendApiKey)

    // Format the interest field to be more readable
    const formattedInterest = formatInterest(formData.interest)

    // Send email using Resend
    const { data, error } = await resend.emails.send({
      from: "Aentic Contact Form <noreply@aentic.ai>",
      to: "kobo@aentic.ai",
      subject: `New Contact Form Submission: ${formattedInterest}`,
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
      text: `
New Contact Form Submission

Name: ${formData.name}
Company: ${formData.company}
Email: ${formData.email}
Interest: ${formattedInterest}
Message: ${formData.message || "No message provided"}
Subscribe to updates: ${formData.subscribe ? "Yes" : "No"}
      `,
    })

    if (error) {
      console.error("Resend API error:", error)
      throw new Error(error.message || "Failed to send email")
    }

    console.log("Email sent successfully via Resend:", data?.id)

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
      if (error.message.includes("not configured")) {
        throw new Error(error.message) // Pass through our custom message
      } else if (error.message.includes("API key")) {
        throw new Error("Email service authentication failed. Please contact support.")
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
