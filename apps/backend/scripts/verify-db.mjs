import { PrismaClient } from '@prisma/client';
import assert from 'node:assert/strict';
const db = new PrismaClient();
async function mustReject(sql, expectedCode) {
  const rollback = new Error('Constraint did not reject operation; rolling back');
  let rejected = false;
  try {
    await db.$transaction(async tx => {
      await tx.$executeRawUnsafe(sql);
      throw rollback;
    });
  } catch (error) {
    if (error === rollback) throw error;
    if (error.code !== 'P2010' || String(error.meta?.code) !== expectedCode) throw error;
    rejected = true;
  }
  assert.ok(rejected);
}
try {
  const count = await db.inventoryNight.count();
  assert.ok(count >= 720, 'Expected seeded room nights');
  await mustReject('INSERT INTO "InventoryNight" ("roomId", "stayDate") SELECT "roomId", "stayDate" FROM "InventoryNight" LIMIT 1', '23505');
  const available = await db.inventoryNight.count({where:{status:'AVAILABLE'}});
  assert.ok(available > 0, 'Expected available synthetic inventory');
  await mustReject(`UPDATE "InventoryNight" SET status='HELD' WHERE ("roomId", "stayDate") IN (SELECT "roomId", "stayDate" FROM "InventoryNight" WHERE status='AVAILABLE' LIMIT 1)`, '23514');
  console.log('Database checks passed: seeded inventory, unique room/date, invalid hold state rejected.');
} finally { await db.$disconnect(); }
