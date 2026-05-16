// DIQQAT: Keyinchalik server olganingizda shu API manzilini o'zgartiramiz!
const API_URL = "https://charter-enchilada-planner.ngrok-free.dev";

let html5QrCode;
let isScanningAllowed = true; 

const startBtn = document.getElementById('start-btn');
const startScreen = document.getElementById('start-screen');
const scannerScreen = document.getElementById('scanner-screen');
const nextBtn = document.getElementById('next-btn');
const resultBox = document.getElementById('result-box');
const resultStatus = document.getElementById('result-status');
const resultDetails = document.getElementById('result-details');

// 1. Skanerni boshlash
startBtn.addEventListener('click', () => {
    startScreen.classList.remove('active');
    scannerScreen.classList.add('active');
    
    html5QrCode = new Html5Qrcode("reader");
    html5QrCode.start(
        { facingMode: "environment" }, 
        { fps: 10, qrbox: { width: 250, height: 250 } },
        onScanSuccess
    ).catch(err => {
        alert("Kameraga ruxsat olinmadi! Iltimos, brauzer ruxsatlarini tekshiring.");
        location.reload();
    });
});

// 2. QR kod muvaffaqiyatli o'qilganda
async function onScanSuccess(decodedText) {
    if (!isScanningAllowed) return; 
    
    isScanningAllowed = false;
    html5QrCode.pause(); 
    
    showResult("⏳ Tekshirilmoqda...", "Iltimos kuting...", "result-success");

    try {
        // Ngrok to'sig'ini chetlab o'tish uchun maxsus kalit (header) qo'shdik
        let verifyRes = await fetch(`${API_URL}/api/verify?qr=${decodedText}`, {
            headers: { "ngrok-skip-browser-warning": "true" }
        });
        let verifyData = await verifyRes.json();
        
        if (!verifyData.success) {
            showResult("❌ RUXSAT YO'Q", verifyData.message, "result-error");
        } else {
            let confirmRes = await fetch(`${API_URL}/api/confirm?qr=${decodedText}`, { 
                method: 'POST',
                headers: { "ngrok-skip-browser-warning": "true" }
            });
            let confirmData = await confirmRes.json();
            
            if (confirmData.success) {
                let details = `👤 <b>Mijoz:</b> ${verifyData.name}<br>💺 <b>${verifyData.row}-qator</b> | <b>${verifyData.seat}-joy</b>`;
                showResult("✅ RUXSAT BERILDI", details, "result-success");
            } else {
                showResult("❌ XATOLIK", confirmData.message, "result-error");
            }
        }
    } catch (e) {
        showResult("⚠️ ALOQA YO'Q", "Bot serveri o'chiq yoki ulanish bloklandi!", "result-error");
    }
    
    nextBtn.classList.remove('hidden');
}

function showResult(title, details, boxClass) {
    resultBox.className = `result-box ${boxClass}`;
    resultStatus.innerHTML = title;
    resultDetails.innerHTML = details;
    resultBox.classList.remove('hidden');
}

// 3. "Keyingi bilet" tugmasi bosilganda
nextBtn.addEventListener('click', () => {
    resultBox.classList.add('hidden');
    nextBtn.classList.add('hidden');
    isScanningAllowed = true;
    html5QrCode.resume(); 
});