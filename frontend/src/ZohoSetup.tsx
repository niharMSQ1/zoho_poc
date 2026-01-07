import React, { useState } from 'react';
import axios from 'axios';

const ZohoSetup: React.FC = () => {
    const [clientId, setClientId] = useState('');
    const [clientSecret, setClientSecret] = useState('');
    const [redirectUri, setRedirectUri] = useState('');
    const [zohoUrl, setZohoUrl] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setZohoUrl('');

        const token = localStorage.getItem('access_token');
        if (!token) {
            alert("Not authenticated");
            return;
        }

        try {
            const response = await axios.post(
                'http://localhost:8000/api/zoho-url/',
                {
                    client_id: clientId,
                    client_secret: clientSecret, // Note: Not using secret in URL gen usually, but sending as requested
                    redirect_uri: redirectUri,
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            localStorage.setItem('zoho_client_id', clientId);
            localStorage.setItem('zoho_client_secret', clientSecret);
            localStorage.setItem('zoho_redirect_uri', redirectUri);

            setZohoUrl(response.data.zoho_url);
        } catch (error) {
            console.error('Error generating Zoho URL', error);
            alert('Failed to generate Zoho URL');
        }
    };

    return (
        <div style={{ maxWidth: '600px', margin: 'auto', padding: '1rem' }}>
            <h2>Zoho OAuth Setup</h2>
            <form onSubmit={handleSubmit}>
                <div style={{ marginBottom: '1rem' }}>
                    <label>Client ID:</label>
                    <input
                        type="text"
                        value={clientId}
                        onChange={(e) => setClientId(e.target.value)}
                        style={{ width: '100%', padding: '0.5rem' }}
                        required
                    />
                </div>
                <div style={{ marginBottom: '1rem' }}>
                    <label>Client Secret (Sent to backend but not used in URL):</label>
                    <input
                        type="text"
                        value={clientSecret}
                        onChange={(e) => setClientSecret(e.target.value)}
                        style={{ width: '100%', padding: '0.5rem' }}
                        required
                    />
                </div>
                <div style={{ marginBottom: '1rem' }}>
                    <label>Redirect URI:</label>
                    <input
                        type="text"
                        value={redirectUri}
                        onChange={(e) => setRedirectUri(e.target.value)}
                        style={{ width: '100%', padding: '0.5rem' }}
                        required
                    />
                </div>
                <button type="submit" style={{ padding: '0.5rem 1rem' }}>Get Authorization URL</button>
            </form>

            {zohoUrl && (
                <div style={{ marginTop: '2rem', padding: '1rem', border: '1px solid #ddd', borderRadius: '4px' }}>
                    <h3>Authorization URL Generated:</h3>
                    <p style={{ wordBreak: 'break-all', fontFamily: 'monospace' }}>{zohoUrl}</p>
                    <a href={zohoUrl} target="_blank" rel="noopener noreferrer" style={{ display: 'inline-block', marginTop: '10px', padding: '10px 20px', backgroundColor: '#007bff', color: 'white', textDecoration: 'none', borderRadius: '5px' }}>
                        Authorize with Zoho
                    </a>
                </div>
            )}
        </div>
    );
};

export default ZohoSetup;
