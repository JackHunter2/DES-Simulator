import { encryptDES, decryptDES } from './des.js';
import { hexToBin, binToHex } from './utils.js';

// DOM Elements
const modeRadios = document.querySelectorAll('input[name="mode"]');
const formatRadios = document.querySelectorAll('input[name="format"]');
const inputText = document.getElementById('inputText');
const keyText = document.getElementById('keyText');
const inputLabel = document.getElementById('inputLabel');
const inputHint = document.getElementById('inputHint');
const keyHint = document.getElementById('keyHint');
const inputInfo = document.getElementById('inputInfo');
const keyInfo = document.getElementById('keyInfo');
const processBtnText = document.getElementById('processBtnText');
const processBtn = document.getElementById('processBtn');
const resetBtn = document.getElementById('resetBtn');
const loadHexExampleBtn = document.getElementById('loadHexExampleBtn');
const loadBinaryExampleBtn = document.getElementById('loadBinaryExampleBtn');
const errorMessage = document.getElementById('errorMessage');
const resultContainer = document.getElementById('result');

// State
let currentMode = 'encrypt';
let currentFormat = 'hex';

// ========== Helper Functions ==========

function showError(message) {
    errorMessage.textContent = message;
    errorMessage.classList.add('show');
    setTimeout(() => {
        errorMessage.classList.remove('show');
    }, 5000);
}

function clearError() {
    errorMessage.classList.remove('show');
}

function validateInput(value, isKey = false) {
    if (!value || value.trim() === '') {
           return { valid: false, message: 'Input tidak boleh kosong' };
    }

    if (currentFormat === 'hex') {
        if (!/^[0-9A-Fa-f]*$/.test(value.trim())) {
              return { valid: false, message: 'Format heksadesimal tidak valid' };
        }
        if (value.trim().length !== 16) {
              return { valid: false, message: `Harus 16 digit heksadesimal (64-bit), sekarang ${value.trim().length}` };
        }
    } else if (currentFormat === 'binary') {
        if (!/^[01]*$/.test(value.trim())) {
              return { valid: false, message: 'Format biner tidak valid (hanya 0 dan 1)' };
        }
        if (value.trim().length !== 64) {
              return { valid: false, message: `Harus 64 bit, sekarang ${value.trim().length}` };
        }
    }

    return { valid: true };
}

function updateInputLabel() {
    if (currentMode === 'encrypt') {
        inputLabel.textContent = 'Plaintext';
    } else {
        inputLabel.textContent = 'Ciphertext';
    }

    if (currentFormat === 'hex') {
        inputHint.textContent = '(HEX: 16 digit)';
        keyHint.textContent = '(HEX: 16 digit)';
    } else {
        inputHint.textContent = '(Biner: 64 bit)';
        keyHint.textContent = '(Biner: 64 bit)';
    }

    processBtnText.textContent = currentMode === 'encrypt' ? 'Enkripsi' : 'Dekripsi';
}

function validateBothInputs() {
    const inputValid = validateInput(inputText.value);
    const keyValid = validateInput(keyText.value, true);

    if (!inputValid.valid || !keyValid.valid) {
        const message = !inputValid.valid ? inputValid.message : keyValid.message;
        showError(message);
        return false;
    }

    clearError();
    return true;
}

function updateInputInfo(element, isValid) {
    const infoElement = element === inputText ? inputInfo : keyInfo;
    
    if (!element.value.trim()) {
        infoElement.textContent = '';
        element.classList.remove('error', 'valid');
        return;
    }

    const validation = validateInput(element.value, element === keyText);
    
    if (validation.valid) {
        element.classList.remove('error');
        element.classList.add('valid');
        infoElement.textContent = '✓ Valid';
        infoElement.className = 'input-info valid';
    } else {
        element.classList.add('error');
        element.classList.remove('valid');
        infoElement.textContent = '✗ ' + validation.message;
        infoElement.className = 'input-info invalid';
    }
}

function setRadioValue(name, value) {
    const radio = document.querySelector(`input[name="${name}"][value="${value}"]`);
    if (radio) {
        radio.checked = true;
        radio.dispatchEvent(new Event('change'));
    }
}

function loadExample(mode, format, inputValue, keyValue) {
    setRadioValue('mode', mode);
    setRadioValue('format', format);
    inputText.value = inputValue;
    keyText.value = keyValue;
    inputText.dispatchEvent(new Event('input'));
    keyText.dispatchEvent(new Event('input'));
}

function createCode(title, value) {
    return `
        <div class="code-header">
            <strong>${title}</strong>
            <button class="btn btn-copy" onclick="copyToClipboard('${value}')">Salin</button>
        </div>
        <div class="code">${value}</div>
    `;
}

function renderRound(round) {
    let sboxRows = '';

    round.sboxDetails.forEach(item => {
        sboxRows += `
            <tr>
                <td>S${item.sbox}</td>
                <td>${item.input}</td>
                <td>${item.row}</td>
                <td>${item.col}</td>
                <td>${item.value}</td>
                <td>${item.output}</td>
            </tr>
        `;
    });

    return `
        <details class="round">
            <summary>Putaran ${String(round.round).padStart(2, '0')} - klik untuk lihat detail</summary>
            <div class="round-body">
            <ol class="round-steps">
                <li><strong>L${round.round - 1} dan R${round.round - 1}</strong> adalah keadaan blok sebelum round dimulai.</li>
                <li><strong>Ekspansi E(R)</strong> mengubah 32 bit kanan menjadi 48 bit agar cocok dengan subkunci.</li>
                <li><strong>XOR dengan K${round.round}</strong> mencampur data dengan subkunci round ini.</li>
                <li><strong>S-Box</strong> mengubah pola 6 bit menjadi 4 bit berdasarkan tabel standar DES.</li>
                <li><strong>Permutasi P</strong> menyebarkan hasil S-Box agar bit lebih tercampur.</li>
                <li><strong>Hasil akhir round</strong>: L${round.round} = R${round.round - 1}, sedangkan R${round.round} = L${round.round - 1} XOR P.</li>
            </ol>
            ${createCode('Subkunci (K' + round.round + ')', round.subkey)}
            ${createCode('L' + (round.round - 1), round.leftBefore)}
            ${createCode('R' + (round.round - 1), round.rightBefore)}
            ${createCode('Ekspansi E(R)', round.expansion)}
            ${createCode('XOR dengan K' + round.round, round.xorResult)}
            ${createCode('Output S-Box', round.sboxOutput)}
            ${createCode('Permutasi P', round.pOutput)}
            ${createCode('L' + round.round, round.leftAfter)}
            ${createCode('R' + round.round, round.rightAfter)}
            <table class="sbox-table">
                <thead>
                    <tr>
                        <th>S-Box</th>
                        <th>Input</th>
                        <th>Baris</th>
                        <th>Kolom</th>
                        <th>Value</th>
                        <th>Output</th>
                    </tr>
                </thead>
                <tbody>
                    ${sboxRows}
                </tbody>
            </table>
            </div>
        </details>
    `;
}

function renderKeySchedule(schedule) {
    let html = '<div class="section"><h2>Pembangkitan Kunci (Key Schedule)</h2>';
    html += '<p class="section-note">Kunci 64-bit dipotong dulu oleh PC-1, lalu dibagi menjadi C0 dan D0. Setelah itu keduanya digeser sesuai jadwal round dan digabung lagi untuk membentuk subkunci.</p>';
    html += createCode('Output PC-1', schedule.pc1Result);
    html += createCode('C0 (Bagian Kiri Awal 28-bit)', schedule.c0);
    html += createCode('D0 (Bagian Kanan Awal 28-bit)', schedule.d0);

    schedule.keys.forEach(k => {
        html += `
            <details class="round">
                <summary>Subkunci K${String(k.round).padStart(2, '0')} - klik untuk lihat detail</summary>
                <div class="round-body">
                    ${createCode('Left Shift (LS)', String(k.shift) + ' bit')}
                    ${createCode('C' + k.round, k.C)}
                    ${createCode('D' + k.round, k.D)}
                    ${createCode('Subkunci K' + String(k.round).padStart(2, '0'), k.key)}
                </div>
            </details>
        `;
    });

    html += '</div>';
    return html;
}

function formatBinaryReadable(binary) {
    // Format binary into groups of 8 for readability
    return binary.match(/.{1,8}/g).join(' ');
}

function renderResult(data) {
    let output = '';

    const finalBinary = data.mode === 'encrypt' ? data.ciphertext : data.plaintext;
    const finalHex = binToHex(finalBinary);

    output += `
        <div class="section summary-section">
            <h2>Ringkasan Hasil</h2>
            <p class="section-note">Kalau hasil terlihat berbeda dari input, itu normal. DES memang dirancang agar data berubah melalui urutan langkah tetap, bukan karena acak.</p>
            <div class="summary-grid">
                <div class="summary-item">
                    <span class="summary-label">Mode</span>
                    <strong>${data.mode === 'encrypt' ? 'Enkripsi' : 'Dekripsi'}</strong>
                </div>
                <div class="summary-item">
                    <span class="summary-label">Format Input</span>
                    <strong>${currentFormat === 'hex' ? 'Heksadesimal' : 'Biner'}</strong>
                </div>
                <div class="summary-item">
                    <span class="summary-label">Masukan</span>
                    <strong>${currentFormat === 'hex' ? inputText.value.trim().toUpperCase() : inputText.value.trim()}</strong>
                </div>
                <div class="summary-item">
                    <span class="summary-label">Kunci</span>
                    <strong>${currentFormat === 'hex' ? keyText.value.trim().toUpperCase() : keyText.value.trim()}</strong>
                </div>
                <div class="summary-item">
                    <span class="summary-label">Hasil (Hex)</span>
                    <strong>${finalHex}</strong>
                </div>
                <div class="summary-item">
                    <span class="summary-label">Hasil (Binary)</span>
                    <strong>${formatBinaryReadable(finalBinary)}</strong>
                </div>
            </div>
        </div>
    `;

    output += renderKeySchedule(data.keySchedule);

    output += `
        <div class="section">
            <h2>Permutasi Awal (IP)</h2>
            <p class="section-note">IP hanya menukar posisi bit. Karena itu, isinya belum berubah, tetapi susunannya sudah berbeda sebelum putaran dimulai.</p>
            ${createCode('Output IP', data.ip)}
            ${createCode('L0', data.rounds[0].leftBefore)}
            ${createCode('R0', data.rounds[0].rightBefore)}
        </div>
    `;

    output += '<div class="section"><h2>16 Putaran DES - Fungsi Feistel</h2>';
    data.rounds.forEach(round => {
        output += renderRound(round);
    });
    output += '</div>';

    output += `
        <div class="section">
            <h2>Swap Akhir dan Permutasi Balik</h2>
            <p class="section-note">Setelah putaran ke-16, DES menukar R16 dan L16 dulu, lalu menjalankan IP-1 untuk menghasilkan hasil akhir.</p>
            ${createCode('Swap sebelum IP-1 (R16L16)', data.preOutput)}
            ${createCode('Output IP-1', data.ipInverseOutput)}
        </div>
    `;

    if (data.mode === 'encrypt') {
        const hexOutput = binToHex(data.ciphertext);
        output += `
            <div class="section">
                <h2>Hasil Akhir - Ciphertext</h2>
                <div class="result-box">
                    <p><strong>Binary (64-bit):</strong></p>
                    <div class="code">${formatBinaryReadable(data.ciphertext)}</div>
                    <p><strong>Heksadesimal (16 digit):</strong></p>
                    <div class="code">${hexOutput}</div>
                </div>
            </div>
        `;
    } else {
        const hexOutput = binToHex(data.plaintext);
        output += `
            <div class="section">
                <h2>Hasil Akhir - Plaintext</h2>
                <div class="result-box">
                    <p><strong>Binary (64-bit):</strong></p>
                    <div class="code">${formatBinaryReadable(data.plaintext)}</div>
                    <p><strong>Heksadesimal (16 digit):</strong></p>
                    <div class="code">${hexOutput}</div>
                </div>
            </div>
        `;
    }

    resultContainer.innerHTML = output;
    resultContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function processInput() {
    if (!validateBothInputs()) {
        return;
    }

    try {
        let input, key;

        if (currentFormat === 'hex') {
            input = hexToBin(inputText.value.trim());
            key = hexToBin(keyText.value.trim());
        } else {
            input = inputText.value.trim();
            key = keyText.value.trim();
        }

        let data;
        if (currentMode === 'encrypt') {
            data = encryptDES(input, key);
        } else {
            data = decryptDES(input, key);
        }

        renderResult(data);
    } catch (error) {
            showError('Terjadi kesalahan: ' + error.message);
        console.error(error);
    }
}

// ========== Event Listeners ==========

// Mode change handler
modeRadios.forEach(radio => {
    radio.addEventListener('change', (e) => {
        currentMode = e.target.value;
        updateInputLabel();
    });
});

// Format change handler
formatRadios.forEach(radio => {
    radio.addEventListener('change', (e) => {
        currentFormat = e.target.value;
        updateInputLabel();
        // Clear validation info when format changes
        inputInfo.textContent = '';
        keyInfo.textContent = '';
        inputText.classList.remove('error', 'valid');
        keyText.classList.remove('error', 'valid');
    });
});

// Input validation
inputText.addEventListener('input', () => updateInputInfo(inputText));
keyText.addEventListener('input', () => updateInputInfo(keyText));

// Process button
processBtn.addEventListener('click', processInput);

// Reset button
resetBtn.addEventListener('click', () => {
    inputText.value = '';
    keyText.value = '';
    inputInfo.textContent = '';
    keyInfo.textContent = '';
    inputText.classList.remove('error', 'valid');
    keyText.classList.remove('error', 'valid');
    resultContainer.innerHTML = '';
    clearError();
});

loadHexExampleBtn.addEventListener('click', () => {
    loadExample(
        'encrypt',
        'hex',
        '0123456789ABCDEF',
        '133457799BBCDFF1'
    );
});

loadBinaryExampleBtn.addEventListener('click', () => {
    loadExample(
        'encrypt',
        'binary',
        '0000000100100011010001010110011110001001101010111100110111101111',
        '0001001100110100010101110111100110011011101111001101111111110001'
    );
});

// Initialize
updateInputLabel();

// Make copyToClipboard globally available
window.copyToClipboard = function(text) {
    navigator.clipboard.writeText(text).then(() => {
        alert('Tersalin ke clipboard!');
    }).catch(() => {
        alert('Gagal menyalin');
    });
};