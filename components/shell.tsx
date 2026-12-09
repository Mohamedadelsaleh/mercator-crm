'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Box, Flex, HStack, Spinner, Text, VStack, Input, InputGroup, InputLeftElement } from '@chakra-ui/react';
import { NavPendingProvider, NavProgress, useNavPending } from './nav-pending';

const nav = [
  { href: '/', label: 'Overview', key: 'overview' },
  { href: '/deals', label: 'Pipeline', key: 'deals' },
  { href: '/contacts', label: 'Contacts', key: 'contacts' },
  { href: '/reports', label: 'Reports', key: 'reports' },
  { href: '/team', label: 'Team', key: 'team' },
];

export function Shell({ children }: { children: React.ReactNode }) {
  return (
    <NavPendingProvider>
      <ShellFrame>{children}</ShellFrame>
    </NavPendingProvider>
  );
}

function ShellFrame({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { pendingHref } = useNavPending();

  return (
    <Flex minH="100vh" bg="ink.950">
      <NavProgress />
      <Box
        as="aside"
        w="216px"
        flexShrink={0}
        borderRightWidth="1px"
        borderColor="ink.800"
        bg="ink.900"
        position="sticky"
        top={0}
        h="100vh"
        display={{ base: 'none', lg: 'block' }}
      >
        <Flex align="center" gap={2.5} px={5} h="58px" borderBottomWidth="1px" borderColor="ink.800">
          <Box w="22px" h="22px" borderRadius="6px" bg="lime.400" position="relative" _after={{
            content: '""', position: 'absolute', inset: '5px', borderRadius: '2px', border: '2px solid #070A0E',
          }} />
          <Text fontSize="12px" fontWeight={700} letterSpacing="0.18em" color="mist.100">
            MERCATOR
          </Text>
        </Flex>

        <VStack
          align="stretch"
          spacing={0.5}
          px={2.5}
          py={4}
          aria-busy={Boolean(pendingHref)}
          style={{ pointerEvents: pendingHref ? 'none' : undefined }}
        >
          <Text px={2.5} pb={2} fontSize="9px" letterSpacing="0.18em" color="mist.500" textTransform="uppercase">
            Workspace
          </Text>
          {nav.map((item) => {
            const active = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
            const pending = item.href === '/' ? pendingHref === '/' : Boolean(pendingHref && pendingHref.startsWith(item.href));
            return (
              <Link key={item.key} href={item.href}>
                <Flex
                  align="center"
                  gap={2.5}
                  px={2.5}
                  h="32px"
                  borderRadius="7px"
                  bg={active ? 'ink.800' : 'transparent'}
                  color={active ? 'mist.100' : 'mist.400'}
                  _hover={{ bg: 'ink.800', color: 'mist.100' }}
                  transition="background 120ms ease, color 120ms ease"
                >
                  {pending ? (
                    <Spinner size="xs" thickness="2px" color="lime.400" speed="0.65s" />
                  ) : (
                    <Box w="4px" h="4px" borderRadius="full" bg={active ? 'lime.400' : 'ink.600'} />
                  )}
                  <Text fontSize="12.5px" fontWeight={active ? 600 : 500} opacity={pending ? 0.75 : 1}>
                    {item.label}
                  </Text>
                </Flex>
              </Link>
            );
          })}
        </VStack>

        <Box position="absolute" bottom={0} left={0} right={0} p={4} borderTopWidth="1px" borderColor="ink.800">
          <HStack spacing={2.5}>
            <Flex
              w="28px"
              h="28px"
              borderRadius="full"
              bg="ink.750"
              align="center"
              justify="center"
              fontSize="10px"
              fontWeight={700}
              color="lime.400"
            >
              AM
            </Flex>
            <Box>
              <Text fontSize="11.5px" color="mist.200" lineHeight="1.2">
                Amira Mansour
              </Text>
              <Text fontSize="10px" color="mist.500">
                RevOps lead
              </Text>
            </Box>
          </HStack>
        </Box>
      </Box>

      <Box flex="1" minW={0}>
        <Flex
          as="header"
          h="58px"
          align="center"
          justify="space-between"
          gap={4}
          px={{ base: 4, md: 7 }}
          borderBottomWidth="1px"
          borderColor="ink.800"
          bg="ink.950"
          position="sticky"
          top={0}
          zIndex={10}
        >
          <HStack spacing={2} display={{ base: 'flex', lg: 'none' }}>
            <Box w="18px" h="18px" borderRadius="5px" bg="lime.400" />
            <Text fontSize="11px" fontWeight={700} letterSpacing="0.16em">
              MERCATOR
            </Text>
          </HStack>
          <InputGroup maxW="320px" display={{ base: 'none', md: 'block' }}>
            <InputLeftElement h="32px" fontSize="11px" color="mist.500">
              ⌘K
            </InputLeftElement>
            <Input
              h="32px"
              pl="38px"
              placeholder="Search accounts, contacts, deals"
              bg="ink.900"
              borderColor="ink.800"
              _placeholder={{ color: 'mist.500' }}
            />
          </InputGroup>
          <HStack spacing={3}>
            <Text fontSize="10.5px" color="mist.500" letterSpacing="0.08em" textTransform="uppercase">
              Q4 · week 50
            </Text>
            <Box w="1px" h="16px" bg="ink.700" />
            <Text fontSize="10.5px" color="lime.400" fontFamily="mono">
              live
            </Text>
          </HStack>
        </Flex>

        <Box px={{ base: 4, md: 7 }} py={{ base: 5, md: 7 }} pb={{ base: '84px', lg: 7 }} maxW="1400px">
          {children}
        </Box>
      </Box>

      <Box
        as="nav"
        aria-label="Sections"
        display={{ base: 'block', lg: 'none' }}
        position="fixed"
        bottom={0}
        left={0}
        right={0}
        zIndex={30}
        bg="ink.900"
        borderTopWidth="1px"
        borderColor="ink.800"
        aria-busy={Boolean(pendingHref)}
        style={{ pointerEvents: pendingHref ? 'none' : undefined }}
        pb="env(safe-area-inset-bottom)"
      >
        <Flex align="stretch" px={1} py={1.5}>
          {nav.map((item) => {
            const active = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
            const pending = item.href === '/' ? pendingHref === '/' : Boolean(pendingHref && pendingHref.startsWith(item.href));
            return (
              <Link key={item.key} href={item.href} style={{ flex: 1, minWidth: 0 }}>
                <Flex
                  direction="column"
                  align="center"
                  justify="center"
                  gap={1.5}
                  py={1.5}
                  mx={0.5}
                  borderRadius="8px"
                  bg={active ? 'ink.800' : 'transparent'}
                  minW={0}
                >
                  {pending ? (
                    <Spinner size="xs" thickness="2px" color="lime.400" speed="0.65s" />
                  ) : (
                    <Box w="5px" h="5px" borderRadius="full" bg={active ? 'lime.400' : 'ink.600'} />
                  )}
                  <Text
                    fontSize="9.5px"
                    letterSpacing="0.1em"
                    textTransform="uppercase"
                    fontWeight={active ? 700 : 500}
                    color={active ? 'mist.100' : 'mist.400'}
                    noOfLines={1}
                  >
                    {item.label}
                  </Text>
                </Flex>
              </Link>
            );
          })}
        </Flex>
      </Box>
    </Flex>
  );
}
