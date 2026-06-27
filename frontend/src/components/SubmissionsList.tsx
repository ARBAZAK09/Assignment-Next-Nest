'use client';

import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableRow from '@mui/material/TableRow';
import Chip from '@mui/material/Chip';
import DeleteSweepIcon from '@mui/icons-material/DeleteSweep';
import { useFormBuilder } from '@/context/FormBuilderContext';
import { fieldKey } from '@/lib/fieldUtils';

/**
 * Shows submissions persisted in localStorage. Keys are mapped back to their
 * current field labels for readability.
 */
export default function SubmissionsList() {
  const { schema, submissions, clearSubmissions } = useFormBuilder();

  const labelFor = (key: string): string => {
    const field = schema.fields.find((f) => fieldKey(f) === key);
    return field?.name ?? key;
  };

  const render = (value: unknown): string => {
    if (typeof value === 'boolean') return value ? 'Yes' : 'No';
    if (value === '' || value === null || value === undefined) return '—';
    return String(value);
  };

  if (submissions.length === 0) {
    return (
      <Typography color="text.secondary">
        No submissions yet. Fill in the form and submit — entries are saved to
        local storage.
      </Typography>
    );
  }

  return (
    <Stack spacing={2}>
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
      >
        <Typography variant="h6">
          Submissions{' '}
          <Chip label={submissions.length} size="small" color="primary" />
        </Typography>
        <Button
          color="error"
          variant="outlined"
          startIcon={<DeleteSweepIcon />}
          onClick={clearSubmissions}
        >
          Clear All
        </Button>
      </Stack>

      {submissions.map((submission) => (
        <Card key={submission.id} variant="outlined">
          <CardContent>
            <Typography variant="caption" color="text.secondary">
              {new Date(submission.submittedAt).toLocaleString()}
            </Typography>
            <Table size="small">
              <TableBody>
                {Object.entries(submission.values).map(([key, value]) => (
                  <TableRow key={key}>
                    <TableCell sx={{ fontWeight: 600, width: '40%' }}>
                      {labelFor(key)}
                    </TableCell>
                    <TableCell>{render(value)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      ))}
    </Stack>
  );
}
