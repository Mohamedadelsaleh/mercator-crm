'use client';

import { Box, Flex, HStack, Text, Tooltip, VStack } from '@chakra-ui/react';
import { motion } from 'framer-motion';

/* ---------- revenue area chart ---------- */

export function RevenueArea({
  points,
  height = 190,
}: {
  points: { label: string; value: number }[];
  height?: number;
}) {
  const w = 760;
  const h = height;
  const padL = 44;
  const padR = 8;
  const padT = 12;
  const padB = 24;
  const max = Math.max(...points.map((p) => p.value), 1);
  const niceMax = Math.ceil(max / 100000) * 100000 || max;
  const x = (i: number) => padL + (i * (w - padL - padR)) / Math.max(points.length - 1, 1);
  const y = (v: number) => padT + (1 - v / niceMax) * (h - padT - padB);

  const line = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(p.value).toFixed(1)}`).join(' ');
  const area = `${line} L${x(points.length - 1).toFixed(1)},${h - padB} L${padL},${h - padB} Z`;

  const gridLines = [0, 0.25, 0.5, 0.75, 1].map((f) => padT + f * (h - padT - padB));

  return (
    <Box w="100%" overflow="hidden">
      <svg viewBox={`0 0 ${w} ${h}`} width="100%" height={h} role="img" aria-label="Won revenue by month">
        <defs>
          <linearGradient id="revFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#BEF264" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#BEF264" stopOpacity="0" />
          </linearGradient>
        </defs>

        {gridLines.map((gy, i) => (
          <g key={i}>
            <line x1={padL} x2={w - padR} y1={gy} y2={gy} stroke="#16202C" strokeWidth="1" />
            <text x={padL - 8} y={gy + 3} textAnchor="end" fill="#5C6B7D" fontSize="9" fontFamily="var(--font-mono)">
              {i === 0 ? '' : `${Math.round((niceMax * (1 - i / 4)) / 1000)}k`}
            </text>
          </g>
        ))}

        <motion.path
          d={area}
          fill="url(#revFill)"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.9, delay: 0.35 }}
        />
        <motion.path
          d={line}
          fill="none"
          stroke="#BEF264"
          strokeWidth="1.75"
          strokeLinecap="round"
          initial={{ pathLength: 0 } as never}
          animate={{ pathLength: 1 } as never}
          transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
        />

        {points.map((p, i) => (
          <motion.circle
            key={p.label}
            cx={x(i)}
            cy={y(p.value)}
            r="2.6"
            fill="#070A0E"
            stroke="#BEF264"
            strokeWidth="1.5"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 + i * 0.04 }}
          />
        ))}

        {points.map((p, i) =>
          i % 2 === 0 ? (
            <text
              key={`lbl-${p.label}`}
              x={x(i)}
              y={h - 6}
              textAnchor="middle"
              fill="#5C6B7D"
              fontSize="9"
              fontFamily="var(--font-mono)"
            >
              {p.label}
            </text>
          ) : null
        )}
      </svg>
    </Box>
  );
}

/* ---------- stage funnel ---------- */

export function Funnel({
  stages,
}: {
  stages: { stage: string; count: number; amount: number; label: string }[];
}) {
  const max = Math.max(...stages.map((s) => s.amount), 1);
  return (
    <VStack align="stretch" spacing={3} px={5} py={4}>
      {stages.map((s, i) => (
        <Box key={s.stage}>
          <Flex justify="space-between" mb={1.5}>
            <HStack spacing={2}>
              <Text fontSize="11px" color="mist.300" textTransform="capitalize">
                {s.stage}
              </Text>
              <Text fontSize="10px" fontFamily="mono" color="mist.500">
                {s.count}
              </Text>
            </HStack>
            <Text fontSize="11px" fontFamily="mono" color="mist.200">
              ${Math.round(s.amount / 1000)}k
            </Text>
          </Flex>
          <Box h="6px" bg="ink.800" borderRadius="full" overflow="hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${Math.max((s.amount / max) * 100, 3)}%` }}
              transition={{ duration: 0.7, delay: 0.1 + i * 0.07, ease: [0.22, 1, 0.36, 1] }}
              style={{ height: '100%', background: i === 0 ? '#BEF264' : `rgba(190,242,100,${0.72 - i * 0.12})`, borderRadius: 999 }}
            />
          </Box>
        </Box>
      ))}
    </VStack>
  );
}

/* ---------- activity heatmap ---------- */

export function ActivityHeatmap({
  days,
}: {
  days: { date: string; count: number }[];
}) {
  const max = Math.max(...days.map((d) => d.count), 1);
  const weeks: { date: string; count: number }[][] = [];
  // pad so the first column starts on Sunday
  const first = new Date(days[0]?.date ?? new Date().toISOString().slice(0, 10));
  const pad = first.getUTCDay();
  const padded: ({ date: string; count: number } | null)[] = [
    ...Array.from({ length: pad }, () => null),
    ...days,
  ];
  for (let i = 0; i < padded.length; i += 7) {
    weeks.push(padded.slice(i, i + 7) as { date: string; count: number }[]);
  }

  const shade = (count: number) => {
    if (count === 0) return '#111923';
    const t = Math.min(count / max, 1);
    const alpha = 0.18 + t * 0.82;
    return `rgba(190,242,100,${alpha.toFixed(2)})`;
  };

  const monthLabels: { index: number; label: string }[] = [];
  weeks.forEach((week, i) => {
    const cell = week.find(Boolean);
    if (!cell) return;
    const m = new Date(cell.date).toLocaleString('en-US', { month: 'short', timeZone: 'UTC' });
    if (!monthLabels.length || monthLabels[monthLabels.length - 1].label !== m) {
      monthLabels.push({ index: i, label: m });
    }
  });

  return (
    <Box px={5} py={4} overflowX="auto" position="relative" css={{ maskImage: 'linear-gradient(to right, black 92%, transparent 100%)' }}>
      <Box minW={{ base: '420px', md: '0' }}>
        <Flex mb={1.5} position="relative" h="12px">
          {monthLabels.map((m) => (
            <Text
              key={`${m.label}-${m.index}`}
              position="absolute"
              left={`${(m.index / weeks.length) * 100}%`}
              fontSize="9px"
              color="mist.500"
              fontFamily="mono"
            >
              {m.label}
            </Text>
          ))}
        </Flex>
        <Flex gap="3px">
          {weeks.map((week, wi) => (
            <VStack key={wi} spacing="3px" flex="1" minW="5px" align="stretch">
              {Array.from({ length: 7 }).map((_, di) => {
                const cell = week[di];
                if (!cell) return <Box key={di} w="100%" aspectRatio="1" borderRadius="2px" bg="transparent" />;
                return (
                  <Tooltip key={cell.date} label={`${cell.date} · ${cell.count} touches`} hasArrow openDelay={80}>
                    <motion.div
                      initial={{ opacity: 0, scale: 0.6 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.25, delay: Math.min(wi * 0.006, 0.35) }}
                    >
                      <Box w="100%" aspectRatio="1" minW="5px" borderRadius="2px" bg={shade(cell.count)} />
                    </motion.div>
                  </Tooltip>
                );
              })}
            </VStack>
          ))}
        </Flex>
        <HStack mt={3} spacing={1.5} justify="flex-end">
          <Text fontSize="9px" color="mist.500" fontFamily="mono">
            less
          </Text>
          {[0, 0.25, 0.5, 0.75, 1].map((t) => (
            <Box key={t} w="9px" h="9px" borderRadius="2px" bg={shade(t * max)} />
          ))}
          <Text fontSize="9px" color="mist.500" fontFamily="mono">
            more
          </Text>
        </HStack>
      </Box>
    </Box>
  );
}

/* ---------- source bars ---------- */

export function SourceBars({ rows }: { rows: { label: string; value: number }[] }) {
  const max = Math.max(...rows.map((r) => r.value), 1);
  return (
    <VStack align="stretch" spacing={2.5} px={5} py={4}>
      {rows.map((r, i) => (
        <Flex key={r.label} align="center" gap={3}>
          <Text w="72px" fontSize="10.5px" color="mist.400" textTransform="capitalize">
            {r.label}
          </Text>
          <Box flex="1" h="14px" bg="ink.850" borderRadius="3px" overflow="hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${(r.value / max) * 100}%` }}
              transition={{ duration: 0.6, delay: i * 0.05 }}
              style={{ height: '100%', background: 'linear-gradient(90deg, #7FB824, #BEF264)', borderRadius: 3 }}
            />
          </Box>
          <Text w="34px" textAlign="right" fontSize="10.5px" fontFamily="mono" color="mist.300">
            {r.value}
          </Text>
        </Flex>
      ))}
    </VStack>
  );
}
