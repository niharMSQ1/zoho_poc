import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

const ZohoCallback: React.FC = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const [status, setStatus] = useState<'processing' | 'success' | 'error'>('processing');
    const [tokens, setTokens] = useState<any>(null);
    const [employeeData, setEmployeeData] = useState<any>(null);
    const [errorMsg, setErrorMsg] = useState('');

    useEffect(() => {
        const code = searchParams.get('code');
        const error = searchParams.get('error');

        if (error) {
            setStatus('error');
            setErrorMsg(`Zoho Error: ${error}`);
            return;
        }

        if (!code) {
            setStatus('error');
            setErrorMsg('No code found in URL');
            return;
        }

        const exchangeToken = async () => {
            const token = localStorage.getItem('access_token');
            const clientId = localStorage.getItem('zoho_client_id');
            const clientSecret = localStorage.getItem('zoho_client_secret');
            const redirectUri = localStorage.getItem('zoho_redirect_uri');

            if (!token || !clientId || !clientSecret || !redirectUri) {
                setStatus('error');
                setErrorMsg('Missing configuration or authentication. Please try setup again.');
                return;
            }

            try {
                const response = await axios.put(
                    'http://localhost:8000/api/zoho-url/',
                    {
                        code,
                        client_id: clientId,
                        client_secret: clientSecret,
                        redirect_uri: redirectUri
                    },
                    {
                        headers: { Authorization: `Bearer ${token}` }
                    }
                );

                setTokens(response.data);

                // Fetch Employee Data
                if (response.data.access_token) {
                    try {
                        const employeeRes = await axios.post(
                            'http://localhost:8000/api/zoho-employees/',
                            {
                                zoho_access_token: response.data.access_token,
                                api_domain: response.data.api_domain // Pass domain if available
                            },
                            {
                                headers: { Authorization: `Bearer ${token}` }
                            }
                        );
                        setEmployeeData(employeeRes.data);
                    } catch (empErr: any) {
                        console.error("Employee fetch failed", empErr);
                        setErrorMsg("Tokens received, but failed to fetch employee data.");
                        // Don't set status to error, still show tokens if we have them
                    }
                }

                setStatus('success');
                // Optional: Clear sensitive data from local storage if desired, keeping for now for debugging/re-use if needed
                // localStorage.removeItem('zoho_client_id'); ...
            } catch (err: any) {
                console.error("Token exchange failed", err);
                setStatus('error');
                setErrorMsg(err.response?.data?.error || 'Failed to exchange token');
            }
        };

        exchangeToken();
    }, [searchParams]);

    return (
        <div style={{ padding: '2rem', textAlign: 'center' }}>
            <h2>Zoho Authorization Callback</h2>

            {status === 'processing' && <p>Processing authorization code...</p>}

            {status === 'success' && (
                <div style={{ color: 'green', textAlign: 'left' }}>
                    <h3>Success!</h3>

                    {employeeData ? (
                        <div style={{ marginBottom: '1rem', border: '1px solid #ccc', padding: '1rem' }}>
                            <h4>Employee Data</h4>
                            <pre style={{ background: '#f9f9f9', padding: '1rem', overflow: 'auto' }}>
                                {JSON.stringify(employeeData, null, 2)}
                            </pre>
                        </div>
                    ) : (
                        <p>No employee data fetched.</p>
                    )}

                    <h4>Zoho Tokens</h4>
                    <pre style={{ background: '#f0f0f0', padding: '1rem', overflow: 'auto' }}>
                        {JSON.stringify(tokens, null, 2)}
                    </pre>
                    <button onClick={() => navigate('/zoho-setup')}>Back to Setup</button>
                </div>
            )}

            {status === 'error' && (
                <div style={{ color: 'red' }}>
                    <h3>Error</h3>
                    <p>{errorMsg}</p>
                    <button onClick={() => navigate('/zoho-setup')}>Try Again</button>
                </div>
            )}
        </div>
    );
};

export default ZohoCallback;
