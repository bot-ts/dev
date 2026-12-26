-- CreateTable
CREATE TABLE "AssistantUsage" (
    "day" TEXT NOT NULL,
    "visitor" TEXT NOT NULL,
    "count" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "AssistantUsage_pkey" PRIMARY KEY ("day","visitor")
);
