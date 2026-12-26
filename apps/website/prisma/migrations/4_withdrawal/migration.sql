ALTER TABLE "Job" ADD COLUMN "consentAt" TIMESTAMP(3),
ADD COLUMN "retries" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN "locale" TEXT;

ALTER TABLE "Payment" ADD COLUMN "consentAt" TIMESTAMP(3),
ADD COLUMN "locale" TEXT,
ADD COLUMN "confirmedAt" TIMESTAMP(3),
ADD COLUMN "refundedAt" TIMESTAMP(3),
ADD COLUMN "refundedAmount" INTEGER;

CREATE TABLE "Withdrawal" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "paymentId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "locale" TEXT NOT NULL,
    "amount" INTEGER NOT NULL,
    "emailedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Withdrawal_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "Withdrawal_paymentId_key" ON "Withdrawal"("paymentId");
CREATE INDEX "Withdrawal_userId_idx" ON "Withdrawal"("userId");

ALTER TABLE "Withdrawal" ADD CONSTRAINT "Withdrawal_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Withdrawal" ADD CONSTRAINT "Withdrawal_paymentId_fkey" FOREIGN KEY ("paymentId") REFERENCES "Payment"("id") ON DELETE CASCADE ON UPDATE CASCADE;
