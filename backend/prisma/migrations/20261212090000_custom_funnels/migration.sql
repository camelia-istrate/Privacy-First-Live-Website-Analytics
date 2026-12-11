-- CreateTable
CREATE TABLE "Funnel" (
    "id" UUID NOT NULL,
    "websiteId" TEXT NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Funnel_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FunnelStep" (
    "funnelId" UUID NOT NULL,
    "position" INTEGER NOT NULL,
    "eventType" "EventType" NOT NULL,

    CONSTRAINT "FunnelStep_pkey" PRIMARY KEY ("funnelId", "position")
);

-- CreateIndex
CREATE INDEX "Funnel_websiteId_createdAt_idx" ON "Funnel"("websiteId", "createdAt");

-- AddForeignKey
ALTER TABLE "Funnel" ADD CONSTRAINT "Funnel_websiteId_fkey" FOREIGN KEY ("websiteId") REFERENCES "Website"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FunnelStep" ADD CONSTRAINT "FunnelStep_funnelId_fkey" FOREIGN KEY ("funnelId") REFERENCES "Funnel"("id") ON DELETE CASCADE ON UPDATE CASCADE;
