import { requireSession, route, textFile } from "@/lib/api"
import { orderConfirmation } from "@/lib/billing/confirmation"
import { AppError } from "@/lib/errors"
import { prisma } from "@/lib/prisma"

export const GET = route(
  async (request, { params }: { params: Promise<{ id: string }> }) => {
    const { userId } = await requireSession(request)
    const { id } = await params
    const payment = await prisma.payment.findFirst({ where: { id, userId } })

    if (!payment) throw new AppError(404, "Order not found")

    return textFile(`bot-ts-order-${id}.txt`, orderConfirmation(payment).text)
  },
)
