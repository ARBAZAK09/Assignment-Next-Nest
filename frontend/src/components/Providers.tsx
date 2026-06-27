'use client';

import { AppRouterCacheProvider } from '@mui/material-nextjs/v14-appRouter';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import theme from '@/theme';
import { FormBuilderProvider } from '@/context/FormBuilderContext';

/** Wraps the app with MUI (SSR-safe cache + theme) and the form-builder store. */
export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <AppRouterCacheProvider options={{ key: 'mui' }}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <FormBuilderProvider>{children}</FormBuilderProvider>
      </ThemeProvider>
    </AppRouterCacheProvider>
  );
}
