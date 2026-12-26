import { requireSession, route } from "@/lib/api"
import { withdrawalReceipt } from "@/lib/billing/withdrawal"
import { AppError } from "@/lib/errors"
import { prisma } from "@/lib/prisma"

export const GET = route(
  async (request, { params }: { params: Promise<{ id: string }> }) => {
    const { userId } = await requireSession(request)
    const { id } = await params
    const payment = await prisma.payment.findFirst({
      where: { id, userId },
      include: { withdrawal: true },
    })

    if (!payment?.withdrawal) throw new AppError(404, "Order not found")

    const { text } = withdrawalReceipt({
      ...payment,
      withdrawal: payment.withdrawal,
    })

    return new Response(text, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Content-Disposition": `attachment; filename="bot-ts-withdrawal-${id}.txt"`,
        "Cache-Control": "no-store",
      },
    })
  },
)
