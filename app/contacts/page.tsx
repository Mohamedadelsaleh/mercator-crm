import Link from 'next/link';
import { Box, Flex, HStack, Input, Table, Tbody, Td, Th, Thead, Tr, Text } from '@chakra-ui/react';
import { getDb } from '@/lib/db';
import type { Account, Contact } from '@/lib/types';
import { relative } from '@/lib/format';
import { HealthDot, PageHead, Panel, SectionHead } from '@/components/ui';

export const dynamic = 'force-dynamic';

export default async function ContactsPage({
  searchParams,
}: {
  searchParams: { q?: string; health?: string };
}) {
  const db = await getDb();
  const q = (searchParams.q ?? '').trim();
  const health = searchParams.health ?? 'all';

  const accounts = await db.collection<Account>('accounts').find({}).toArray();
  const accountById = new Map(accounts.map((a) => [a._id, a]));
  const healthOf = (accountId: string) => accountById.get(accountId)?.health ?? 'healthy';

  const filter: Record<string, unknown> = {};
  if (q) {
    filter.$or = [{ name: { $regex: q, $options: 'i' } }, { email: { $regex: q, $options: 'i' } }];
  }

  const all = await db.collection<Contact>('contacts').find(filter).sort({ lastTouchAt: 1 }).toArray();
  let contacts = all.slice(0, 24);
  if (health !== 'all') contacts = all.filter((c) => healthOf(c.accountId) === health).slice(0, 24);

  const stale = contacts.filter((c) => c.lastTouchAt && Date.now() - new Date(c.lastTouchAt).getTime() > 21 * 86_400_000).length;

  return (
    <Box>
      <PageHead eyebrow="Contacts" title="Who we are actually talking to">
        <Text fontSize="10.5px" color="mist.500" fontFamily="mono">
          {contacts.length} of {all.length} shown · {stale} stale over 21 days
        </Text>
      </PageHead>

      <Panel>
        <SectionHead
          title="Directory"
          hint="oldest touch first"
          right={
            <form action="/contacts" method="get">
              <HStack spacing={2}>
                <Input
                  name="q"
                  defaultValue={q}
                  placeholder="Search name or email"
                  size="sm"
                  h="28px"
                  w={{ base: '150px', md: '220px' }}
                  fontSize="11.5px"
                />
                <select
                  name="health"
                  defaultValue={health}
                  style={{
                    background: '#0A0F15',
                    border: '1px solid #1C2836',
                    borderRadius: 6,
                    color: '#C9D6E4',
                    fontSize: 11.5,
                    height: 28,
                    padding: '0 6px',
                  }}
                >
                  <option value="all">all health</option>
                  <option value="healthy">healthy</option>
                  <option value="watch">watch</option>
                  <option value="risk">risk</option>
                </select>
                <button
                  type="submit"
                  style={{
                    background: '#BEF264',
                    color: '#070A0E',
                    border: 0,
                    borderRadius: 6,
                    height: 28,
                    padding: '0 12px',
                    fontSize: 11.5,
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Filter
                </button>
              </HStack>
            </form>
          }
        />

        <Box overflowX="auto">
          <Table size="sm" variant="unstyled" minW="720px">
            <Thead>
              <Tr>
                <Th pl={5}>Name</Th>
                <Th>Account</Th>
                <Th>Stage</Th>
                <Th>Source</Th>
                <Th isNumeric>Last touch</Th>
              </Tr>
            </Thead>
            <Tbody>
              {contacts.map((c) => {
                const account = accountById.get(c.accountId);
                const days = c.lastTouchAt ? Math.floor((Date.now() - new Date(c.lastTouchAt).getTime()) / 86_400_000) : 999;
                return (
                  <Tr key={c._id} _hover={{ bg: 'ink.850' }}>
                    <Td pl={5}>
                      <Link href={`/contacts/${c._id}`}>
                        <Text fontSize="12.5px" color="mist.100" _hover={{ color: 'lime.400' }}>
                          {c.name}
                        </Text>
                      </Link>
                      <Text fontSize="10.5px" color="mist.500">
                        {c.title} · {c.email}
                      </Text>
                    </Td>
                    <Td>
                      <HStack spacing={2}>
                        <HealthDot health={account?.health ?? 'healthy'} />
                        <Text fontSize="11.5px" color="mist.300" noOfLines={1}>
                          {account?.name ?? 'Unknown'}
                        </Text>
                      </HStack>
                    </Td>
                    <Td>
                      <Text fontSize="10.5px" color="mist.400" textTransform="capitalize">
                        {c.stage}
                      </Text>
                    </Td>
                    <Td>
                      <Text fontSize="10.5px" color="mist.500" textTransform="capitalize">
                        {c.source}
                      </Text>
                    </Td>
                    <Td isNumeric pr={5}>
                      <Text fontSize="10.5px" fontFamily="mono" color={days > 21 ? 'coral.400' : 'mist.400'}>
                        {c.lastTouchAt ? relative(c.lastTouchAt) : 'never'}
                      </Text>
                    </Td>
                  </Tr>
                );
              })}
            </Tbody>
          </Table>
        </Box>
        {contacts.length === 0 ? (
          <Flex py={10} justify="center">
            <Text fontSize="12px" color="mist.500">
              Nothing matches that search.
            </Text>
          </Flex>
        ) : null}
      </Panel>
    </Box>
  );
}
