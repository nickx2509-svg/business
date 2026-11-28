import { ok, AuthError } from "../../../../../lib/auth/auth.errors";
import { api, readBody } from "../../../../../lib/auth/auth.http";
import { gate } from "../../../../../lib/auth/gate";

import {
  dismissConversation,
  undoDismissConversation,
} from "../../../../../lib/inbox/inbox.service";

type Ctx = {
  params: Promise<{ id: string }>;
};

type Body = {
  action?: unknown;
  seq?: unknown;
  dismissedSeq?: unknown;
  previousSeq?: unknown;
};

export const PATCH = api<Ctx>(async (req, ctx) => {
  const me = await gate(req);

  const { id } = await ctx.params;

  const body = (await readBody(req)) as Body | null;

  switch (body?.action) {
    case "dismiss":
      return ok(
        await dismissConversation(
          me,
          id,
          body.seq
        )
      );

    case "restore":
      return ok(
        await undoDismissConversation(
          me,
          id,
          body.dismissedSeq,
          body.previousSeq
        )
      );

    default:
      throw new AuthError(
        400,
        "VALIDATION_ERROR",
        "Invalid inbox action."
      );
  }
});