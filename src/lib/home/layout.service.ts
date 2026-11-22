
import { widgetsFor } from "../../components/home/home.widgets";
import homeLayoutModel from "../../model/homeLayout.model";
import { AuthError } from "../auth/auth.errors";
import connectDB from "../db";
import { Role } from "./home.service";

type Me = {
  userId: string;
  companyId: string;
  role: Role;
};

const ids = (r: Role) => widgetsFor(r).map((w) => w.id);

export async function getLayout(me: Me) {
  await connectDB();

  const d = await homeLayoutModel
    .findOne({
      companyId: me.companyId,
      userId: me.userId,
    })
    .lean<{ order: string[]; hidden: string[] }>();

  const allowed = ids(me.role);

  return {
    order: (d?.order ?? []).filter((i) => allowed.includes(i)),
    hidden: (d?.hidden ?? []).filter((i) => allowed.includes(i)),
    custom: !!d,
  };
}

/* Only widgets this role may see are accepted. */
export async function saveLayout(
  me: Me,
  b: Record<string, unknown>
) {
  await connectDB();

  const allowed = ids(me.role);

  const clean = (v: unknown) => {
    if (!Array.isArray(v) || v.length > 40) {
      throw new AuthError(
        400,
        "VALIDATION_ERROR",
        "Invalid layout."
      );
    }

    const out = Array.from(
      new Set(
        v.filter((x): x is string => typeof x === "string")
      )
    );

    if (out.some((i) => !allowed.includes(i))) {
      throw new AuthError(
        400,
        "VALIDATION_ERROR",
        "Invalid layout."
      );
    }

    return out;
  };

  const order = clean(b.order);
  const hidden = clean(b.hidden ?? []);

  await homeLayoutModel.updateOne(
    {
      companyId: me.companyId,
      userId: me.userId,
    },
    {
      $set: { order, hidden },
    },
    {
      upsert: true,
    }
  );

  return { saved: true };
}

export async function resetLayout(me: Me) {
  await connectDB();

  await homeLayoutModel.deleteOne({
    companyId: me.companyId,
    userId: me.userId,
  });

  return { reset: true };
}
