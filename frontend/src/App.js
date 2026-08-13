import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import Box from '@mui/material/Box';
import { IntegrationForm } from './integration-form';

const theme = createTheme({
  palette: {
    primary: { main: '#4f46e5' },
    success: { main: '#16a34a' },
    background: { default: '#f4f5fb' },
  },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily: [
      '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'Roboto',
      '"Helvetica Neue"', 'Arial', 'sans-serif',
    ].join(','),
    h5: { fontWeight: 700 },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: { textTransform: 'none', fontWeight: 600, borderRadius: 8 },
      },
    },
    MuiPaper: {
      styleOverrides: { root: { backgroundImage: 'none' } },
    },
  },
});

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box
        sx={{
          minHeight: '100vh',
          width: '100%',
          background: 'linear-gradient(135deg, #eef0fb 0%, #f9fafc 60%, #eef6f4 100%)',
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'center',
          py: { xs: 4, sm: 8 },
          px: 2,
        }}
      >
        <IntegrationForm />
      </Box>
    </ThemeProvider>
  );
}

export default App;