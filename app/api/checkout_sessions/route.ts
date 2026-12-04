import { NextResponse } from "next/server"
import { APP_URL } from "@/lib/constants"
import { getSession } from "@/lib/core/server"
import { DUMMY_SERVICES, platformFee } from "@/app/payment/dummy-data"
import { getStripe } from "@/lib/stripe"

export async function POST(request: Request) {
  const userSession = await getSession()
  if (!userSession?.user) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401 }
    )
  }
  if (userSession.user.isBlocked) {
    return NextResponse.json({ error: "Account blocked." }, { status: 403 })
  }

  try {
    const formData = await request.formData()
    const serviceId = formData.get("serviceId")
    if (typeof serviceId !== "string" || !serviceId.trim()) {
      return NextResponse.json({ error: "A service is required." }, { status: 400 })
    }

    const service = DUMMY_SERVICES.find((item) => item.id === serviceId)
    if (!service || !service.isActive || service.status !== "approved") {
      return NextResponse.json({ error: "Service not found." }, { status: 404 })
    }

    const serviceAmount = Math.round(service.price * 100)
    const feeAmount = Math.round(
      platformFee(serviceAmount / 100) * 100
    )
    const totalAmount = serviceAmount + feeAmount
    if (
      !Number.isSafeInteger(serviceAmount) ||
      serviceAmount <= 0 ||
      !Number.isSafeInteger(feeAmount) ||
      feeAmount < 0 ||
      !Number.isSafeInteger(totalAmount)
    ) {
      return NextResponse.json({ error: "Service price is invalid." }, { status: 400 })
    }

    const origin = new URL(APP_URL).origin
    const session = await getStripe().checkout.sessions.create({
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: service.serviceName,
              description: `Includes a $${(feeAmount / 100).toFixed(2)} platform fee.`,
            },
            unit_amount: totalAmount,
          },
          quantity: 1,
        },
      ],
      mode: "payment",
      customer_email: userSession.user.email,
      success_url: `${origin}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/payment/cancel`,
      integration_identifier: "wedding_web_007",
    })
    if (!session.url) {
      throw new Error("Stripe did not return a checkout URL.")
    }
    return NextResponse.redirect(session.url, 303)
  } catch (err) {
    console.error("[checkout] Failed to create Stripe Checkout session:", err)
    return NextResponse.json(
      { error: "Unable to start checkout. Please try again." },
      { status: 500 }
    )
  }
}