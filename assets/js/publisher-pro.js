// ====================================
// LINKEDIN PUBLISHER PRO
// Features: Claude AI, Agendamento, Mídia, Artigos, Analytics
// ====================================

let currentMode = 'manual';
let currentPostType = 'TEXT';
let uploadedImage = null;
let uploadedImageUrl = null;

const contentEl = document.getElementById('content');
const previewEl = document.getElementById('preview');
const charCountEl = document.getElementById('charCount');

// ====================================
// INITIALIZATION
// ====================================
if (!localStorage.getItem('auth_token')) window.location.href = 'index.html';
loadStats();

// ====================================
// MODE CONTROL
// ====================================
function setMode(mode) {
    currentMode = mode;
    document.getElementById('btnManual').className = mode === 'manual' 
        ? 'py-3 rounded-lg bg-blue-600 text-white font-medium' 
        : 'py-3 rounded-lg bg-white/10 text-gray-300 font-medium';
    document.getElementById('btnClaude').className = mode === 'claude' 
        ? 'py-3 rounded-lg bg-purple-600 text-white font-medium' 
        : 'py-3 rounded-lg bg-white/10 text-gray-300 font-medium';
    document.getElementById('claudePanel').style.display = mode === 'claude' ? 'block' : 'none';
}

// ====================================
// POST TYPE CONTROL
// ====================================
function setPostType(type) {
    currentPostType = type;
    document.getElementById('btnText').className = type === 'TEXT' ? 'py-3 rounded-lg bg-blue-600 text-white font-medium text-sm' : 'py-3 rounded-lg bg-white/10 text-gray-300 font-medium text-sm';
    document.getElementById('btnImage').className = type === 'IMAGE' ? 'py-3 rounded-lg bg-blue-600 text-white font-medium text-sm' : 'py-3 rounded-lg bg-white/10 text-gray-300 font-medium text-sm';
    document.getElementById('btnArticle').className = type === 'ARTICLE' ? 'py-3 rounded-lg bg-blue-600 text-white font-medium text-sm' : 'py-3 rounded-lg bg-white/10 text-gray-300 font-medium text-sm';
    
    document.getElementById('imagePanel').style.display = type === 'IMAGE' ? 'block' : 'none';
    document.getElementById('articlePanel').style.display = type === 'ARTICLE' ? 'block' : 'none';
}

// ====================================
// CONTENT PREVIEW
// ====================================
contentEl.addEventListener('input', function() {
    const len = this.value.length;
    charCountEl.textContent = len + ' / 3000';
    charCountEl.className = len > 2500 ? 'text-sm text-red-400' : 'text-sm text-gray-400';
    previewEl.textContent = this.value || 'Seu post aparecerá aqui...';
    previewEl.className = this.value ? 'text-white text-sm whitespace-pre-wrap' : 'text-gray-500 text-sm';
});

// ====================================
// IMAGE UPLOAD
// ====================================
function handleImageUpload(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    if (file.size > 10 * 1024 * 1024) {
        showToast('error', 'Imagem muito grande! Max 10MB');
        return;
    }
    
    uploadedImage = file;
    const reader = new FileReader();
    reader.onload = function(e) {
        uploadedImageUrl = e.target.result;
        document.getElementById('imagePreview').src = uploadedImageUrl;
        document.getElementById('imagePreviewContainer').style.display = 'block';
        document.getElementById('previewImage').src = uploadedImageUrl;
        document.getElementById('previewImage').style.display = 'block';
        document.getElementById('imageLabel').textContent = '✅ ' + file.name;
    };
    reader.readAsDataURL(file);
}

function removeImage() {
    uploadedImage = null;
    uploadedImageUrl = null;
    document.getElementById('imageFile').value = '';
    document.getElementById('imagePreviewContainer').style.display = 'none';
    document.getElementById('previewImage').style.display = 'none';
    document.getElementById('imageLabel').textContent = '📸 Clique para escolher imagem';
}

// ====================================
// SCHEDULE TOGGLE
// ====================================
function toggleSchedule() {
    const checked = document.getElementById('scheduleCheck').checked;
    document.getElementById('schedulePanel').style.display = checked ? 'block' : 'none';
    document.getElementById('btnPublish').innerHTML = checked ? '📅 Agendar Publicação' : '🚀 Publicar Agora';
}

// ====================================
// CLAUDE AI GENERATION
// ====================================
async function generateWithClaude() {
    const prompt = document.getElementById('claudePrompt').value.trim();
    const tone = document.getElementById('claudeTone').value;
    
    if (!prompt) {
        showToast('error', 'Digite um tema para gerar conteúdo!');
        return;
    }
    
    if (!window.API_CONFIG.claude.apiKey || window.API_CONFIG.claude.apiKey.startsWith('sk-ant-api03-...')) {
        showToast('error', 'Configure sua Claude API key em api/config.js');
        return;
    }
    
    const btn = document.getElementById('btnGenerate');
    btn.innerHTML = '⏳ Gerando...';
    btn.disabled = true;
    
    const toneMap = {
        'profissional': 'profissional e técnico',
        'inspirador': 'inspirador e motivacional',
        'educativo': 'educativo e didático',
        'storytelling': 'narrativo com storytelling'
    };
    
    const systemPrompt = `Você é o Rafael Veloso, desenvolvedor Business Intelligence com 10+ anos de experiência em Qlik, Power BI, SQL e Cloud.

Crie um post profissional para LinkedIn sobre: "${prompt}"

Requisitos:
- Tom: ${toneMap[tone]}
- Tamanho: entre 500-800 caracteres
- Incluir 2-3 emojis relevantes
- Formato: texto corrido, sem bullet points
- Call-to-action sutil no final
- Hashtags: #BusinessIntelligence #DataAnalytics #Qlik

Retorne APENAS o texto do post, sem aspas ou formatação extra.`;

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
                messages: [{ role: 'user', content: systemPrompt }]
            })
        });
        
        if (!response.ok) throw new Error(`Claude API erro: ${response.status}`);
        
        const data = await response.json();
        contentEl.value = data.content[0].text;
        contentEl.dispatchEvent(new Event('input'));
        showToast('success', '✨ Conteúdo gerado com sucesso!');
        
    } catch (error) {
        showToast('error', `Erro ao gerar: ${error.message}`);
    } finally {
        btn.innerHTML = '🪄 Gerar Conteúdo';
        btn.disabled = false;
    }
}

// ====================================
// PUBLISH POST
// ====================================
async function publishPost() {
    const content = contentEl.value.trim();
    const isScheduled = document.getElementById('scheduleCheck').checked;
    const scheduleTime = document.getElementById('scheduleTime').value;
    
    if (!content) {
        showToast('error', 'Escreva algo primeiro!');
        return;
    }
    
    if (currentPostType === 'ARTICLE') {
        const title = document.getElementById('articleTitle').value.trim();
        const body = document.getElementById('articleBody').value.trim();
        if (!title || !body) {
            showToast('error', 'Preencha título e corpo do artigo!');
            return;
        }
    }
    
    if (isScheduled) {
        if (!scheduleTime) {
            showToast('error', 'Escolha data e hora para agendar!');
            return;
        }
        schedulePost(content);
        return;
    }
    
    if (currentPostType === 'IMAGE' && uploadedImage) {
        await publishWithImage(content);
    } else if (currentPostType === 'ARTICLE') {
        await publishArticle();
    } else {
        await publishTextPost(content);
    }
}

// ====================================
// PUBLISH TEXT POST
// ====================================
async function publishTextPost(content) {
    if (!window.API_CONFIG.linkedin.accessToken) {
        showToast('error', 'Configure seu LinkedIn token em api/config.js');
        return;
    }
    
    const btn = document.getElementById('btnPublish');
    btn.innerHTML = '⏳ Publicando...';
    btn.disabled = true;
    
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
        
        if (!response.ok) throw new Error(`LinkedIn API erro: ${response.status}`);
        
        saveToHistory(content, 'TEXT', 'published');
        showToast('success', '✅ Publicado com sucesso!');
        setTimeout(() => window.location.href = 'home.html', 2000);
        
    } catch (error) {
        showToast('error', `Erro: ${error.message}`);
    } finally {
        btn.innerHTML = '🚀 Publicar Agora';
        btn.disabled = false;
    }
}

// ====================================
// PUBLISH WITH IMAGE
// ====================================
async function publishWithImage(content) {
    showToast('info', '📸 Upload de imagem em desenvolvimento...');
    // TODO: Implementar upload de imagem via LinkedIn Assets API
    // Requer 3 etapas: registerUpload, upload binary, create post with asset
}

// ====================================
// PUBLISH ARTICLE
// ====================================
async function publishArticle() {
    const title = document.getElementById('articleTitle').value.trim();
    const body = document.getElementById('articleBody').value.trim();
    
    showToast('info', '📰 Artigos nativos em desenvolvimento...');
    // TODO: Implementar via LinkedIn Articles API
}

// ====================================
// SCHEDULE POST
// ====================================
function schedulePost(content) {
    const scheduleTime = document.getElementById('scheduleTime').value;
    const scheduledPosts = JSON.parse(localStorage.getItem('scheduled_posts') || '[]');
    
    scheduledPosts.push({
        id: Date.now(),
        content: content,
        type: currentPostType,
        scheduledFor: scheduleTime,
        createdAt: new Date().toISOString(),
        status: 'scheduled'
    });
    
    localStorage.setItem('scheduled_posts', JSON.stringify(scheduledPosts));
    showToast('success', '📅 Post agendado com sucesso!');
    setTimeout(() => window.location.href = 'scheduled.html', 2000);
}

// ====================================
// SAVE TO HISTORY
// ====================================
function saveToHistory(content, type, status) {
    const posts = JSON.parse(localStorage.getItem('linkedin_posts') || '[]');
    posts.unshift({
        id: Date.now(),
        content: content,
        type: type,
        status: status,
        date: new Date().toISOString(),
        impressions: 0,
        likes: 0,
        comments: 0,
        shares: 0
    });
    localStorage.setItem('linkedin_posts', JSON.stringify(posts));
}

// ====================================
// LOAD STATS
// ====================================
function loadStats() {
    const posts = JSON.parse(localStorage.getItem('linkedin_posts') || '[]');
    const scheduled = JSON.parse(localStorage.getItem('scheduled_posts') || '[]');
    
    const thisMonth = posts.filter(p => {
        const d = new Date(p.date);
        const now = new Date();
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    }).length;
    
    document.getElementById('statsMonth').textContent = thisMonth;
    document.getElementById('statsScheduled').textContent = scheduled.filter(s => s.status === 'scheduled').length;
}

// ====================================
// TOAST NOTIFICATIONS
// ====================================
function showToast(type, message) {
    const toast = document.getElementById('toast');
    const colors = {
        success: 'bg-green-500',
        error: 'bg-red-500',
        info: 'bg-blue-500'
    };
    toast.className = `fixed bottom-6 right-6 px-6 py-4 rounded-xl text-white font-medium shadow-2xl z-50 ${colors[type]}`;
    toast.textContent = message;
    toast.style.display = 'block';
    setTimeout(() => toast.style.display = 'none', 4000);
}
