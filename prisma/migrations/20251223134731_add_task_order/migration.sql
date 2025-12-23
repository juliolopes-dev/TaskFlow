-- AlterTable
ALTER TABLE "tasks" ADD COLUMN     "order" INTEGER NOT NULL DEFAULT 0;

-- CreateIndex
CREATE INDEX "tasks_projectId_order_idx" ON "tasks"("projectId", "order");
