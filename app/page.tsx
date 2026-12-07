import { Box, Flex, Grid, GridItem, HStack, SimpleGrid, Table, Tbody, Td, Th, Thead, Tr, Text, VStack } from '@chakra-ui/react';
import { getDb } from '@/lib/db';
import type { Account, Activity, Deal, Contact } from '@/lib/types';
import { compactMoney, money, relative, shortDate } from '@/lib/format';
import { ActivityHeatmap, Funnel, RevenueArea, SourceBars } from '@/components/charts';
import { HealthDot, Kpi, PageHead, Panel, SectionHead, StageTag } from '@/components/ui';

export const dynamic = 'force-dynamic';

const OPEN_STAGES = ['discovery', 'evaluation', 'proposal', 'negotiation'] as const;

function monthKey(d: Date) {
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
}

export default async function Overview() {
  const db = await getDb();
  const now = new Date();
  const yearAgo = new Date(now.getTime() - 364 * 86_400_000);
  const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  const quarterStartMonth = Math.floor(now.getUTCMonth() / 3) * 3;
  const quarterStart = new Date(Date.UTC(now.getUTCFullYear(), quarterStartMonth, 1));
  const prevQuarterStart = new Date(Date.UTC(now.getUTCFullYear(), quarterStartMonth - 3, 1));
  const weekStart = new Date(now.getTime() - 7 * 86_400_000);
  const prevWeekStart = new Date(now.getTime() - 14 * 86_400_000);

  const [
    stageRows,
    wonRows,
    activityRows,
    accounts,
    recentActivities,
    touchesThisWeek,
    touchesPrevWeek,
    wonThisQuarter,
    wonPrevQuarter,
    lostThisQuarter,
    contactCounts,
    repRows,
    allDeals,
  ] = await Promise.all([
    db
      .collection<Deal>('deals')
      .aggregate<{ _id: string; count: number; amount: number; weighted: number }>([
        { $match: { stage: { $in: OPEN_STAGES as unknown as string[] } } },
        { $group: { _id: '$stage', count: { $sum: 1 }, amount: { $sum: '$amount' }, weighted: { $sum: { $multiply: ['$amount', '$probability'] } } } },
      ])
      .toArray(),
    db
      .collection<Deal>('deals')
      .aggregate<{ _id: string; amount: number; count: number }>([
        { $match: { stage: 'won', closedAt: { $gte: yearAgo } } },
        { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$closedAt' } }, amount: { $sum: '$amount' }, count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ])
      .toArray(),
    db
      .collection<Activity>('activities')
      .aggregate<{ _id: string; count: number }>([
        { $match: { at: { $gte: yearAgo } } },
        { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$at' } }, count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ])
      .toArray(),
    db.collection<Account>('accounts').find({}).sort({ arr: -1 }).toArray(),
    db.collection<Activity>('activities').find({}).sort({ at: -1 }).limit(9).toArray(),
    db.collection('activities').countDocuments({ at: { $gte: weekStart } }),
    db.collection('activities').countDocuments({ at: { $gte: prevWeekStart, $lt: weekStart } }),
    db.collection('deals').countDocuments({ stage: 'won', closedAt: { $gte: quarterStart } }),
    db.collection('deals').countDocuments({ stage: 'won', closedAt: { $gte: prevQuarterStart, $lt: quarterStart } }),
    db.collection('deals').countDocuments({ stage: 'lost', closedAt: { $gte: quarterStart } }),
    db
      .collection<Contact>('contacts')
      .aggregate<{ _id: string; count: number }>([{ $group: { _id: '$accountId', count: { $sum: 1 } } }])
      .toArray(),
    db.collection<{ _id: string; name: string }>('reps').find({}).toArray(),
    db.collection<Deal>('deals').find({ stage: { $in: [...OPEN_STAGES, 'won'] } }).toArray(),
  ]);

  const contactById = new Map<string, Contact>();
  const recentContacts = await db
    .collection<Contact>('contacts')
    .find({ _id: { $in: recentActivities.map((a) => a.contactId) } as unknown as string[] })
    .toArray();
  recentContacts.forEach((c) => contactById.set(c._id, c));

  const accountById = new Map(accounts.map((a) => [a._id, a]));
  const topAccounts = accounts.slice(0, 6);
  const contactCountByAccount = new Map(contactCounts.map((c) => [c._id, c.count]));

  const openPipeline = stageRows.reduce((sum, r) => sum + r.amount, 0);
  const weightedPipeline = stageRows.reduce((sum, r) => sum + r.weighted, 0);
  const wonValueThisQuarter = allDeals
    .filter((d) => d.stage === 'won' && d.closedAt && new Date(d.closedAt) >= quarterStart)
    .reduce((sum, d) => sum + d.amount, 0);
  const winRate = wonThisQuarter + lostThisQuarter > 0 ? wonThisQuarter / (wonThisQuarter + lostThisQuarter) : 0;
  const avgDeal = allDeals.length ? allDeals.reduce((s, d) => s + d.amount, 0) / allDeals.length : 0;

  // twelve months of won revenue, filling gaps with zero
  const months: { label: string; value: number }[] = [];
  for (let i = 11; i >= 0; i--) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
    const key = monthKey(d);
    const row = wonRows.find((r) => r._id === key);
    months.push({
      label: d.toLocaleString('en-US', { month: 'short', timeZone: 'UTC' }),
      value: row?.amount ?? 0,
    });
  }

  const days: { date: string; count: number }[] = [];
  for (let i = 363; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 86_400_000);
    const key = d.toISOString().slice(0, 10);
    days.push({ date: key, count: activityRows.find((r) => r._id === key)?.count ?? 0 });
  }

  const sourceRows = ['outbound', 'inbound', 'partner', 'event', 'referral'].map((source) => ({
    label: source,
    value: allDeals.filter((d) => d.source === source).length,
  }));

  const stageOrder = [...OPEN_STAGES].map((stage) => {
    const row = stageRows.find((r) => r._id === stage);
    return { stage, count: row?.count ?? 0, amount: row?.amount ?? 0, label: stage };
  });

  const touchDelta = touchesPrevWeek > 0 ? ((touchesThisWeek - touchesPrevWeek) / touchesPrevWeek) * 100 : 0;
  const quarterDelta = wonPrevQuarter > 0 ? ((wonThisQuarter - wonPrevQuarter) / wonPrevQuarter) * 100 : 0;
  const repById = new Map(repRows.map((r) => [r._id, r.name]));

  return (
    <Box>
      <PageHead eyebrow="Overview" title="Where the quarter actually stands">
        <HStack spacing={3}>
          <Text fontSize="10.5px" color="mist.500" fontFamily="mono">
            as of {shortDate(now)}
          </Text>
          <Box px={2.5} py={1} borderRadius="6px" borderWidth="1px" borderColor="ink.700" fontSize="10px" color="mist.300" fontFamily="mono">
            Q{Math.floor(now.getUTCMonth() / 3) + 1} {now.getUTCFullYear()}
          </Box>
        </HStack>
      </PageHead>

      <SimpleGrid columns={{ base: 1, sm: 2, xl: 4 }} spacing={3} mb={4}>
        <Kpi index={0} label="Open pipeline" value={compactMoney(openPipeline)} hint={`${stageRows.reduce((s, r) => s + r.count, 0)} open deals`} />
        <Kpi index={1} label="Weighted pipeline" value={compactMoney(weightedPipeline)} delta={`${Math.round((weightedPipeline / Math.max(openPipeline, 1)) * 100)}% of open`} hint="by stage probability" />
        <Kpi
          index={2}
          label="Won this quarter"
          value={compactMoney(wonValueThisQuarter)}
          delta={`${quarterDelta >= 0 ? '+' : ''}${quarterDelta.toFixed(0)}%`}
          hint={`vs ${wonPrevQuarter} last quarter`}
        />
        <Kpi index={3} label="Touches this week" value={String(touchesThisWeek)} delta={`${touchDelta >= 0 ? '+' : ''}${touchDelta.toFixed(0)}%`} hint="calls, emails, meetings" />
      </SimpleGrid>

      <Grid templateColumns={{ base: '1fr', xl: '1.65fr 1fr' }} gap={3} mb={3}>
        <GridItem>
          <Panel>
            <SectionHead
              title="Won revenue"
              hint="last 12 months"
              right={
                <HStack spacing={3}>
                  <Text fontSize="10px" color="mist.500" fontFamily="mono">
                    {wonRows.reduce((s, r) => s + r.count, 0)} deals
                  </Text>
                  <Text fontSize="10px" color="lime.400" fontFamily="mono">
                    {compactMoney(wonRows.reduce((s, r) => s + r.amount, 0))}
                  </Text>
                </HStack>
              }
            />
            <Box px={2} pt={3} pb={1}>
              <RevenueArea points={months} />
            </Box>
          </Panel>
        </GridItem>

        <GridItem>
          <Panel h="100%">
            <SectionHead title="Pipeline by stage" hint="open only" />
            <Funnel stages={stageOrder} />
            <Flex px={5} py={3} borderTopWidth="1px" borderColor="ink.800" justify="space-between">
              <Text fontSize="10.5px" color="mist.500">
                win rate this quarter
              </Text>
              <Text fontSize="10.5px" fontFamily="mono" color="mist.200">
                {Math.round(winRate * 100)}% · {wonThisQuarter}W / {lostThisQuarter}L
              </Text>
            </Flex>
          </Panel>
        </GridItem>
      </Grid>

      <Panel mb={3}>
        <SectionHead
          title="Activity heatmap"
          hint="every touch logged, 52 weeks"
          right={
            <Text fontSize="10px" color="mist.500" fontFamily="mono">
              avg deal {compactMoney(avgDeal)}
            </Text>
          }
        />
        <ActivityHeatmap days={days} />
      </Panel>

      <Grid templateColumns={{ base: '1fr', xl: '1.65fr 1fr' }} gap={3}>
        <GridItem>
          <Panel h="100%">
            <SectionHead title="Latest activity" hint="across the whole team" />
            <VStack align="stretch" spacing={0} px={0}>
              {recentActivities.map((a) => {
                const contact = contactById.get(a.contactId);
                const account = contact ? accountById.get(contact.accountId) : undefined;
                return (
                  <Flex key={a._id} align="center" gap={3} px={5} py={2.5} borderBottomWidth="1px" borderColor="ink.850">
                    <Box
                      px={1.5}
                      py="2px"
                      borderRadius="4px"
                      bg="ink.800"
                      color="mist.300"
                      fontSize="9px"
                      letterSpacing="0.08em"
                      textTransform="uppercase"
                      minW="46px"
                      textAlign="center"
                    >
                      {a.kind}
                    </Box>
                    <Box minW={0} flex="1">
                      <Text fontSize="12px" color="mist.200" noOfLines={1}>
                        {a.summary}
                      </Text>
                      <Text fontSize="10.5px" color="mist.500" noOfLines={1}>
                        {account?.name ?? 'Unknown account'} · {contact?.name ?? ''} · {repById.get(a.repId) ?? ''}
                      </Text>
                    </Box>
                    <Text fontSize="10px" color="mist.500" fontFamily="mono" whiteSpace="nowrap">
                      {relative(a.at)}
                    </Text>
                  </Flex>
                );
              })}
            </VStack>
          </Panel>
        </GridItem>

        <GridItem>
          <VStack align="stretch" spacing={3}>
            <Panel>
              <SectionHead title="Top accounts" hint="by ARR" />
              <Table size="sm" variant="unstyled">
                <Thead>
                  <Tr>
                    <Th pl={5}>Account</Th>
                    <Th isNumeric>ARR</Th>
                    <Th isNumeric pr={5}>People</Th>
                  </Tr>
                </Thead>
                <Tbody>
                  {topAccounts.map((a) => (
                    <Tr key={a._id}>
                      <Td pl={5}>
                        <HStack spacing={2}>
                          <HealthDot health={a.health} />
                          <Text fontSize="12px" color="mist.200" noOfLines={1}>
                            {a.name}
                          </Text>
                        </HStack>
                        <Text fontSize="10px" color="mist.500" pl={4}>
                          {a.industry} · {a.region}
                        </Text>
                      </Td>
                      <Td isNumeric fontFamily="mono" fontSize="11.5px" color="mist.200">
                        {compactMoney(a.arr)}
                      </Td>
                      <Td isNumeric pr={5} fontFamily="mono" fontSize="11.5px" color="mist.400">
                        {contactCountByAccount.get(a._id) ?? 0}
                      </Td>
                    </Tr>
                  ))}
                </Tbody>
              </Table>
            </Panel>

            <Panel>
              <SectionHead title="Deal source" hint="all deals" />
              <SourceBars rows={sourceRows} />
            </Panel>
          </VStack>
        </GridItem>
      </Grid>
    </Box>
  );
}
