const textElement = document.getElementById('text-to-read');
const playBtn = document.getElementById('play-btn');
const stopBtn = document.getElementById('stop-btn');

// Metni kelimelere böl ve span içine al
const originalText = textElement.innerText;
const words = originalText.split(/\s+/);
textElement.innerHTML = words.map(word => `<span>${word}</span>`).join(' ');

const spans = textElement.querySelectorAll('span');

// Kelimelerin pozisyonlarını haritala
let currentPos = 0;
const wordData = words.map(word => {
    const start = originalText.indexOf(word, currentPos);
    currentPos = start + word.length;
    return { start, end: currentPos };
});

const synth = window.speechSynthesis;
let utterance = null;

playBtn.addEventListener('click', () => {
    synth.cancel(); // Önceki okumayı durdur

    utterance = new SpeechSynthesisUtterance(originalText);
    utterance.lang = 'en-US'; // İngilizce
    utterance.rate = 0.9; // Hız

    // >>> RENKLENME MANTIĞI BURADA <<<
    utterance.onboundary = (event) => {
        if (event.name === 'word') {
            const charIndex = event.charIndex;
            
            // Hangi kelimede olduğumuzu bul
            const wordIndex = wordData.findIndex(data => 
                charIndex >= data.start && charIndex < data.end
            );

            if (wordIndex !== -1) {
                // Tüm vurguları kaldır
                spans.forEach(s => s.classList.remove('highlight'));
                // Sadece şu an okunan kelimeye vurgu ekle
                spans[wordIndex].classList.add('highlight');
                
                // Okunan kelime ekranda görünsün diye kaydır
                spans[wordIndex].scrollIntoView({
                    behavior: 'smooth',
                    block: 'center'
                });
            }
        }
    };

    // Okuma bitince vurguyu kaldır
    utterance.onend = () => {
        spans.forEach(s => s.classList.remove('highlight'));
    };

    synth.speak(utterance);
});

stopBtn.addEventListener('click', () => {
    synth.cancel();
    spans.forEach(s => s.classList.remove('highlight'));
});