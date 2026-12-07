'use client';

import { useState, useTransition } from 'react';
import { Box, Flex, HStack, Select, Text, VStack, useToast } from '@chakra-ui/react';
import { motion } from 'framer-motion';
import { moveDeal } from '@/app/actions';
import { compactMoney, shortDate } from '@/lib/format';

export type BoardDeal = {
  id: string;
  name: string;
  account: string;
  owner: string;
  stage: string;
  amount: number;
  probability: number;
  expectedCloseAt: string;
};

const STAGES = [
  { key: 'discovery', label: 'Discovery' },
  { key: 'evaluation', label: 'Evaluation' },
  { key: 'proposal', label: 'Proposal' },
  { key: 'negotiation', label: 'Negotiation' },
  { key: 'won', label: 'Won' },
];

export function PipelineBoard({ deals }: { deals: BoardDeal[] }) {
  const [pending, startTransition] = useTransition();
  const [moving, setMoving] = useState<string | null>(null);
  const toast = useToast();

  const change = (id: string, stage: string) => {
    setMoving(id);
    startTransition(() => {
      moveDeal(id, stage).then((res) => {
        setMoving(null);
        if (res.ok) {
          toast({ title: 'Deal moved', description: `Now in ${stage}.`, status: 'success', duration: 1800, position: 'bottom-right' });
        } else {
          toast({ title: 'Could not move that deal', status: 'error', duration: 2400, position: 'bottom-right' });
        }
      });
    });
  };

  return (
    <Flex gap={2.5} overflowX="auto" pb={2} align="flex-start">
      {STAGES.map((stage, si) => {
        const column = deals.filter((d) => d.stage === stage.key);
        const shown = column.slice(0, 7);
        const total = column.reduce((s, d) => s + d.amount, 0);
        return (
          <Box key={stage.key} minW={{ base: '250px', md: '178px' }} flex="1">
            <Flex align="baseline" justify="space-between" mb={2} px={1}>
              <HStack spacing={2}>
                <Text fontSize="10px" letterSpacing="0.16em" textTransform="uppercase" color="mist.400" fontWeight={600}>
                  {stage.label}
                </Text>
                <Text fontSize="10px" fontFamily="mono" color="mist.500">
                  {column.length}
                </Text>
              </HStack>
              <Text fontSize="10px" fontFamily="mono" color={stage.key === 'won' ? 'lime.400' : 'mist.400'}>
                {compactMoney(total)}
              </Text>
            </Flex>

            <VStack align="stretch" spacing={2}>
              {shown.map((deal, i) => (
                <motion.div
                  key={deal.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: moving === deal.id ? 0.45 : 1, y: 0 }}
                  transition={{ duration: 0.28, delay: Math.min(si * 0.03 + i * 0.02, 0.3) }}
                >
                  <Box
                    bg="ink.900"
                    borderWidth="1px"
                    borderColor="ink.800"
                    borderRadius="8px"
                    px={2.5} py={2}
                    _hover={{ borderColor: 'ink.600' }}
                    transition="border-color 120ms ease"
                  >
                    <Text fontSize="12px" color="mist.100" fontWeight={500} noOfLines={1}>
                      {deal.name}
                    </Text>
                    <Text fontSize="10.5px" color="mist.500" noOfLines={1} mt={0.5}>
                      {deal.account}
                    </Text>
                    <HStack mt={1.5} justify="space-between">
                      <Text fontSize="12px" fontFamily="mono" color="mist.200">
                        {compactMoney(deal.amount)}
                      </Text>
                      <Text fontSize="10px" fontFamily="mono" color="mist.500">
                        {Math.round(deal.probability * 100)}% · {shortDate(deal.expectedCloseAt)}
                      </Text>
                    </HStack>
                    <Select
                      mt={1.5}
                      size="xs"
                      h="24px"
                      fontSize="10.5px"
                      value={deal.stage}
                      isDisabled={pending && moving === deal.id}
                      onChange={(e) => change(deal.id, e.target.value)}
                      aria-label={`Move ${deal.name}`}
                    >
                      {[...STAGES, { key: 'lost', label: 'Lost' }].map((s) => (
                        <option key={s.key} value={s.key}>
                          {s.label}
                        </option>
                      ))}
                    </Select>
                  </Box>
                </motion.div>
              ))}
              {column.length > shown.length ? (
                <Text fontSize="10px" color="mist.500" px={1} py={1} fontFamily="mono">
                  +{column.length - shown.length} more in {stage.label.toLowerCase()}
                </Text>
              ) : null}
              {column.length === 0 ? (
                <Box borderWidth="1px" borderStyle="dashed" borderColor="ink.750" borderRadius="8px" py={6} textAlign="center">
                  <Text fontSize="10.5px" color="mist.500">
                    empty
                  </Text>
                </Box>
              ) : null}
            </VStack>
          </Box>
        );
      })}
    </Flex>
  );
}
