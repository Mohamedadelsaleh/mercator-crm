import { Box, Flex, HStack, Text } from '@chakra-ui/react';
import { getDb } from '@/lib/db';
import type { Account, Deal } from '@/lib/types';
import { compactMoney } from '@/lib/format';
import { PageHead, Panel } from '@/components/ui';
import { PipelineBoard, type BoardDeal } from '@/components/pipeline-board';

export const dynamic = 'force-dynamic';

export default async function DealsPage() {
  const db = await getDb();
  const [deals, accounts, reps] = await Promise.all([
    db.collection<Deal>('deals').find({}).sort({ amount: -1 }).toArray(),
    db.collection<Account>('accounts').find({}).toArray(),
    db.collection<{ _id: string; name: string }>('reps').find({}).toArray(),
  ]);

  const accountById = new Map(accounts.map((a) => [a._id, a.name]));
  const repById = new Map(reps.map((r) => [r._id, r.name]));

  const board: BoardDeal[] = deals.map((d) => ({
    id: d._id,
    name: d.name,
    account: accountById.get(d.accountId) ?? 'Unknown account',
    owner: repById.get(d.ownerId) ?? '',
    stage: d.stage,
    amount: d.amount,
    probability: d.probability,
    expectedCloseAt: new Date(d.expectedCloseAt).toISOString(),
  }));

  const open = board.filter((d) => !['won', 'lost'].includes(d.stage));
  const openValue = open.reduce((s, d) => s + d.amount, 0);
  const wonValue = board.filter((d) => d.stage === 'won').reduce((s, d) => s + d.amount, 0);

  return (
    <Box>
      <PageHead eyebrow="Pipeline" title="Deals by stage">
        <HStack spacing={4}>
          <Box>
            <Text fontSize="9.5px" letterSpacing="0.14em" textTransform="uppercase" color="mist.500">
              open
            </Text>
            <Text fontSize="13px" fontFamily="mono" color="mist.100">
              {compactMoney(openValue)}
            </Text>
          </Box>
          <Box>
            <Text fontSize="9.5px" letterSpacing="0.14em" textTransform="uppercase" color="mist.500">
              won
            </Text>
            <Text fontSize="13px" fontFamily="mono" color="lime.400">
              {compactMoney(wonValue)}
            </Text>
          </Box>
        </HStack>
      </PageHead>

      <Flex mb={2.5} justify="space-between" align="baseline" px={1}>
        <Text fontSize="10px" letterSpacing="0.14em" textTransform="uppercase" color="mist.500">
          all {board.length} deals · {open.length} open · each column shows its top 7 by value
        </Text>
        <Text fontSize="10px" color="mist.500" fontFamily="mono">
          same scope as the overview funnel
        </Text>
      </Flex>

      <Panel p={4}>
        <PipelineBoard deals={board} />
      </Panel>

      <Text mt={3} fontSize="10.5px" color="mist.500">
        Moving a deal writes the new stage, its probability and the close date to MongoDB, then revalidates the board and the overview.
      </Text>
    </Box>
  );
}
