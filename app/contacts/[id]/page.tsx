import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Box, Flex, Grid, HStack, Text, VStack } from '@chakra-ui/react';
import { getDb } from '@/lib/db';
import type { Account, Activity, Contact, Deal } from '@/lib/types';
import { compactMoney, money, relative, shortDate } from '@/lib/format';
import { HealthDot, PageHead, Panel, SectionHead, StageTag } from '@/components/ui';
import { NoteForm } from '@/components/note-form';

export const dynamic = 'force-dynamic';

export default async function ContactPage({ params }: { params: { id: string } }) {
  const db = await getDb();
  const contact = await db.collection<Contact>('contacts').findOne({ _id: params.id });
  if (!contact) notFound();

  const [account, activities, deals, owner] = await Promise.all([
    db.collection<Account>('accounts').findOne({ _id: contact.accountId }),
    db.collection<Activity>('activities').find({ contactId: contact._id }).sort({ at: -1 }).limit(24).toArray(),
    db.collection<Deal>('deals').find({ accountId: contact.accountId }).sort({ amount: -1 }).toArray(),
    db.collection<{ _id: string; name: string; role: string }>('reps').findOne({ _id: contact.ownerId }),
  ]);

  const openDeals = deals.filter((d) => !['won', 'lost'].includes(d.stage));
  const openValue = openDeals.reduce((s, d) => s + d.amount, 0);
  const touches = activities.length;

  return (
    <Box>
      <PageHead eyebrow="Contact" title={contact.name}>
        <HStack spacing={3}>
          <Text fontSize="10.5px" color="mist.500" fontFamily="mono">
            {contact.email}
          </Text>
          <Box px={2.5} py={1} borderRadius="6px" borderWidth="1px" borderColor="ink.700" fontSize="10px" color="mist.300">
            {contact.stage}
          </Box>
        </HStack>
      </PageHead>

      <Grid templateColumns={{ base: '1fr', xl: '1.6fr 1fr' }} gap={3}>
        <VStack align="stretch" spacing={3}>
          <Panel>
            <SectionHead title="Activity" hint={`${touches} logged`} />
            <VStack align="stretch" spacing={0}>
              {activities.map((a) => (
                <Flex key={a._id} gap={3} px={5} py={2.5} borderBottomWidth="1px" borderColor="ink.850">
                  <Box minW="58px">
                    <Text fontSize="10px" fontFamily="mono" color="mist.500">
                      {shortDate(a.at)}
                    </Text>
                  </Box>
                  <Box
                    px={1.5}
                    py="1px"
                    h="16px"
                    borderRadius="3px"
                    bg="ink.800"
                    color="mist.400"
                    fontSize="8.5px"
                    letterSpacing="0.08em"
                    textTransform="uppercase"
                    minW="44px"
                    textAlign="center"
                  >
                    {a.kind}
                  </Box>
                  <Text fontSize="12px" color="mist.200" flex="1">
                    {a.summary}
                  </Text>
                  <Text fontSize="10px" fontFamily="mono" color="mist.500">
                    {a.minutes ? `${a.minutes}m` : ''}
                  </Text>
                </Flex>
              ))}
              {activities.length === 0 ? (
                <Text px={5} py={6} fontSize="12px" color="mist.500">
                  No activity logged yet.
                </Text>
              ) : null}
            </VStack>
            <NoteForm contactId={contact._id} />
          </Panel>

          <Panel>
            <SectionHead title="Deals at this account" hint={`${openDeals.length} open · ${compactMoney(openValue)}`} />
            <VStack align="stretch" spacing={0}>
              {deals.map((d) => (
                <Flex key={d._id} align="center" justify="space-between" gap={3} px={5} py={2.5} borderBottomWidth="1px" borderColor="ink.850">
                  <Box minW={0}>
                    <Text fontSize="12px" color="mist.200" noOfLines={1}>
                      {d.name}
                    </Text>
                    <Text fontSize="10px" color="mist.500">
                      created {relative(d.createdAt)} · closes {shortDate(d.expectedCloseAt)}
                    </Text>
                  </Box>
                  <HStack spacing={3}>
                    <StageTag stage={d.stage} />
                    <Text fontSize="11.5px" fontFamily="mono" color="mist.200" minW="54px" textAlign="right">
                      {compactMoney(d.amount)}
                    </Text>
                  </HStack>
                </Flex>
              ))}
            </VStack>
          </Panel>
        </VStack>

        <VStack align="stretch" spacing={3}>
          <Panel>
            <SectionHead title="Account" />
            <VStack align="stretch" spacing={3} px={5} py={4}>
              <Box>
                <HStack spacing={2}>
                  <HealthDot health={account?.health ?? 'healthy'} />
                  <Link href="/contacts">
                    <Text fontSize="14px" color="mist.100" _hover={{ color: 'lime.400' }}>
                      {account?.name}
                    </Text>
                  </Link>
                </HStack>
                <Text fontSize="10.5px" color="mist.500" mt={1}>
                  {account?.industry} · {account?.region} · {account?.size} people
                </Text>
              </Box>
              <Flex justify="space-between">
                <Text fontSize="10.5px" color="mist.500">
                  ARR
                </Text>
                <Text fontSize="11.5px" fontFamily="mono" color="mist.200">
                  {money(account?.arr ?? 0)}
                </Text>
              </Flex>
              <Flex justify="space-between">
                <Text fontSize="10.5px" color="mist.500">
                  Customer since
                </Text>
                <Text fontSize="11.5px" fontFamily="mono" color="mist.200">
                  {account?.since}
                </Text>
              </Flex>
              <Flex justify="space-between">
                <Text fontSize="10.5px" color="mist.500">
                  Owner
                </Text>
                <Text fontSize="11.5px" color="mist.200">
                  {owner?.name ?? '—'}
                </Text>
              </Flex>
            </VStack>
          </Panel>

          <Panel>
            <SectionHead title="Details" />
            <VStack align="stretch" spacing={2.5} px={5} py={4}>
              {[
                ['Title', contact.title],
                ['Email', contact.email],
                ['Phone', contact.phone ?? '—'],
                ['Source', contact.source],
                ['Last touch', contact.lastTouchAt ? relative(contact.lastTouchAt) : 'never'],
              ].map(([label, value]) => (
                <Flex key={label} justify="space-between" gap={3}>
                  <Text fontSize="10.5px" color="mist.500">
                    {label}
                  </Text>
                  <Text fontSize="11.5px" color="mist.200" textAlign="right" textTransform={label === 'Source' ? 'capitalize' : 'none'}>
                    {value}
                  </Text>
                </Flex>
              ))}
            </VStack>
          </Panel>
        </VStack>
      </Grid>
    </Box>
  );
}
