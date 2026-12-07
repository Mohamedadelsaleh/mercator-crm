'use server';

import { revalidatePath } from 'next/cache';
import { ObjectId } from 'mongodb';
import { getDb } from '@/lib/db';

const STAGES = ['discovery', 'evaluation', 'proposal', 'negotiation', 'won', 'lost'];

export async function moveDeal(dealId: string, stage: string) {
  if (!STAGES.includes(stage)) return { ok: false as const, error: 'Unknown stage' };
  const db = await getDb();
  const probability =
    stage === 'won'
      ? 1
      : stage === 'lost'
        ? 0
        : stage === 'negotiation'
          ? 0.75
          : stage === 'proposal'
            ? 0.5
            : stage === 'evaluation'
              ? 0.3
              : 0.15;

  const res = await db.collection<{ _id: string }>('deals').updateOne(
    { _id: dealId },
    {
      $set: {
        stage,
        probability,
        closedAt: stage === 'won' || stage === 'lost' ? new Date() : null,
      },
    }
  );

  revalidatePath('/deals');
  revalidatePath('/');
  revalidatePath('/reports');
  return { ok: res.matchedCount === 1 };
}

export async function logNote(contactId: string, summary: string) {
  const text = summary.trim();
  if (text.length < 3) return { ok: false as const, error: 'Write a little more than that.' };

  const db = await getDb();
  const contact = await db.collection<{ _id: string; accountId: string; ownerId: string }>('contacts').findOne({ _id: contactId });
  if (!contact) return { ok: false as const, error: 'That contact is gone.' };

  const at = new Date();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  await db.collection<any>('activities').insertOne({
    _id: `act-${new ObjectId().toHexString()}`,
    contactId,
    accountId: contact.accountId,
    repId: contact.ownerId,
    kind: 'note',
    at,
    summary: text.slice(0, 240),
  });
  await db.collection<{ _id: string }>('contacts').updateOne({ _id: contactId }, { $set: { lastTouchAt: at } });

  revalidatePath(`/contacts/${contactId}`);
  revalidatePath('/contacts');
  revalidatePath('/');
  return { ok: true as const };
}
