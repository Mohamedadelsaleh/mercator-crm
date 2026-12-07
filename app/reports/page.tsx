import { Box, Flex, Grid, GridItem, HStack, Table, Tbody, Td, Th, Thead, Tr, Text, VStack } from '@chakra-ui/react';
import { getDb } from '@/lib/db';
import type { Deal } from '@/lib/types';
import { compactMoney, pct } from '@/lib/format';
import { PageHead, Panel, SectionHead } from '@/components/ui';
import { SourceBars } from '@/components/charts';

export const dynamic = 'force-dynamic';

export default async function ReportsPage() {
  const db = await getDb();
  const now = new Date();
  const quarterStartMonth = Math.floor(now.getUTCMonth() / 3) * 3;
  const quarterStart = new Date(Date.UTC(now.getUTCFullYear(), quarterStartMonth, 1));
  const yearAgo = new Date(now.getTime() - 364 * 86_400_000);

  const [reps, deals, activities] = await Promise.all([
    db.collection<{ _id: string; name: string; initials: string; quota: number; region: string; role: string }>('reps').find({}).toArray(),
    db.collection<Deal>('deals').find({}).toArray(),
    db.collection<{ repId: string; at: Date }>('activities').find({ at: { $gte: yearAgo } }).toArray(),
  ]);

  const leaderboard = reps
    .map((rep) => {
      const won = deals.filter((d) => d.ownerId === rep._id && d.stage === 'won' && d.closedAt && new Date(d.closedAt) >= quarterStart);
      const open = deals.filter((d) => d.ownerId === rep._id && !['won', 'lost'].includes(d.stage));
      const touches = activities.filter((a) => a.repId === rep._id).length;
      return {
        ...rep,
        wonValue: won.reduce((s, d) => s + d.amount, 0),
        wonCount: won.length,
        openValue: open.reduce((s, d) => s + d.amount, 0),
        touches,
        attainment: rep.quota > 0 ? won.reduce((s, d) => s + d.amount, 0) / rep.quota : 0,
      };
    })
    .sort((a, b) => b.wonValue - a.wonValue);

  const sources = ['outbound', 'inbound', 'partner', 'event', 'referral'].map((source) => {
    const rows = deals.filter((d) => d.source === source);
    const won = rows.filter((d) => d.stage === 'won');
    const lost = rows.filter((d) => d.stage === 'lost');
    return {
      source,
      deals: rows.length,
      won: won.length,
      closed: won.length + lost.length,
      winRate: won.length + lost.length > 0 ? won.length / (won.length + lost.length) : 0,
      avg: rows.length ? rows.reduce((s, d) => s + d.amount, 0) / rows.length : 0,
    };
  });

  const createdByMonth: { label: string; value: number }[] = [];
  for (let i = 11; i >= 0; i--) {
    const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
    const end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i + 1, 1));
    const rows = deals.filter((d) => new Date(d.createdAt) >= start && new Date(d.createdAt) < end);
    createdByMonth.push({
      label: start.toLocaleString('en-US', { month: 'short', timeZone: 'UTC' }),
      value: rows.length,
    });
  }

  const stageCounts = ['discovery', 'evaluation', 'proposal', 'negotiation', 'won', 'lost'].map((stage) => ({
    stage,
    count: deals.filter((d) => d.stage === stage).length,
    value: deals.filter((d) => d.stage === stage).reduce((s, d) => s + d.amount, 0),
  }));

  const totalWon = deals.filter((d) => d.stage === 'won').reduce((s, d) => s + d.amount, 0);
  const totalLost = deals.filter((d) => d.stage === 'lost').reduce((s, d) => s + d.amount, 0);

  return (
    <Box>
      <PageHead eyebrow="Reports" title="The numbers behind the pipeline">
        <Text fontSize="10.5px" color="mist.500" fontFamily="mono">
          {deals.length} deals · {activities.length} touches in 12 months
        </Text>
      </PageHead>

      <Grid templateColumns={{ base: '1fr', xl: '1.5fr 1fr' }} gap={3} mb={3}>
        <GridItem>
          <Panel h="100%">
            <SectionHead title="Rep attainment" hint="won this quarter vs quota" />
            <Box overflowX="auto">
              <Table size="sm" variant="unstyled" minW="560px">
                <Thead>
                  <Tr>
                    <Th pl={5}>Rep</Th>
                    <Th isNumeric>Won</Th>
                    <Th isNumeric>Quota</Th>
                    <Th>Attainment</Th>
                    <Th isNumeric>Open</Th>
                    <Th isNumeric pr={5}>Touches</Th>
                  </Tr>
                </Thead>
                <Tbody>
                  {leaderboard.map((r) => (
                    <Tr key={r._id}>
                      <Td pl={5}>
                        <HStack spacing={2}>
                          <Flex
                            w="22px"
                            h="22px"
                            borderRadius="full"
                            bg="ink.750"
                            align="center"
                            justify="center"
                            fontSize="8.5px"
                            fontWeight={700}
                            color="lime.400"
                          >
                            {r.initials}
                          </Flex>
                          <Box>
                            <Text fontSize="12px" color="mist.100">
                              {r.name}
                            </Text>
                            <Text fontSize="9.5px" color="mist.500">
                              {r.role} · {r.region}
                            </Text>
                          </Box>
                        </HStack>
                      </Td>
                      <Td isNumeric fontFamily="mono" fontSize="11.5px" color="mist.200">
                        {compactMoney(r.wonValue)}
                      </Td>
                      <Td isNumeric fontFamily="mono" fontSize="11.5px" color="mist.500">
                        {compactMoney(r.quota)}
                      </Td>
                      <Td>
                        <Box w="100px" h="5px" bg="ink.800" borderRadius="full" overflow="hidden">
                          <Box h="100%" w={`${Math.min(r.attainment * 100, 100)}%`} bg={r.attainment >= 1 ? 'lime.400' : 'lime.600'} />
                        </Box>
                        <Text fontSize="9.5px" fontFamily="mono" color="mist.500" mt={1}>
                          {Math.round(r.attainment * 100)}%
                        </Text>
                      </Td>
                      <Td isNumeric fontFamily="mono" fontSize="11.5px" color="mist.400">
                        {compactMoney(r.openValue)}
                      </Td>
                      <Td isNumeric pr={5} fontFamily="mono" fontSize="11.5px" color="mist.400">
                        {r.touches}
                      </Td>
                    </Tr>
                  ))}
                </Tbody>
              </Table>
            </Box>
          </Panel>
        </GridItem>

        <GridItem>
          <VStack align="stretch" spacing={3}>
            <Panel>
              <SectionHead title="Won vs lost" hint="all time, by value" />
              <VStack align="stretch" spacing={3} px={5} py={4}>
                <Flex justify="space-between">
                  <Text fontSize="10.5px" color="mist.500">
                    won
                  </Text>
                  <Text fontSize="12px" fontFamily="mono" color="lime.400">
                    {compactMoney(totalWon)}
                  </Text>
                </Flex>
                <Flex justify="space-between">
                  <Text fontSize="10.5px" color="mist.500">
                    lost
                  </Text>
                  <Text fontSize="12px" fontFamily="mono" color="coral.400">
                    {compactMoney(totalLost)}
                  </Text>
                </Flex>
                <Box h="8px" borderRadius="full" overflow="hidden" display="flex" bg="ink.800">
                  <Box
                    h="100%"
                    w={`${(totalWon / Math.max(totalWon + totalLost, 1)) * 100}%`}
                    bg="lime.400"
                  />
                  <Box h="100%" flex="1" bg="coral.500" />
                </Box>
                <Text fontSize="10px" color="mist.500">
                  win rate by value {pct(totalWon / Math.max(totalWon + totalLost, 1))}
                </Text>
              </VStack>
            </Panel>

            <Panel>
              <SectionHead title="New pipeline" hint="deals created per month" />
              <VStack align="stretch" spacing={1.5} px={5} py={4}>
                {createdByMonth.map((m) => {
                  const max = Math.max(...createdByMonth.map((x) => x.value), 1);
                  return (
                    <Flex key={m.label} align="center" gap={3}>
                      <Text w="30px" fontSize="9.5px" fontFamily="mono" color="mist.500">
                        {m.label}
                      </Text>
                      <Box flex="1" h="6px" bg="ink.850" borderRadius="2px">
                        <Box h="100%" w={`${(m.value / max) * 100}%`} bg="lime.600" borderRadius="2px" />
                      </Box>
                      <Text w="20px" textAlign="right" fontSize="9.5px" fontFamily="mono" color="mist.400">
                        {m.value}
                      </Text>
                    </Flex>
                  );
                })}
              </VStack>
            </Panel>
          </VStack>
        </GridItem>
      </Grid>

      <Grid templateColumns={{ base: '1fr', xl: '1fr 1fr' }} gap={3}>
        <Panel>
          <SectionHead title="Source performance" />
          <Box overflowX="auto">
            <Table size="sm" variant="unstyled" minW="420px">
              <Thead>
                <Tr>
                  <Th pl={5}>Source</Th>
                  <Th isNumeric>Deals</Th>
                  <Th isNumeric>Won</Th>
                  <Th isNumeric>Win rate (closed)</Th>
                  <Th isNumeric pr={5}>Avg size</Th>
                </Tr>
              </Thead>
              <Tbody>
                {sources.map((s) => (
                  <Tr key={s.source}>
                    <Td pl={5} fontSize="11.5px" color="mist.200" textTransform="capitalize">
                      {s.source}
                    </Td>
                    <Td isNumeric fontFamily="mono" fontSize="11.5px" color="mist.400">
                      {s.deals}
                    </Td>
                    <Td isNumeric fontFamily="mono" fontSize="11.5px" color="lime.400">
                      {s.won}
                      <Text as="span" color="mist.500" fontSize="9.5px">
                        {' '}
                        / {s.closed}
                      </Text>
                    </Td>
                    <Td isNumeric fontFamily="mono" fontSize="11.5px" color="mist.300">
                      {Math.round(s.winRate * 100)}%
                    </Td>
                    <Td isNumeric pr={5} fontFamily="mono" fontSize="11.5px" color="mist.300">
                      {compactMoney(s.avg)}
                    </Td>
                  </Tr>
                ))}
              </Tbody>
            </Table>
          </Box>
        </Panel>

        <Panel>
          <SectionHead title="Where deals sit" hint="count and value by stage" />
          <SourceBars rows={stageCounts.map((s) => ({ label: s.stage, value: s.count }))} />
        </Panel>
      </Grid>
    </Box>
  );
}
