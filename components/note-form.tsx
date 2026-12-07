'use client';

import { useState, useTransition } from 'react';
import { Box, Button, Textarea, Text, HStack, useToast } from '@chakra-ui/react';
import { logNote } from '@/app/actions';

export function NoteForm({ contactId }: { contactId: string }) {
  const [value, setValue] = useState('');
  const [pending, startTransition] = useTransition();
  const toast = useToast();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(() => {
      logNote(contactId, value).then((res) => {
        if (res.ok) {
          setValue('');
          toast({ title: 'Note logged', status: 'success', duration: 1600, position: 'bottom-right' });
        } else {
          toast({ title: res.error, status: 'error', duration: 2200, position: 'bottom-right' });
        }
      });
    });
  };

  return (
    <Box as="form" onSubmit={submit} px={5} py={4} borderTopWidth="1px" borderColor="ink.800">
      <Textarea
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="What happened on the call? Anything the next person needs to know."
        rows={2}
        fontSize="12px"
        bg="ink.900"
        borderColor="ink.700"
        _focusVisible={{ borderColor: 'lime.500', boxShadow: '0 0 0 1px #A3E635' }}
        resize="vertical"
      />
      <HStack mt={2} justify="space-between">
        <Text fontSize="10px" color="mist.500">
          Writes a note activity and moves the contact's last touch to now.
        </Text>
        <Button type="submit" size="xs" h="26px" isLoading={pending} loadingText="Saving" isDisabled={value.trim().length < 3}>
          Log note
        </Button>
      </HStack>
    </Box>
  );
}
