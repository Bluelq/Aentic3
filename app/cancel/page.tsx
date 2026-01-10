"use client"

import type React from "react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { sendCancellationRequest } from "@/app/actions/cancellation-actions"
import { CheckCircle2, Loader2 } from "lucide-react"

export default function CancelPage() {
  const [formData, setFormData] = useState({
    email: "",
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setError(null)

    try {
      // Validate required fields
      if (!formData.email) {
        throw new Error("Please enter your email address")
      }

      // Basic email validation
      if (!/^\S+@\S+\.\S+$/.test(formData.email)) {
        throw new Error("Please enter a valid email address")
      }

      await sendCancellationRequest(formData)
      setIsSubmitted(true)
      // Reset form
      setFormData({
        email: "",
      })
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message)
      } else {
        setError("There was an error processing your request. Please try again.")
      }
      console.error("Form submission error:", err)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-white dark:bg-black">
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-2xl mx-auto">
          {isSubmitted ? (
            <div className="text-center py-8">
              <div className="flex justify-center mb-4">
                <CheckCircle2 className="h-16 w-16 text-green-500" />
              </div>
              <h1 className="text-3xl font-bold mb-4 text-black dark:text-white">Request Received</h1>
              <p className="text-lg text-black dark:text-white mb-4">
                Thank you for submitting your cancellation request.
              </p>
              <p className="text-black dark:text-white mb-6">
                We've sent a confirmation email to <strong>{formData.email || "your email address"}</strong>. Our team
                will process your request and send you a follow-up message confirming your cancellation within 1-2
                business days.
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-8">
                If you have any questions, please contact us at{" "}
                <a href="mailto:kobo@aentic.ai" className="text-blue-600 dark:text-blue-400 hover:underline">
                  kobo@aentic.ai
                </a>
              </p>
              <Button
                onClick={() => {
                  setIsSubmitted(false)
                  setFormData({ email: "" })
                }}
                className="bg-black dark:bg-white text-white dark:text-black hover:bg-black/80 dark:hover:bg-white/80"
              >
                Submit Another Request
              </Button>
            </div>
          ) : (
            <>
              <div className="mb-8 text-center">
                <h1 className="text-4xl font-bold mb-4 text-black dark:text-white">Cancel Your Subscription</h1>
                <p className="text-lg text-gray-600 dark:text-gray-400">
                  We're sorry to see you go. Please enter your email address to submit a cancellation request.
                </p>
              </div>

              <div className="bg-gray-50 dark:bg-gray-900 p-8 rounded-lg shadow-lg">
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-base">
                      Email Address
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="Enter your email address"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      required
                      className="bg-white dark:bg-gray-800 text-base py-6"
                    />
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Please use the email address associated with your subscription.
                    </p>
                  </div>

                  {error && (
                    <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-md p-4">
                      <p className="text-red-600 dark:text-red-400 text-sm">{error}</p>
                    </div>
                  )}

                  <Button type="submit" className="w-full cta-button text-lg py-6" disabled={isSubmitting}>
                    {isSubmitting ? (
                      <>
                        <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Processing Request...
                      </>
                    ) : (
                      "Submit Cancellation Request"
                    )}
                  </Button>
                </form>

                <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
                  <h3 className="text-lg font-semibold mb-2 text-black dark:text-white">What happens next?</h3>
                  <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                    <li className="flex items-start">
                      <span className="mr-2">1.</span>
                      <span>You'll receive an automated confirmation email acknowledging your request</span>
                    </li>
                    <li className="flex items-start">
                      <span className="mr-2">2.</span>
                      <span>Our team will review and process your cancellation request</span>
                    </li>
                    <li className="flex items-start">
                      <span className="mr-2">3.</span>
                      <span>
                        You'll receive a follow-up email within 1-2 business days confirming your subscription
                        cancellation
                      </span>
                    </li>
                  </ul>
                </div>
              </div>

              <div className="mt-8 text-center">
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Need help or have questions?{" "}
                  <a href="/contact" className="text-blue-600 dark:text-blue-400 hover:underline">
                    Contact our support team
                  </a>
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
