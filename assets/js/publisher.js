let currentMode = 'manual';
const contentEl = document.getElementById('content');
const previewEl = document.getElementById('preview');
const charCountEl = document.getElementById('charCount');

function setMode(mode) {
    currentMode = mode;
    document.getElementById('btnManual').className = mode === 'manual' ? 'py-3 rounded-lg bg-blue-600 text-white font-medium' : 'py-3 rounded-lg bg-white/10 text-gray-300 font-medium';
    document.getElementById('btnClaude').className = mode === 'claude' ? 'py-3 rounded-lg bg-purple-600 text-white font-medium' : 'py-3 rounded-lg bg-white/10 text-gray-300 font-medium';
    document.getElementById('claudePanel').style.display = mode === 'claude' ? 'block' : 'none';
}

contentEl.addEventListener('input', function() {
    const len = this.value.length;
    charCountEl.textContent = len + ' / 3000';
    previewEl.textContent = this.value || 'Seu post aparecerá aqui...';
    previewEl.className = this.value ? 'text-white text-sm whitespace-pre-wrap' : 'text-gray-500 text-sm';
});

async function generateWithClaude() {
    const prompt = document.getElementById('claudePrompt').value;
    if (!prompt) { alert('Digite um tema!'); return; }
    if (!window.API_CONFIG.claude.apiKey || window.API_CONFIG.claude.apiKey.startsWith('sk-ant-api03-...')) {
        alert('Configure sua Claude API key em api/config.js');
        return;
    }
    try {
        const response = await fetch('https://api.anthropic.com/v1/messages', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-api-key': window.API_CONFIG.claude.apiKey,
                'anthropic-version': '2023-06-01'
            },
            body: JSON.stringify({
                model: window.API_CONFIG.claude.model,
                max_tokens: window.API_CONFIG.claude.maxTokens,
                messages: [{ role: 'user', content: `Crie um post profissional para LinkedIn sobre: "${prompt}". Tom profissional, 500-800 caracteres, 2-3 emojis, call-to-action no final. Retorne APENAS o texto do post.` }]
            })
        });
        const data = await response.json();
        contentEl.value = data.content[0].text;
        contentEl.dispatchEvent(new Event('input'));
        alert('✨ Conteúdo gerado!');
    } catch (error) {
        alert('Erro: ' + error.message);
    }
}

async function publishPost() {
    const content = contentEl.value.trim();
    if (!content) { alert('Escreva algo primeiro!'); return; }
    if (!window.API_CONFIG.linkedin.accessToken) {
        alert('Configure seu LinkedIn token em api/config.js');
        return;
    }
    try {
        const response = await fetch('https://api.linkedin.com/v2/ugcPosts', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${window.API_CONFIG.linkedin.accessToken}`,
                'X-Restli-Protocol-Version': '2.0.0'
            },
            body: JSON.stringify({
                author: window.API_CONFIG.linkedin.personUrn,
                lifecycleState: 'PUBLISHED',
                specificContent: {
                    'com.linkedin.ugc.ShareContent': {
                        shareCommentary: { text: content },
                        shareMediaCategory: 'NONE'
                    }
                },
                visibility: { 'com.linkedin.ugc.MemberNetworkVisibility': 'PUBLIC' }
            })
        });
        if (response.ok) {
            alert('✅ Publicado com sucesso!');
            contentEl.value = '';
            contentEl.dispatchEvent(new Event('input'));
        } else {
            throw new Error('LinkedIn API erro: ' + response.status);
        }
    } catch (error) {
        alert('Erro: ' + error.message);
    }
}
