import { Box, Flex, Grid, SimpleGrid, Skeleton, Spinner, Text, VisuallyHidden } from '@chakra-ui/react';

function Bar({ w, h = '10px' }: { w: string; h?: string }) {
  return <Skeleton startColor="ink.800" endColor="ink.750" height={h} width={w} borderRadius="3px" />;
}

function Card({ children, ...rest }: React.ComponentProps<typeof Box>) {
  return (
    <Box bg="ink.900" borderWidth="1px" borderColor="ink.800" borderRadius="10px" {...rest}>
      {children}
    </Box>
  );
}

export default function Loading() {
  return (
    <Box aria-busy="true">
      <VisuallyHidden>
        <span role="status">Loading this page</span>
      </VisuallyHidden>

      <Flex align="flex-end" justify="space-between" gap={4} mb={6}>
        <Box>
          <Bar w="96px" h="9px" />
          <Box mt={3}>
            <Bar w="292px" h="20px" />
          </Box>
        </Box>
        <Flex align="center" gap={2} pb={0.5}>
          <Spinner size="xs" thickness="2px" color="lime.400" speed="0.65s" />
          <Text fontSize="10px" letterSpacing="0.16em" textTransform="uppercase" color="mist.500">
            Loading
          </Text>
        </Flex>
      </Flex>

      <SimpleGrid columns={{ base: 1, sm: 2, xl: 4 }} spacing={3}>
        {[0, 1, 2, 3].map((i) => (
          <Card key={i} p={4}>
            <Bar w="72px" h="9px" />
            <Box mt={3.5}>
              <Bar w="116px" h="22px" />
            </Box>
            <Box mt={3}>
              <Bar w="86px" h="9px" />
            </Box>
          </Card>
        ))}
      </SimpleGrid>

      <Grid templateColumns={{ base: '1fr', xl: '1.55fr 1fr' }} gap={3} mt={3}>
        <Card>
          <Flex align="center" justify="space-between" px={5} py={3.5} borderBottomWidth="1px" borderColor="ink.800">
            <Bar w="128px" h="9px" />
            <Bar w="56px" h="9px" />
          </Flex>
          <Box px={5} py={4}>
            <Bar w="100%" h="132px" />
            <Flex gap={3} mt={4}>
              {[0, 1, 2, 3, 4].map((i) => (
                <Box key={i} flex="1">
                  <Bar w="100%" h="8px" />
                </Box>
              ))}
            </Flex>
          </Box>
        </Card>

        <Card>
          <Flex align="center" justify="space-between" px={5} py={3.5} borderBottomWidth="1px" borderColor="ink.800">
            <Bar w="96px" h="9px" />
            <Bar w="40px" h="9px" />
          </Flex>
          <Box px={5} py={4}>
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <Flex key={i} align="center" gap={3} py={2.5} borderBottomWidth={i === 5 ? 0 : '1px'} borderColor="ink.800">
                <Box flex="1">
                  <Bar w={['70%', '58%', '76%', '64%', '52%', '68%'][i]} h="9px" />
                </Box>
                <Bar w="34px" h="9px" />
              </Flex>
            ))}
          </Box>
        </Card>
      </Grid>

      <Card mt={3}>
        <Flex align="center" justify="space-between" px={5} py={3.5} borderBottomWidth="1px" borderColor="ink.800">
          <Bar w="152px" h="9px" />
          <Bar w="64px" h="9px" />
        </Flex>
        <Box px={5} py={2}>
          {[0, 1, 2, 3, 4].map((i) => (
            <Flex key={i} align="center" gap={4} py={3} borderBottomWidth={i === 4 ? 0 : '1px'} borderColor="ink.800">
              <Bar w="76px" h="9px" />
              <Box flex="1">
                <Bar w={['62%', '74%', '56%', '68%', '60%'][i]} h="9px" />
              </Box>
              <Bar w="92px" h="9px" />
              <Bar w="48px" h="9px" />
            </Flex>
          ))}
        </Box>
      </Card>
    </Box>
  );
}
