const API_CONFIG = {
    claude: {
        apiKey: 'sk-ant-api03-...', // SUA ANTHROPIC API KEY
        model: 'claude-sonnet-4-20250514',
        maxTokens: 2000
    },
    linkedin: {
        accessToken: '', // SEU LINKEDIN ACCESS TOKEN
        personUrn: 'urn:li:person:...' // SEU PERSON URN
    }
};
window.API_CONFIG = API_CONFIG;
