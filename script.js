let extractedQuestions = [];

// 🖼️ Local image path - Images folder se
const VU_IMAGE_URL = './images/vu-cover.png'; // Adjust filename if different

function switchTab(tab) {
    document.getElementById('file-tab').classList.remove('active');
    document.getElementById('text-tab').classList.remove('active');
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    document.getElementById(tab + '-tab').classList.add('active');
    event.target.classList.add('active');
}

async function handleFileUpload(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    try {
        let text = '';
        
        if (file.type === 'text/plain') {
            text = await file.text();
        } else {
            alert('❌ Abhi sirf .txt files support ho rahe hain!');
            return;
        }
        
        document.getElementById('textInput').value = text;
        switchTab('text');
    } catch (error) {
        alert('❌ File error: ' + error.message);
    }
}

function processFile() {
    processText();
}

function processText() {
    const text = document.getElementById('textInput').value.trim();
    if (!text) {
        alert('❌ Text paste karo pehle!');
        return;
    }
    
    extractedQuestions = parseQuestions(text);
    
    if (extractedQuestions.length === 0) {
        alert('❌ Questions nahi mile!');
        return;
    }
    
    alert(`✅ ${extractedQuestions.length} questions extract ho gaye!`);
}

function parseQuestions(text) {
    const questions = [];
    const lines = text.split('\n');
    let currentQuestion = null;
    
    for (let line of lines) {
        line = line.trim();
        if (!line) continue;
        
        if (/^[A-Z]/.test(line) && !(/^[a-dA-D]\)/.test(line))) {
            if (currentQuestion && currentQuestion.options.length > 0) {
                questions.push(currentQuestion);
            }
            currentQuestion = {
                number: questions.length + 1,
                text: line,
                options: [],
                correct: null,
                explanation: ''
            };
        }
        else if (/^[a-dA-D]\)/.test(line)) {
            if (currentQuestion) {
                const letter = line.charAt(0).toUpperCase();
                let optText = line.substring(2).trim();
                const isCorrect = /[✔✓√]/.test(optText);
                optText = optText.replace(/[✔✓√]\s*/g, '').trim();
                
                currentQuestion.options.push({ letter, text: optText, isCorrect });
                if (isCorrect) currentQuestion.correct = letter;
            }
        }
    }
    
    if (currentQuestion && currentQuestion.options.length > 0) {
        questions.push(currentQuestion);
    }
    
    return questions;
}

function generatePDFHTML() {
    if (extractedQuestions.length === 0) {
        alert('❌ Questions parse karo pehle!');
        return null;
    }
    
    const title = document.getElementById('quizTitle').value;
    const admin = document.getElementById('adminName').value;
    
    const phoneMatch = admin.match(/\d{10}|\d{3}\s\d{3}\s\d{4}|\+\d+\s\d+/);
    let phoneNumber = '923252553555';
    if (phoneMatch) {
        phoneNumber = phoneMatch[0].replace(/\s/g, '').replace(/\+/g, '');
    }
    
    let html = `
        <!-- COVER PAGE START -->
        <div class="pdf-cover-page">
            <div class="pdf-cover-image">
                <img src="${VU_IMAGE_URL}" alt="VU Bright Sparks Cover" style="max-width: 100%; height: auto;">
            </div>
        </div>
        <!-- COVER PAGE END -->
        
        <!-- LOGO HEADER -->
        <div class="pdf-logo-header">
            <img src="${VU_IMAGE_URL}" alt="VU Bright Sparks" style="width: 100%; max-width: 500px; height: auto;">
        </div>
        
        <!-- MAIN HEADER -->
        <div class="pdf-header">
            <div class="pdf-title">
                ${title.replace('VU Bright Sparks', '<u style="color: #d4af37;">VU Bright Sparks</u>')}
            </div>
            <div class="pdf-header-footer">
                <div><a href="https://wa.me/${phoneNumber}" style="color: #d4af37; text-decoration: underline;">${admin}</a></div>
                <div>
                    <a href="https://chat.whatsapp.com/HtSHMwRoba2HH03qR59TLR" style="color: #d4af37; text-decoration: underline; margin: 0 10px;">Join Group</a>
                    <a href="https://whatsapp.com/channel/0029VaeUXoQBVJkxE2guJl1l" style="color: #d4af37; text-decoration: underline;">Join Channel</a>
                </div>
            </div>
        </div>
    `;
    
    // Add Questions
    extractedQuestions.forEach(q => {
        html += `
            <div class="pdf-question">
                <div class="pdf-question-title">Question No. ${q.number}</div>
                <div class="pdf-question-num">${q.text}</div>
        `;
        
        q.options.forEach(opt => {
            const isCorrect = opt.letter === q.correct;
            const optionClass = isCorrect ? 'correct' : '';
            const checkmark = isCorrect ? '✔' : '';
            
            html += `
                <div class="pdf-option ${optionClass}">
                    <span>${checkmark}</span>
                    <span>${opt.letter}) ${opt.text}</span>
                </div>
            `;
        });
        
        html += `</div>`;
    });
    
    // FOOTER
    html += `
        <div class="pdf-footer">
            <div><a href="https://wa.me/${phoneNumber}" style="color: #d4af37; text-decoration: underline;">${admin}</a></div>
            <div>
                <a href="https://chat.whatsapp.com/HtSHMwRoba2HH03qR59TLR" style="color: #d4af37; text-decoration: underline; margin: 0 10px;">Join Group</a>
                <a href="https://whatsapp.com/channel/0029VaeUXoQBVJkxE2guJl1l" style="color: #d4af37; text-decoration: underline;">Join Channel</a>
            </div>
        </div>
        
        <!-- BACK COVER PAGE START -->
        <div class="pdf-back-cover">
            <div class="pdf-back-cover-image">
                <img src="${VU_IMAGE_URL}" alt="VU Bright Sparks Back Cover" style="max-width: 100%; height: auto;">
            </div>
        </div>
        <!-- BACK COVER PAGE END -->
    `;
    
    return html;
}

function previewPDF() {
    const html = generatePDFHTML();
    if (!html) return;
    document.getElementById('pdfContent').innerHTML = html;
    document.getElementById('previewModal').style.display = 'flex';
}

function closePreview() {
    document.getElementById('previewModal').style.display = 'none';
}

function showDownloadOptions() {
    if (extractedQuestions.length === 0) {
        alert('❌ Questions parse karo!');
        return;
    }
    document.getElementById('downloadModal').style.display = 'flex';
}

function closeDownloadModal() {
    document.getElementById('downloadModal').style.display = 'none';
}

function downloadPDF() {
    const html = generatePDFHTML();
    if (!html) return;
    
    const styledContent = `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <style>
                * { margin: 0; padding: 0; box-sizing: border-box; }
                body { background: #000; color: #d4af37; font-family: Arial, sans-serif; }
                .pdf-preview { background: #000; padding: 0; }
                .pdf-cover-page { background: #000; color: #d4af37; min-height: 297mm; display: flex; align-items: center; justify-content: center; page-break-after: always; padding: 0; }
                .pdf-cover-image { text-align: center; width: 100%; }
                .pdf-cover-image img { width: 100%; height: auto; max-width: 100%; }
                .pdf-logo-header { text-align: center; margin: 0 0 40px 0; padding: 20px 0; border-bottom: 3px solid #d4af37; page-break-after: avoid; }
                .pdf-logo-header img { width: 100%; max-width: 500px; height: auto; }
                .pdf-header { background: #000; border-bottom: 2px solid #d4af37; padding: 20px; text-align: center; margin-bottom: 30px; page-break-after: avoid; }
                .pdf-title { color: #d4af37; font-size: 16pt; font-weight: bold; margin: 10px 0; }
                .pdf-header-footer { margin-top: 15px; padding-top: 15px; border-top: 1px solid #d4af37; display: flex; justify-content: space-between; font-size: 9pt; flex-wrap: wrap; gap: 10px; }
                .pdf-header-footer a { color: #d4af37; text-decoration: underline; }
                .pdf-question { background: #1a1a1a; border-left: 4px solid #d4af37; padding: 20px; margin: 20px 15px; border-radius: 4px; page-break-inside: avoid; }
                .pdf-question-title { color: #d4af37; font-weight: bold; font-size: 11pt; margin-bottom: 5px; }
                .pdf-question-num { color: #d4af37; font-weight: bold; margin-bottom: 12px; font-size: 10pt; word-wrap: break-word; }
                .pdf-option { padding: 10px 12px; margin: 8px 0 8px 30px; border-radius: 3px; font-size: 10pt; page-break-inside: avoid; display: flex; align-items: flex-start; background: #0a0a0a; color: #fff; border: 1px solid #333; word-wrap: break-word; }
                .pdf-option.correct { background: linear-gradient(90deg, #d4af37 0%, #f4d03f 100%); color: #000; font-weight: bold; border-left: 4px solid #2ea856; padding-left: 12px; box-shadow: 0 0 25px rgba(212, 175, 55, 1); }
                .pdf-option span:first-child { min-width: 25px; flex-shrink: 0; margin-right: 8px; }
                .pdf-option span:last-child { flex: 1; word-wrap: break-word; }
                .pdf-footer { border-top: 2px solid #d4af37; padding: 20px 15px; margin-top: 40px; font-size: 9pt; color: #b8941f; display: flex; justify-content: space-between; flex-wrap: wrap; gap: 10px; }
                .pdf-footer a { color: #d4af37; text-decoration: underline; }
                .pdf-back-cover { background: #000; color: #d4af37; min-height: 297mm; display: flex; align-items: center; justify-content: center; page-break-before: always; padding: 0; }
                .pdf-back-cover-image { text-align: center; width: 100%; }
                .pdf-back-cover-image img { width: 100%; height: auto; max-width: 100%; }
                @page { size: A4; margin: 0; }
            </style>
        </head>
        <body>
            <div class="pdf-preview">
                ${html}
            </div>
        </body>
        </html>
    `;
    
    const element = document.createElement('div');
    element.innerHTML = styledContent;
    
    html2pdf().set({
        margin: 0,
        filename: 'VU_Bright_Sparks_MCQs.pdf',
        html2canvas: { scale: 2, backgroundColor: '#000', useCORS: true, logging: false, allowTaint: true },
        jsPDF: { orientation: 'portrait', unit: 'mm', format: 'a4', compress: true }
    }).from(element).save();
    
    closeDownloadModal();
}

function downloadTXT() {
    const title = document.getElementById('quizTitle').value;
    const admin = document.getElementById('adminName').value;
    
    let txt = `VU BRIGHT SPARKS\n${title}\n${'='.repeat(80)}\n\n`;
    
    extractedQuestions.forEach(q => {
        txt += `Question No. ${q.number}\n${q.text}\n${'─'.repeat(80)}\n`;
        q.options.forEach(opt => {
            const marker = opt.letter === q.correct ? '✔ [CORRECT]' : '';
            txt += `${opt.letter}) ${opt.text} ${marker}\n`;
        });
        txt += '\n';
    });
    
    txt += `${admin}\n`;
    
    const blob = new Blob([txt], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'VU_MCQs.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    closeDownloadModal();
}

function downloadDOCX() {
    const title = document.getElementById('quizTitle').value;
    const admin = document.getElementById('adminName').value;
    
    let docText = `VU BRIGHT SPARKS\n${title}\n\n`;
    
    extractedQuestions.forEach(q => {
        docText += `Question No. ${q.number}\n${q.text}\n\n`;
        q.options.forEach(opt => {
            const marker = opt.letter === q.correct ? '[✔ CORRECT]' : '';
            docText += `${opt.letter}) ${opt.text} ${marker}\n`;
        });
        docText += '\n';
    });
    
    docText += `${admin}`;
    
    const blob = new Blob([docText], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'VU_MCQs.docx';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    closeDownloadModal();
}

document.addEventListener('click', (e) => {
    if (e.target.id === 'previewModal') document.getElementById('previewModal').style.display = 'none';
    if (e.target.id === 'downloadModal') document.getElementById('downloadModal').style.display = 'none';
});