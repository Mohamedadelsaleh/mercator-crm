'use client';

import { Box, Flex, HStack, Text, type BoxProps } from '@chakra-ui/react';
import { motion } from 'framer-motion';

export const Panel = ({ children, ...rest }: BoxProps) => (
  <Box
    bg="ink.900"
    borderWidth="1px"
    borderColor="ink.800"
    borderRadius="10px"
    position="relative"
    overflow="hidden"
    {...rest}
  >
    {children}
  </Box>
);

export function SectionHead({
  title,
  hint,
  right,
}: {
  title: string;
  hint?: string;
  right?: React.ReactNode;
}) {
  return (
    <Flex align="center" justify="space-between" gap={3} px={5} py={3.5} borderBottomWidth="1px" borderColor="ink.800">
      <HStack spacing={2.5} minW={0} flex="1">
        <Text
          fontSize="10px"
          letterSpacing="0.16em"
          textTransform="uppercase"
          color="mist.400"
          fontWeight={600}
          whiteSpace="nowrap"
        >
          {title}
        </Text>
        {hint ? (
          <Text fontSize="10.5px" color="mist.500" noOfLines={1} display={{ base: 'none', sm: 'block' }}>
            {hint}
          </Text>
        ) : null}
      </HStack>
      <Box flexShrink={0} whiteSpace="nowrap">
        {right}
      </Box>
    </Flex>
  );
}

export function Kpi({
  label,
  value,
  delta,
  hint,
  index = 0,
}: {
  label: string;
  value: string;
  delta?: string;
  hint?: string;
  index?: number;
}) {
  const up = delta?.startsWith('+');
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.05, ease: [0.22, 1, 0.36, 1] }}
      style={{ height: '100%' }}
    >
      <Panel h="100%" p={4}>
        <Text fontSize="10px" letterSpacing="0.14em" textTransform="uppercase" color="mist.500">
          {label}
        </Text>
        <Text mt={2} fontFamily="mono" fontSize="24px" fontWeight={500} color="mist.100" letterSpacing="-0.02em">
          {value}
        </Text>
        <HStack mt={1.5} spacing={2}>
          {delta ? (
            <Text fontSize="10.5px" fontFamily="mono" color={up ? 'lime.400' : 'coral.400'}>
              {delta}
            </Text>
          ) : null}
          {hint ? (
            <Text fontSize="10.5px" color="mist.500">
              {hint}
            </Text>
          ) : null}
        </HStack>
      </Panel>
    </motion.div>
  );
}

export function PageHead({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children?: React.ReactNode;
}) {
  return (
    <Flex
      align={{ base: 'flex-start', md: 'flex-end' }}
      justify="space-between"
      direction={{ base: 'column', md: 'row' }}
      gap={3}
      mb={6}
    >
      <Box>
        <Text fontSize="10px" letterSpacing="0.2em" textTransform="uppercase" color="lime.500" fontWeight={600}>
          {eyebrow}
        </Text>
        <Text
          as="h1"
          mt={1.5}
          fontSize={{ base: '22px', md: '27px' }}
          fontWeight={600}
          color="mist.100"
          letterSpacing="-0.02em"
        >
          {title}
        </Text>
      </Box>
      {children}
    </Flex>
  );
}

export function StageTag({ stage }: { stage: string }) {
  const map: Record<string, { bg: string; color: string }> = {
    discovery: { bg: '#16202C', color: '#A3B4C6' },
    evaluation: { bg: '#152A38', color: '#7FD1F0' },
    proposal: { bg: '#2A2412', color: '#FFC24B' },
    negotiation: { bg: '#2A1F10', color: '#FFB37A' },
    won: { bg: '#16260F', color: '#BEF264' },
    lost: { bg: '#2A1512', color: '#FF7A6B' },
  };
  const s = map[stage] ?? map.discovery;
  return (
    <Box
      as="span"
      bg={s.bg}
      color={s.color}
      borderRadius="4px"
      px={1.5}
      py="2px"
      fontSize="9.5px"
      letterSpacing="0.1em"
      textTransform="uppercase"
      fontWeight={700}
      whiteSpace="nowrap"
    >
      {stage}
    </Box>
  );
}

export function HealthDot({ health }: { health: string }) {
  const color = health === 'healthy' ? 'lime.400' : health === 'watch' ? 'amber.400' : 'coral.400';
  return <Box w="6px" h="6px" borderRadius="full" bg={color} />;
}
