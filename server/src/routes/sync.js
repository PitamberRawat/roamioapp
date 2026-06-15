import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { Trip } from '../models/Trip.js';
import { JournalEntry } from '../models/JournalEntry.js';
import { BudgetItem } from '../models/BudgetItem.js';

const router = Router();

async function upsertMany(Model, userId, items) {
  const results = [];
  for (const item of items) {
    const clientId = String(item.clientId || item.id || '');
    if (!clientId) continue;

    const incomingUpdatedAt = new Date(item.updatedAt || Date.now());
    const existing = await Model.findOne({ userId, clientId });

    if (existing && existing.updatedAt > incomingUpdatedAt) {
      results.push({ clientId, status: 'skipped', reason: 'server_newer' });
      continue;
    }

    const deletedAt = item.deletedAt ? new Date(item.deletedAt) : null;
    const payload = item.payload ?? item;

    await Model.findOneAndUpdate(
      { userId, clientId },
      { userId, clientId, payload, updatedAt: incomingUpdatedAt, deletedAt },
      { upsert: true, new: true }
    );
    results.push({ clientId, status: 'saved' });
  }
  return results;
}

router.post('/push', requireAuth, async (req, res, next) => {
  try {
    const userId = req.user._id;
    const body = req.body || {};

    const tripResults = await upsertMany(Trip, userId, body.trips || []);
    const journalResults = await upsertMany(JournalEntry, userId, body.journalEntries || []);
    const budgetResults = await upsertMany(BudgetItem, userId, body.budgetItems || []);

    res.json({
      ok: true,
      syncedAt: new Date().toISOString(),
      results: { trips: tripResults, journalEntries: journalResults, budgetItems: budgetResults }
    });
  } catch (err) {
    next(err);
  }
});

router.get('/pull', requireAuth, async (req, res, next) => {
  try {
    const userId = req.user._id;
    const since = new Date(Number(req.query.since) || 0);

    const [trips, journalEntries, budgetItems] = await Promise.all([
      Trip.find({ userId, updatedAt: { $gt: since } }).lean(),
      JournalEntry.find({ userId, updatedAt: { $gt: since } }).lean(),
      BudgetItem.find({ userId, updatedAt: { $gt: since } }).lean()
    ]);

    const mapDoc = (doc) => ({
      clientId: doc.clientId,
      payload: doc.payload,
      updatedAt: doc.updatedAt.toISOString(),
      deletedAt: doc.deletedAt ? doc.deletedAt.toISOString() : null
    });

    res.json({
      syncedAt: new Date().toISOString(),
      trips: trips.map(mapDoc),
      journalEntries: journalEntries.map(mapDoc),
      budgetItems: budgetItems.map(mapDoc)
    });
  } catch (err) {
    next(err);
  }
});

export default router;
