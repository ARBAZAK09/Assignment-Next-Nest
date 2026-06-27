'use client';

import { useState } from 'react';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import DynamicFormIcon from '@mui/icons-material/DynamicForm';
import { useFormBuilder } from '@/context/FormBuilderContext';
import DynamicForm from '@/components/DynamicForm';
import SchemaDesigner from '@/components/SchemaDesigner';
import JsonPreview from '@/components/JsonPreview';
import SubmissionsList from '@/components/SubmissionsList';

export default function HomePage() {
  const { schema, submissions, hydrated, addSubmission } = useFormBuilder();
  const [tab, setTab] = useState(0);

  return (
    <Box sx={{ minHeight: '100vh', pb: 8 }}>
      <AppBar position="static" elevation={0} color="primary">
        <Toolbar>
          <DynamicFormIcon sx={{ mr: 1.5 }} />
          <Box sx={{ flexGrow: 1 }}>
            <Typography variant="h6" lineHeight={1.2}>
              Dynamic Form Builder
            </Typography>
            <Typography variant="caption" sx={{ opacity: 0.85 }}>
              JSON-driven forms · Next.js · TypeScript · MUI
            </Typography>
          </Box>
        </Toolbar>
      </AppBar>

      <Container maxWidth="md" sx={{ mt: { xs: 3, md: 5 } }}>
        <Paper elevation={2} sx={{ borderRadius: 3, overflow: 'hidden' }}>
          <Tabs
            value={tab}
            onChange={(_, v) => setTab(v)}
            variant="scrollable"
            scrollButtons="auto"
            sx={{ borderBottom: 1, borderColor: 'divider', px: 1 }}
          >
            <Tab label="Form" />
            <Tab label="Designer" />
            <Tab label="JSON" />
            <Tab
              label={
                <Stack direction="row" spacing={1} alignItems="center">
                  <span>Submissions</span>
                  {submissions.length > 0 && (
                    <Chip label={submissions.length} size="small" />
                  )}
                </Stack>
              }
            />
          </Tabs>

          <Box sx={{ p: { xs: 2, md: 4 } }}>
            {!hydrated ? (
              <Stack alignItems="center" sx={{ py: 6 }}>
                <CircularProgress />
              </Stack>
            ) : (
              <>
                {tab === 0 && (
                  <Stack spacing={2}>
                    <Box>
                      <Typography variant="h5">{schema.title}</Typography>
                      {schema.description && (
                        <Typography variant="body2" color="text.secondary">
                          {schema.description}
                        </Typography>
                      )}
                    </Box>
                    <DynamicForm
                      schema={schema}
                      onSubmitValues={addSubmission}
                    />
                  </Stack>
                )}
                {tab === 1 && <SchemaDesigner />}
                {tab === 2 && <JsonPreview />}
                {tab === 3 && <SubmissionsList />}
              </>
            )}
          </Box>
        </Paper>

        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ display: 'block', textAlign: 'center', mt: 3 }}
        >
          Schema and submissions are persisted in your browser&apos;s local
          storage.
        </Typography>
      </Container>
    </Box>
  );
}
