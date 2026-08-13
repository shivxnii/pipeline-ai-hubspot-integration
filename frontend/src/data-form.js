import { useState } from 'react';
import {
    Box,
    Button,
    Stack,
    Typography,
    Paper,
} from '@mui/material';
import axios from 'axios';

const endpointMapping = {
    'Notion': 'notion',
    'Airtable': 'airtable',
    'Hubspot': 'hubspot',
};

export const DataForm = ({ integrationType, credentials }) => {
    const [loadedData, setLoadedData] = useState(null);
    const endpoint = endpointMapping[integrationType];

    const handleLoad = async () => {
        try {
            const formData = new FormData();
            formData.append('credentials', JSON.stringify(credentials));
            const response = await axios.post(`http://localhost:8000/integrations/${endpoint}/load`, formData);
            const data = response.data;
            setLoadedData(data);
        } catch (e) {
            alert(e?.response?.data?.detail);
        }
    }

    return (
        <Box width='100%'>
            <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600 }}>
                Loaded Data
            </Typography>
            <Paper
                variant="outlined"
                sx={{
                    minHeight: 90,
                    maxHeight: 240,
                    overflow: 'auto',
                    p: 1.5,
                    bgcolor: 'grey.50',
                    borderColor: 'grey.200',
                }}
            >
                <Typography
                    component="pre"
                    sx={{
                        fontFamily: 'monospace',
                        fontSize: '0.8rem',
                        whiteSpace: 'pre-wrap',
                        wordBreak: 'break-word',
                        m: 0,
                        color: loadedData ? 'text.primary' : 'text.disabled',
                    }}
                >
                    {loadedData ? JSON.stringify(loadedData, null, 2) : 'No data loaded yet'}
                </Typography>
            </Paper>
            <Stack direction="row" spacing={1.5} sx={{ mt: 2 }}>
                <Button onClick={handleLoad} variant="contained" fullWidth>
                    Load Data
                </Button>
                <Button onClick={() => setLoadedData(null)} variant="outlined" fullWidth>
                    Clear Data
                </Button>
            </Stack>
        </Box>
    );
}