import { Box, Flex, Grid, HStack, SimpleGrid, Text, VStack } from '@chakra-ui/react';
import { getDb } from '@/lib/db';
import type { Deal } from '@/lib/types';
import { compactMoney } from '@/lib/format';
import { PageHead, Panel, SectionHead } from '@/components/ui';
import { ActivityHeatmap } from '@/components/charts';

export const dynamic = 'force-dynamic';

type Rep = { _id: string; name: string; initials: string; role: string; quota: number; region: string };

export default async function TeamPage() {
  const db = await getDb();
  const now = new Date();
  const yearAgo = new Date(now.getTime() - 363 * 86_400_000);
  const quarterStart = new Date(Date.UTC(now.getUTCFullYear(), Math.floor(now.getUTCMonth() / 3) * 3, 1));

  const [reps, deals, activities] = await Promise.all([
    db.collection<Rep>('reps').find({}).toArray(),
    db.collection<Deal>('deals').find({}).toArray(),
    db.collection<{ repId: string; at: Date }>('activities').find({ at: { $gte: yearAgo } }).toArray(),
  ]);

  const days = Array.from({ length: 364 }).map((_, i) => {
    const d = new Date(now.getTime() - (363 - i) * 86_400_000);
    const key = d.toISOString().slice(0, 10);
    return { date: key, count: activities.filter((a) => new Date(a.at).toISOString().slice(0, 10) === key).length };
  });

  return (
    <Box>
      <PageHead eyebrow="Team" title="Who carries the number">
        <Text fontSize="10.5px" color="mist.500" fontFamily="mono">
          {reps.length} people · {compactMoney(reps.reduce((s, r) => s + r.quota, 0))} total quota
        </Text>
      </PageHead>

      <SimpleGrid columns={{ base: 1, md: 2, xl: 3 }} spacing={3} mb={3}>
        {reps.map((rep) => {
          const won = deals.filter((d) => d.ownerId === rep._id && d.stage === 'won' && d.closedAt && new Date(d.closedAt) >= quarterStart);
          const wonValue = won.reduce((s, d) => s + d.amount, 0);
          const open = deals.filter((d) => d.ownerId === rep._id && !['won', 'lost'].includes(d.stage));
          const touches = activities.filter((a) => a.repId === rep._id).length;
          const attainment = rep.quota ? wonValue / rep.quota : 0;
          return (
            <Panel key={rep._id} p={4}>
              <Flex justify="space-between" align="flex-start">
                <HStack spacing={3}>
                  <Flex w="32px" h="32px" borderRadius="full" bg="ink.750" align="center" justify="center" fontSize="10px" fontWeight={700} color="lime.400">
                    {rep.initials}
                  </Flex>
                  <Box>
                    <Text fontSize="13px" color="mist.100" fontWeight={500}>
                      {rep.name}
                    </Text>
                    <Text fontSize="10px" color="mist.500">
                      {rep.role} · {rep.region}
                    </Text>
                  </Box>
                </HStack>
                <Text fontSize="10px" fontFamily="mono" color={attainment >= 1 ? 'lime.400' : 'mist.400'}>
                  {Math.round(attainment * 100)}%
                </Text>
              </Flex>

              <Box mt={3.5} h="5px" bg="ink.800" borderRadius="full" overflow="hidden">
                <Box h="100%" w={`${Math.min(attainment * 100, 100)}%`} bg={attainment >= 1 ? 'lime.400' : 'lime.600'} />
              </Box>

              <Flex mt={3} justify="space-between">
                <VStack align="flex-start" spacing={0.5}>
                  <Text fontSize="9.5px" letterSpacing="0.12em" textTransform="uppercase" color="mist.500">
                    won
                  </Text>
                  <Text fontSize="12px" fontFamily="mono" color="mist.100">
                    {compactMoney(wonValue)}
                  </Text>
                </VStack>
                <VStack align="flex-start" spacing={0.5}>
                  <Text fontSize="9.5px" letterSpacing="0.12em" textTransform="uppercase" color="mist.500">
                    open
                  </Text>
                  <Text fontSize="12px" fontFamily="mono" color="mist.100">
                    {compactMoney(open.reduce((s, d) => s + d.amount, 0))}
                  </Text>
                </VStack>
                <VStack align="flex-start" spacing={0.5}>
                  <Text fontSize="9.5px" letterSpacing="0.12em" textTransform="uppercase" color="mist.500">
                    touches
                  </Text>
                  <Text fontSize="12px" fontFamily="mono" color="mist.100">
                    {touches}
                  </Text>
                </VStack>
              </Flex>
            </Panel>
          );
        })}
      </SimpleGrid>

      <Panel>
        <SectionHead title="Team activity" hint="all reps, 52 weeks" />
        <ActivityHeatmap days={days} />
      </Panel>
    </Box>
  );
}
