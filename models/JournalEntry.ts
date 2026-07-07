
import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const journalEntrySchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    date: {
      type: String,
      required: true,
      match: /^\d{4}-\d{2}-\d{2}$/,
    },
    title: {
      type: String,
      default: "",
      trim: true,
    },
    content: {
      type: String,
      default: "",
    },
  },
  { timestamps: true },
);

journalEntrySchema.index({ userId: 1, date: 1 }, { unique: true });

export type JournalEntryDocument = InferSchemaType<typeof journalEntrySchema> & {
  _id: mongoose.Types.ObjectId;
};

export const JournalEntry: Model<JournalEntryDocument> =
  mongoose.models.JournalEntry ??
  mongoose.model<JournalEntryDocument>("JournalEntry", journalEntrySchema);
