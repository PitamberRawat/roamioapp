import mongoose from 'mongoose';

const journalEntrySchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    clientId: { type: String, required: true },
    payload: { type: mongoose.Schema.Types.Mixed, required: true },
    updatedAt: { type: Date, required: true, default: Date.now },
    deletedAt: { type: Date, default: null }
  },
  { timestamps: true }
);

journalEntrySchema.index({ userId: 1, clientId: 1 }, { unique: true });

export const JournalEntry = mongoose.model('JournalEntry', journalEntrySchema);
