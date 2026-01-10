"use server"

import { Resend } from "resend"

interface CancellationFormData {
  email: string
}

export async function sendCancellationRequest(formData: CancellationFormData) {
  try {
    // Validate Resend API key
    const resendApiKey = process.env.RESEND_API_KEY

    if (!resendApiKey) {
      console.error("Missing RESEND_API_KEY environment variable")
      throw new Error("Email service is not configured. Please contact support.")
    }

    // Initialize Resend
    const resend = new Resend(resendApiKey)

    // Send notification email to admin (kobo@aentic.ai)
    const { data: adminData, error: adminError } = await resend.emails.send({
      from: "Aentic Cancellation <noreply@aentic.ai>",
      to: "kobo@aentic.ai",
      subject: "Subscription Cancellation Request",
      html: `
<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
  <h2 style="color: #0e1631;">Subscription Cancellation Request</h2>
  <p>A customer has requested to cancel their subscription.</p>
  <hr style="border: 1px solid #eee; margin: 20px 0;">
  <p><strong>Customer Email:</strong> <a href="mailto:${formData.email}">${formData.email}</a></p>
  <hr style="border: 1px solid #eee; margin: 20px 0;">
  <p style="color: #666; font-size: 12px;">This email was sent from the Aentic cancellation page.</p>
</div>
      `,
      text: `
Subscription Cancellation Request

A customer has requested to cancel their subscription.

Customer Email: ${formData.email}

---
This email was sent from the Aentic cancellation page.
      `,
    })

    if (adminError) {
      console.error("Resend API error (admin email):", adminError)
      throw new Error(adminError.message || "Failed to send notification email")
    }

    console.log("Admin notification email sent successfully via Resend:", adminData?.id)

    // Send confirmation email to customer
    const { data: customerData, error: customerError } = await resend.emails.send({
      from: "Aentic <noreply@aentic.ai>",
      to: formData.email,
      subject: "Cancellation Request Received - Aentic",
      html: `
<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
  <h2 style="color: #0e1631;">Your Cancellation Request Has Been Received</h2>
  <p>Thank you for contacting us regarding your subscription cancellation.</p>
  <p>We have received your request and our team will process it shortly. You will receive a follow-up email confirming your cancellation within 1-2 business days.</p>
  <p>If you have any questions or concerns, please don't hesitate to reach out to us at <a href="mailto:kobo@aentic.ai">kobo@aentic.ai</a>.</p>
  <hr style="border: 1px solid #eee; margin: 20px 0;">
  <p style="color: #666; font-size: 14px;">
    Best regards,<br>
    The Aentic Team
  </p>
  <hr style="border: 1px solid #eee; margin: 20px 0;">
  <p style="color: #666; font-size: 12px;">This is an automated confirmation email. Please do not reply to this message.</p>
</div>
      `,
      text: `
Your Cancellation Request Has Been Received

Thank you for contacting us regarding your subscription cancellation.

We have received your request and our team will process it shortly. You will receive a follow-up email confirming your cancellation within 1-2 business days.

If you have any questions or concerns, please don't hesitate to reach out to us at kobo@aentic.ai.

---
Best regards,
The Aentic Team

---
This is an automated confirmation email. Please do not reply to this message.
      `,
    })

    if (customerError) {
      console.error("Resend API error (customer email):", customerError)
      // Don't throw here - admin was already notified
      // Just log the error and continue
      console.warn("Customer confirmation email failed, but admin was notified")
    } else {
      console.log("Customer confirmation email sent successfully via Resend:", customerData?.id)
    }

    return { success: true }
  } catch (error) {
    // Enhanced error logging for debugging
    console.error("Error processing cancellation request:", error)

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

    throw new Error("Failed to process cancellation request. Please try again or contact us at kobo@aentic.ai")
  }
}
