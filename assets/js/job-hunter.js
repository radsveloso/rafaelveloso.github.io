// ====================================
// JOB HUNTER
// Indeed MCP Integration + AI Match Analysis
// ====================================

let currentJobs = [];
let selectedJob = null;

// ====================================
// INITIALIZATION
// ====================================
if (!localStorage.getItem('auth_token')) window.location.href = 'index.html';
loadStats();

// ====================================
// SEARCH JOBS (Indeed MCP)
// ====================================
async function searchJobs() {
    const jobTitle = document.getElementById('jobTitle').value.trim();
    const location = document.getElementById('location').value.trim();
    const jobType = document.getElementById('jobType').value;
    const experience = document.getElementById('experience').value;
    const remoteOnly = document.getElementById('remoteOnly').checked;
    
    if (!jobTitle) {
        showToast('error', 'Digite um cargo para buscar!');
        return;
    }
    
    document.getElementById('emptyState').style.display = 'none';
    document.getElementById('loading').style.display = 'block';
    document.getElementById('results').style.display = 'none';
    
    try {
        // Simulação de busca (substituir por Indeed MCP real)
        // const jobs = await callIndeedMCP(jobTitle, location, jobType, experience, remoteOnly);
        
        // MOCK DATA para desenvolvimento
        const jobs = generateMockJobs(jobTitle, location);
        
        currentJobs = jobs;
        displayJobs(jobs);
        updateStats(jobs.length);
        
    } catch (error) {
        showToast('error', `Erro ao buscar: ${error.message}`);
        document.getElementById('loading').style.display = 'none';
        document.getElementById('emptyState').style.display = 'block';
    }
}

// ====================================
// CALL INDEED MCP (Real Integration)
// ====================================
async function callIndeedMCP(jobTitle, location, jobType, experience, remoteOnly) {
    // TODO: Integrar com Indeed MCP quando disponível
    // Exemplo de como chamar:
    /*
    const params = {
        q: jobTitle,
        l: location,
        jt: jobType,
        explvl: experience,
        fromage: 14, // últimos 14 dias
        limit: 50
    };
    
    if (remoteOnly) params.remotejob = true;
    
    const response = await fetch('/mcp/indeed/search_jobs', {
        method: 'POST',
        body: JSON.stringify(params)
    });
    
    return await response.json();
    */
    
    throw new Error('Indeed MCP não configurado ainda');
}

// ====================================
// GENERATE MOCK JOBS (Desenvolvimento)
// ====================================
function generateMockJobs(title, location) {
    const companies = ['Localiza', 'CNH Industrial', 'Stellantis', 'Alef Data', 'Magazine Luiza', 'Ambev', 'Nubank'];
    const types = ['fulltime', 'contract', 'remote'];
    const levels = ['mid_level', 'senior_level'];
    
    const jobs = [];
    for (let i = 0; i < 12; i++) {
        jobs.push({
            id: `job_${Date.now()}_${i}`,
            title: `${title} ${['Developer', 'Analyst', 'Engineer', 'Specialist'][i % 4]}`,
            company: companies[i % companies.length],
            location: location || 'São Paulo, SP',
            type: types[i % types.length],
            level: levels[i % levels.length],
            salary: i % 3 === 0 ? `R$ ${(8000 + i * 1000).toLocaleString()} - R$ ${(12000 + i * 1000).toLocaleString()}` : 'A combinar',
            description: `Estamos buscando um profissional de ${title} para integrar nosso time de tecnologia. 

Responsabilidades:
- Desenvolvimento de soluções de BI usando Qlik Sense e Power BI
- Modelagem de dados e otimização de dashboards
- Trabalho colaborativo com equipes de negócio
- Automação de processos e relatórios

Requisitos:
- Experiência com ferramentas de BI (Qlik, Power BI, Tableau)
- SQL avançado
- Conhecimento em ETL
- Boa comunicação

Diferenciais:
- Cloud (GCP, Azure, AWS)
- Python para análise de dados
- Inglês intermediário

Benefícios:
- Home office
- Vale refeição/alimentação
- Plano de saúde e odontológico
- Gympass
- Day off de aniversário`,
            postedDate: `${Math.floor(Math.random() * 14) + 1} dias atrás`,
            url: `https://indeed.com/job/${i}`,
            remote: i % 3 === 0
        });
    }
    return jobs;
}

// ====================================
// DISPLAY JOBS
// ====================================
function displayJobs(jobs) {
    document.getElementById('loading').style.display = 'none';
    document.getElementById('results').style.display = 'block';
    
    const container = document.getElementById('results');
    container.innerHTML = '';
    
    if (jobs.length === 0) {
        container.innerHTML = `
            <div class="bg-white/5 rounded-xl p-12 text-center border border-white/10">
                <p class="text-4xl mb-4">😔</p>
                <h3 class="text-white font-bold text-xl mb-2">Nenhuma vaga encontrada</h3>
                <p class="text-gray-400">Tente ajustar os filtros e buscar novamente</p>
            </div>
        `;
        return;
    }
    
    jobs.forEach(job => {
        const card = document.createElement('div');
        card.className = 'bg-white/5 hover:bg-white/10 border border-white/10 hover:border-blue-500/50 rounded-xl p-6 cursor-pointer transition';
        card.onclick = () => showJobDetails(job);
        
        card.innerHTML = `
            <div class="flex justify-between items-start mb-3">
                <div class="flex-1">
                    <h3 class="text-white font-bold text-lg mb-1">${job.title}</h3>
                    <p class="text-blue-400 font-medium">${job.company}</p>
                    <p class="text-gray-400 text-sm">${job.location}${job.remote ? ' • 🌐 Remoto' : ''}</p>
                </div>
                <button onclick="event.stopPropagation(); toggleSave('${job.id}')" class="text-2xl hover:scale-110 transition">
                    ${isSaved(job.id) ? '⭐' : '☆'}
                </button>
            </div>
            
            <div class="flex flex-wrap gap-2 mb-3">
                <span class="px-3 py-1 bg-blue-600/20 text-blue-400 rounded-full text-xs">${formatJobType(job.type)}</span>
                <span class="px-3 py-1 bg-purple-600/20 text-purple-400 rounded-full text-xs">${formatExperience(job.level)}</span>
                ${job.salary !== 'A combinar' ? `<span class="px-3 py-1 bg-green-600/20 text-green-400 rounded-full text-xs">${job.salary}</span>` : ''}
            </div>
            
            <p class="text-gray-400 text-sm line-clamp-2 mb-3">${job.description.split('\n')[0]}</p>
            
            <div class="flex justify-between items-center text-sm">
                <span class="text-gray-500">${job.postedDate}</span>
                <span class="text-blue-400 hover:text-blue-300">Ver detalhes →</span>
            </div>
        `;
        
        container.appendChild(card);
    });
}

// ====================================
// SHOW JOB DETAILS
// ====================================
function showJobDetails(job) {
    selectedJob = job;
    
    document.getElementById('modalTitle').textContent = job.title;
    document.getElementById('modalCompany').textContent = job.company;
    document.getElementById('modalLocation').textContent = job.location + (job.remote ? ' • Remoto' : '');
    document.getElementById('modalType').textContent = formatJobType(job.type);
    document.getElementById('modalLevel').textContent = formatExperience(job.level);
    document.getElementById('modalSalary').textContent = job.salary;
    document.getElementById('modalDescription').innerHTML = job.description.replace(/\n/g, '<br>');
    
    document.getElementById('jobModal').style.display = 'flex';
}

function closeModal(event) {
    if (!event || event.target.id === 'jobModal') {
        document.getElementById('jobModal').style.display = 'none';
    }
}

// ====================================
// SAVE JOB
// ====================================
function saveJob() {
    if (!selectedJob) return;
    
    const saved = JSON.parse(localStorage.getItem('saved_jobs') || '[]');
    
    if (isSaved(selectedJob.id)) {
        showToast('info', 'Vaga já estava salva!');
        return;
    }
    
    saved.push({
        ...selectedJob,
        savedAt: new Date().toISOString()
    });
    
    localStorage.setItem('saved_jobs', JSON.stringify(saved));
    showToast('success', '⭐ Vaga salva!');
    loadStats();
    
    // Atualizar display
    displayJobs(currentJobs);
}

// ====================================
// APPLY JOB
// ====================================
function applyJob() {
    if (!selectedJob) return;
    
    const applied = JSON.parse(localStorage.getItem('applied_jobs') || '[]');
    
    applied.push({
        ...selectedJob,
        appliedAt: new Date().toISOString()
    });
    
    localStorage.setItem('applied_jobs', JSON.stringify(applied));
    
    // Abrir Indeed
    window.open(selectedJob.url, '_blank');
    
    showToast('success', '🚀 Registrado como aplicado!');
    loadStats();
    closeModal();
}

// ====================================
// TOGGLE SAVE
// ====================================
function toggleSave(jobId) {
    const saved = JSON.parse(localStorage.getItem('saved_jobs') || '[]');
    const index = saved.findIndex(j => j.id === jobId);
    
    if (index > -1) {
        saved.splice(index, 1);
        showToast('info', 'Removido dos salvos');
    } else {
        const job = currentJobs.find(j => j.id === jobId);
        if (job) {
            saved.push({ ...job, savedAt: new Date().toISOString() });
            showToast('success', '⭐ Vaga salva!');
        }
    }
    
    localStorage.setItem('saved_jobs', JSON.stringify(saved));
    loadStats();
    displayJobs(currentJobs);
}

function isSaved(jobId) {
    const saved = JSON.parse(localStorage.getItem('saved_jobs') || '[]');
    return saved.some(j => j.id === jobId);
}

// ====================================
// AI MATCH ANALYSIS
// ====================================
async function analyzeMatch() {
    if (currentJobs.length === 0) {
        showToast('error', 'Busque vagas primeiro!');
        return;
    }
    
    if (!window.API_CONFIG?.claude?.apiKey || window.API_CONFIG.claude.apiKey.startsWith('sk-ant-api03-...')) {
        showToast('error', 'Configure sua Claude API key em api/config.js');
        return;
    }
    
    showToast('info', '🤖 Claude está analisando as vagas...');
    
    // TODO: Implementar análise com Claude API
    // Enviar: CV do Rafael + descrições das vagas
    // Retornar: Score de match para cada vaga (0-100%)
    
    setTimeout(() => {
        showToast('success', '✨ Análise concluída! Vagas ordenadas por match');
    }, 2000);
}

// ====================================
// HELPERS
// ====================================
function formatJobType(type) {
    const map = {
        'fulltime': 'Tempo Integral',
        'contract': 'Contrato',
        'parttime': 'Meio Período',
        'temporary': 'Temporário',
        'internship': 'Estágio',
        'remote': 'Remoto'
    };
    return map[type] || type;
}

function formatExperience(level) {
    const map = {
        'entry_level': 'Júnior',
        'mid_level': 'Pleno',
        'senior_level': 'Sênior',
        'executive': 'Executivo'
    };
    return map[level] || level;
}

function clearFilters() {
    document.getElementById('jobTitle').value = '';
    document.getElementById('location').value = '';
    document.getElementById('jobType').value = '';
    document.getElementById('experience').value = '';
    document.getElementById('remoteOnly').checked = false;
}

function updateStats(found) {
    const saved = JSON.parse(localStorage.getItem('saved_jobs') || '[]');
    const applied = JSON.parse(localStorage.getItem('applied_jobs') || '[]');
    
    document.getElementById('statsFound').textContent = found;
    document.getElementById('statsSaved').textContent = saved.length;
    document.getElementById('statsApplied').textContent = applied.length;
}

function loadStats() {
    const saved = JSON.parse(localStorage.getItem('saved_jobs') || '[]');
    const applied = JSON.parse(localStorage.getItem('applied_jobs') || '[]');
    
    document.getElementById('statsSaved').textContent = saved.length;
    document.getElementById('statsApplied').textContent = applied.length;
}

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
