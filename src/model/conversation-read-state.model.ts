
import mongoose, { Schema, model, models } from "mongoose";

const ConversationReadStateSchema = new Schema(
  {
    companyId: {
      type: Schema.Types.ObjectId,
      ref: "Company",
      required: true,
    },

    conversationId: {
      type: Schema.Types.ObjectId,
      ref: "Conversation",
      required: true,
    },

    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Position of the latest message this user has read
    lastReadCursor: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

// One reading position per user per conversation
ConversationReadStateSchema.index(
  {
    companyId: 1,
    conversationId: 1,
    userId: 1,
  },
  { unique: true }
);

const ConversationReadState =
  models.ConversationReadState ||
  model(
    "ConversationReadState",
    ConversationReadStateSchema
  );

export default ConversationReadState;
