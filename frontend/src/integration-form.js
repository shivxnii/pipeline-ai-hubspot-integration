import { useState } from 'react';
import {
    Box,
    Autocomplete,
    TextField,
    Paper,
    Typography,
    Stack,
    Divider,
    Avatar,
} from '@mui/material';
import { AirtableIntegration } from './integrations/airtable';
import { NotionIntegration } from './integrations/notion';
import { HubspotIntegration } from './integrations/hubspot';
import { DataForm } from './data-form';

const integrationMapping = {
    'Notion': NotionIntegration,
    'Airtable': AirtableIntegration,
    'Hubspot': HubspotIntegration,
};

export const IntegrationForm = () => {
    const [integrationParams, setIntegrationParams] = useState({});
    const [user, setUser] = useState('TestUser');
    const [org, setOrg] = useState('TestOrg');
    const [currType, setCurrType] = useState(null);
    const CurrIntegration = integrationMapping[currType];

  return (
    <Paper
        elevation={0}
        sx={{
            width: '100%',
            maxWidth: 480,
            p: { xs: 3, sm: 4 },
            border: '1px solid',
            borderColor: 'grey.200',
            boxShadow: '0 10px 40px -12px rgba(31, 41, 55, 0.15)',
        }}
    >
        <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 3 }}>
            <Avatar sx={{ bgcolor: 'primary.main', width: 40, height: 40, fontSize: '1.2rem' }}>
                🔗
            </Avatar>
            <Box>
                <Typography variant="h5" sx={{ fontSize: '1.25rem', lineHeight: 1.2 }}>
                    Integration Hub
                </Typography>
                <Typography variant="body2" color="text.secondary">
                    Connect and pull data from a provider
                </Typography>
            </Box>
        </Stack>

        <Stack spacing={2.5}>
            <TextField
                label="User"
                value={user}
                onChange={(e) => setUser(e.target.value)}
                fullWidth
                size="small"
            />
            <TextField
                label="Organization"
                value={org}
                onChange={(e) => setOrg(e.target.value)}
                fullWidth
                size="small"
            />
            <Autocomplete
                id="integration-type"
                options={Object.keys(integrationMapping)}
                fullWidth
                size="small"
                renderInput={(params) => <TextField {...params} label="Integration Type" />}
                onChange={(e, value) => setCurrType(value)}
            />
        </Stack>

        {currType &&
        <>
            <Divider sx={{ my: 3 }} />
            <Box>
                <CurrIntegration user={user} org={org} integrationParams={integrationParams} setIntegrationParams={setIntegrationParams} />
            </Box>
        </>
        }

        {integrationParams?.credentials &&
        <>
            <Divider sx={{ my: 3 }} />
            <DataForm integrationType={integrationParams?.type} credentials={integrationParams?.credentials} />
        </>
        }
    </Paper>
  );
}