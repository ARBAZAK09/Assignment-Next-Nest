'use client';

import { useState } from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Alert from '@mui/material/Alert';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import { useFormBuilder } from '@/context/FormBuilderContext';

/** Read-only view of the live schema JSON — proves the form is data-driven. */
export default function JsonPreview() {
  const { schema } = useFormBuilder();
  const [copied, setCopied] = useState(false);
  const json = JSON.stringify(schema, null, 2);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(json);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard may be unavailable */
    }
  };

  return (
    <Stack spacing={1.5}>
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Typography variant="h6">Live Schema JSON</Typography>
        <Button
          size="small"
          variant="outlined"
          startIcon={<ContentCopyIcon />}
          onClick={copy}
        >
          Copy
        </Button>
      </Stack>
      {copied && <Alert severity="success">Copied to clipboard</Alert>}
      <Box
        component="pre"
        sx={{
          m: 0,
          p: 2,
          borderRadius: 2,
          bgcolor: 'grey.900',
          color: 'grey.100',
          fontSize: 13,
          overflow: 'auto',
          maxHeight: 480,
        }}
      >
        {json}
      </Box>
    </Stack>
  );
}
