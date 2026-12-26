-- The accounting records outlive the account
ALTER TABLE "Payment" DROP CONSTRAINT "Payment_userId_fkey";
ALTER TABLE "Payment" ALTER COLUMN "userId" DROP NOT NULL;
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- These tokens were stored in clear: GitHub is authorized again at the next push
UPDATE "Account" SET "access_token" = NULL, "refresh_token" = NULL, "id_token" = NULL, "expires_at" = NULL, "scope" = NULL;

-- Content left by the bots already deleted
UPDATE "Job" SET "prompt" = '', "options" = NULL, "result" = NULL, "progress" = NULL
WHERE "botId" IS NULL AND ("status" = 'done' OR "type" = 'modify');
