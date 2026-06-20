document.addEventListener('DOMContentLoaded', () => {
    // --- Elements ---
    const appContainer = document.getElementById('app-container');
    const occasionSelect = document.getElementById('occasion');
    const recipientInput = document.getElementById('recipient');
    const messageInput = document.getElementById('message');
    const senderInput = document.getElementById('sender');
    const photoUpload = document.getElementById('photo-upload');
    const photoUrlInput = document.getElementById('photo-url');

    const cardElement = document.getElementById('greeting-card');
    const occasionTextPreview = document.getElementById('card-occasion-text');
    const recipientPreview = document.getElementById('preview-recipient');
    const messagePreview = document.getElementById('preview-message');
    const senderPreview = document.getElementById('preview-sender');
    const photoContainer = document.getElementById('card-photo-container');
    const photoElement = document.getElementById('card-photo');

    // Stickers & Colors Elements
    const colorButtons = document.querySelectorAll('.color-btn');
    const stickerSelectBtns = document.querySelectorAll('.sticker-select-btn');
    const stickersContainer = document.getElementById('card-stickers-container');

    const envelope = document.getElementById('envelope-container');
    const toggleEnvelopeBtn = document.getElementById('toggle-envelope-btn');
    const backdrop = document.getElementById('card-overlay-backdrop');
    const downloadBtn = document.getElementById('download-btn');
    const shareBtn = document.getElementById('share-btn');
    const qrContainer = document.getElementById('qr-container');
    const qrcodeElement = document.getElementById('qrcode');
    const shareUrlInput = document.getElementById('share-url');
    const copyLinkBtn = document.getElementById('copy-link-btn');

    // Confession Section Elements
    const confessionButtons = document.querySelector('.confession-buttons');
    const confessionResponse = document.getElementById('confession-response');
    const btnYes = document.getElementById('btn-yes');
    const btnNo = document.getElementById('btn-no');

    let currentPhotoData = ""; // Can be base64 or URL
    let selectedColor = "#ffffff";
    let stickersList = []; // Array of { emoji, x, y, id }
    let nextStickerId = 0;

    // --- Configuration ---
    const occasions = {
        birthday: { title: "Happy Birthday!", className: "theme-birthday" },
        valentine: { title: "Happy Valentine's Day!", className: "theme-valentine" },
        confess: { title: "Be My Valentine? ❤️", className: "theme-confess" },
        general: { title: "Best Wishes ✨", className: "theme-general" }
    };

    // --- Core Functions ---
    function updatePreview() {
        recipientPreview.textContent = recipientInput.value || '...';
        messagePreview.textContent = messageInput.value || '...';
        senderPreview.textContent = senderInput.value || '...';

        const config = occasions[occasionSelect.value];
        occasionTextPreview.textContent = config.title;
        
        cardElement.className = `card ${config.className}`;
        cardElement.style.backgroundColor = selectedColor;

        // Reset confession buttons state when editing/updating
        confessionButtons.style.display = 'flex';
        confessionResponse.style.display = 'none';
        btnNo.style.position = 'relative';
        btnNo.style.left = 'auto';
        btnNo.style.top = 'auto';
    }

    // --- Color Selection Logic ---
    colorButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            colorButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            selectedColor = btn.getAttribute('data-color');
            cardElement.style.backgroundColor = selectedColor;
        });
    });

    // --- Stickers Logic ---
    function addSticker(emoji, x = 45, y = 40, id = null) {
        const stickerId = id !== null ? id : nextStickerId++;
        const isViewMode = appContainer.classList.contains('view-mode');

        const stickerEl = document.createElement('div');
        stickerEl.className = 'draggable-sticker';
        stickerEl.style.left = `${x}%`;
        stickerEl.style.top = `${y}%`;
        stickerEl.setAttribute('data-id', stickerId);
        
        // Emoji text
        const emojiSpan = document.createElement('span');
        emojiSpan.textContent = emoji;
        stickerEl.appendChild(emojiSpan);

        // Delete button
        if (!isViewMode) {
            const deleteBtn = document.createElement('span');
            deleteBtn.className = 'delete-btn';
            deleteBtn.innerHTML = '×';
            deleteBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                stickerEl.remove();
                stickersList = stickersList.filter(s => s.id !== stickerId);
            });
            stickerEl.appendChild(deleteBtn);

            // Drag and Drop Logic
            let isDragging = false;
            let startX, startY;
            let startLeft, startTop;

            const onStart = (e) => {
                isDragging = true;
                const clientX = e.type.startsWith('touch') ? e.touches[0].clientX : e.clientX;
                const clientY = e.type.startsWith('touch') ? e.touches[0].clientY : e.clientY;
                
                startX = clientX;
                startY = clientY;
                
                const rect = stickerEl.getBoundingClientRect();
                const parentRect = stickersContainer.getBoundingClientRect();
                
                startLeft = rect.left - parentRect.left;
                startTop = rect.top - parentRect.top;
                
                stickerEl.style.cursor = 'grabbing';
                e.preventDefault();
                e.stopPropagation();
            };

            const onMove = (e) => {
                if (!isDragging) return;
                const clientX = e.type.startsWith('touch') ? e.touches[0].clientX : e.clientX;
                const clientY = e.type.startsWith('touch') ? e.touches[0].clientY : e.clientY;
                
                const dx = clientX - startX;
                const dy = clientY - startY;
                
                let newLeft = startLeft + dx;
                let newTop = startTop + dy;
                
                const parentRect = stickersContainer.getBoundingClientRect();
                
                // Keep inside boundaries
                newLeft = Math.max(0, Math.min(newLeft, parentRect.width - 50));
                newTop = Math.max(0, Math.min(newTop, parentRect.height - 50));
                
                const pctX = (newLeft / parentRect.width) * 100;
                const pctY = (newTop / parentRect.height) * 100;
                
                stickerEl.style.left = `${pctX}%`;
                stickerEl.style.top = `${pctY}%`;
                
                const found = stickersList.find(s => s.id === stickerId);
                if (found) {
                    found.x = Math.round(pctX);
                    found.y = Math.round(pctY);
                }
            };

            const onEnd = () => {
                if (isDragging) {
                    isDragging = false;
                    stickerEl.style.cursor = 'grab';
                }
            };

            stickerEl.addEventListener('mousedown', onStart);
            document.addEventListener('mousemove', onMove);
            document.addEventListener('mouseup', onEnd);

            stickerEl.addEventListener('touchstart', onStart, { passive: false });
            document.addEventListener('touchmove', onMove, { passive: false });
            document.addEventListener('touchend', onEnd);
        }

        stickersContainer.appendChild(stickerEl);

        if (id === null) {
            stickersList.push({
                emoji: emoji,
                x: x,
                y: y,
                id: stickerId
            });
        }
    }

    stickerSelectBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const emoji = btn.getAttribute('data-emoji');
            const offset = (stickersList.length * 5) % 30;
            addSticker(emoji, 45 + offset, 40 + offset);
        });
    });

    // Handle Photo Upload (Local File)
    photoUpload.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            photoUrlInput.value = "";
            const reader = new FileReader();
            reader.onload = (e) => {
                resizeImage(e.target.result, 300, (resizedBase64) => {
                    currentPhotoData = resizedBase64;
                    photoElement.src = resizedBase64;
                    photoContainer.classList.add('has-photo');
                });
            };
            reader.readAsDataURL(file);
        } else {
            if (!photoUrlInput.value) {
                currentPhotoData = "";
                photoContainer.classList.remove('has-photo');
                photoElement.src = "";
            }
        }
    });

    // Handle Photo URL (Pasted Link)
    photoUrlInput.addEventListener('input', (e) => {
        const url = e.target.value.trim();
        if (url) {
            photoUpload.value = "";
            currentPhotoData = url;
            photoElement.src = url;
            photoContainer.classList.add('has-photo');
        } else {
            currentPhotoData = "";
            photoContainer.classList.remove('has-photo');
            photoElement.src = "";
        }
    });

    // Helper to resize image
    function resizeImage(base64Str, maxWidth, callback) {
        let img = new Image();
        img.src = base64Str;
        img.onload = () => {
            let canvas = document.createElement('canvas');
            let width = img.width;
            let height = img.height;

            if (width > maxWidth) {
                height = Math.round((height * maxWidth) / width);
                width = maxWidth;
            }

            canvas.width = width;
            canvas.height = height;
            let ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, width, height);
            callback(canvas.toDataURL('image/jpeg', 0.4));
        };
    }

    // --- Envelope Phase Management ---
    // Phases: 'closed' | 'open' (peeking) | 'pulled' (modal overlay)
    function getEnvelopePhase() {
        if (envelope.classList.contains('pulled')) return 'pulled';
        if (envelope.classList.contains('open')) return 'open';
        return 'closed';
    }

    function setEnvelopePhase(phase) {
        envelope.classList.remove('open', 'pulled');
        backdrop.classList.remove('active');

        if (phase === 'open') {
            envelope.classList.add('open');
            toggleEnvelopeBtn.innerHTML = '<i class="ph ph-hand-pointing"></i> ดึงการ์ดออกมา (Pull Out)';
        } else if (phase === 'pulled') {
            envelope.classList.add('open', 'pulled');
            backdrop.classList.add('active');
            toggleEnvelopeBtn.innerHTML = '<i class="ph ph-x-circle"></i> ปิดการ์ด (Close Card)';
        } else {
            // closed
            toggleEnvelopeBtn.innerHTML = '<i class="ph ph-envelope-open"></i> เปิดซองจดหมาย (Open)';
        }
    }

    // Toggle button clicks cycles through states
    toggleEnvelopeBtn.addEventListener('click', () => {
        const phase = getEnvelopePhase();
        if (phase === 'closed') {
            setEnvelopePhase('open');
        } else if (phase === 'open') {
            setEnvelopePhase('pulled');
        } else {
            setEnvelopePhase('closed');
        }
    });

    // Clicking the envelope elements directly
    envelope.addEventListener('click', (e) => {
        // If they click inside the card content, let it handle itself
        if (e.target.closest('.card-content')) return;

        const phase = getEnvelopePhase();
        if (phase === 'closed') {
            setEnvelopePhase('open');
        } else if (phase === 'open' && e.target.closest('.card')) {
            // Clicked the peeking card -> show as modal overlay
            setEnvelopePhase('pulled');
        }
    });

    // --- Drag to Pull Out Logic ---
    let isCardDragging = false;
    let cardStartY = 0;

    const onCardDragStart = (clientY) => {
        if (getEnvelopePhase() === 'open') {
            isCardDragging = true;
            cardStartY = clientY;
            cardElement.style.transition = 'none'; // Disable transition for smooth dragging
        }
    };

    const onCardDragMove = (clientY) => {
        if (!isCardDragging) return;
        const deltaY = clientY - cardStartY;
        // Only allow pulling upwards
        if (deltaY < 0) {
            cardElement.style.transform = `translateY(calc(-160px + ${deltaY}px)) scale(0.95)`;
        }
    };

    const onCardDragEnd = (clientY) => {
        if (!isCardDragging) return;
        isCardDragging = false;
        cardElement.style.transition = ''; // Restore CSS transition
        const deltaY = clientY - cardStartY;
        
        // If dragged up more than 50px, consider it pulled out
        if (deltaY < -50) {
            setEnvelopePhase('pulled');
        } 
        // Always clear inline transform so CSS classes take over
        cardElement.style.transform = ''; 
    };

    // Mouse Events
    cardElement.addEventListener('mousedown', (e) => {
        // Ignore if clicking on stickers or interactive elements
        if (e.target.closest('.draggable-sticker') || e.target.closest('button')) return;
        onCardDragStart(e.clientY);
    });
    document.addEventListener('mousemove', (e) => onCardDragMove(e.clientY));
    document.addEventListener('mouseup', (e) => onCardDragEnd(e.clientY));

    // Touch Events
    cardElement.addEventListener('touchstart', (e) => {
        if (e.target.closest('.draggable-sticker') || e.target.closest('button')) return;
        onCardDragStart(e.touches[0].clientY);
    });
    document.addEventListener('touchmove', (e) => {
        if (isCardDragging) onCardDragMove(e.touches[0].clientY);
    });
    document.addEventListener('touchend', (e) => {
        if (isCardDragging) onCardDragEnd(e.changedTouches[0].clientY);
    });

    // Clicking the backdrop closes the modal card
    backdrop.addEventListener('click', () => {
        setEnvelopePhase('open');
    });

    // --- Interactive Confession Button Logic ---
    function moveNoButton() {
        const maxX = 120;
        const maxY = 50;
        
        const randomX = (Math.random() - 0.5) * maxX * 2;
        const randomY = (Math.random() - 0.5) * maxY * 2;
        
        btnNo.style.position = 'absolute';
        btnNo.style.left = `${randomX}px`;
        btnNo.style.top = `${randomY}px`;
    }

    btnNo.addEventListener('mouseover', moveNoButton);
    btnNo.addEventListener('touchstart', (e) => {
        e.preventDefault();
        moveNoButton();
    });

    btnYes.addEventListener('click', () => {
        confessionButtons.style.display = 'none';
        confessionResponse.style.display = 'block';

        if (typeof confetti === 'function') {
            confetti({
                particleCount: 150,
                spread: 80,
                origin: { y: 0.6 }
            });
            setTimeout(() => {
                confetti({
                    particleCount: 50,
                    angle: 60,
                    spread: 55,
                    origin: { x: 0 }
                });
            }, 200);
            setTimeout(() => {
                confetti({
                    particleCount: 50,
                    angle: 120,
                    spread: 55,
                    origin: { x: 1 }
                });
            }, 400);
        }
    });

    // Event Listeners for live preview
    occasionSelect.addEventListener('change', updatePreview);
    recipientInput.addEventListener('input', updatePreview);
    messageInput.addEventListener('input', updatePreview);
    senderInput.addEventListener('input', updatePreview);

    // Download functionality
    downloadBtn.addEventListener('click', () => {
        // Ensure card is fully pulled out to capture it properly
        if (getEnvelopePhase() !== 'pulled') {
             setEnvelopePhase('pulled');
             setTimeout(captureCard, 850); // wait for animation
        } else {
             captureCard();
        }
    });

    function captureCard() {
        const originalText = downloadBtn.innerHTML;
        downloadBtn.innerHTML = '<i class="ph ph-spinner ph-spin"></i> กำลังสร้างรูปภาพ...';
        downloadBtn.disabled = true;

        html2canvas(cardElement, {
            scale: 2,
            backgroundColor: null,
            useCORS: true
        }).then(canvas => {
            const link = document.createElement('a');
            link.download = `sweet-greeting-${occasionSelect.value}.png`;
            link.href = canvas.toDataURL('image/png');
            link.click();
            downloadBtn.innerHTML = originalText;
            downloadBtn.disabled = false;
        }).catch(err => {
            console.error('Error:', err);
            alert('ไม่สามารถสร้างรูปภาพได้');
            downloadBtn.innerHTML = originalText;
            downloadBtn.disabled = false;
        });
    }

    // --- URL & QR Code Logic ---
    shareBtn.addEventListener('click', () => {
        const serializedStickers = stickersList.map(s => ({
            e: s.emoji,
            x: s.x,
            y: s.y
        }));

        const data = {
            o: occasionSelect.value,
            t: recipientInput.value,
            m: messageInput.value,
            f: senderInput.value,
            p: currentPhotoData,
            c: selectedColor,
            s: serializedStickers
        };

        const jsonString = JSON.stringify(data);
        const encodedData = encodeURIComponent(jsonString);

        const currentUrl = window.location.href.split('?')[0];
        const shareUrl = `${currentUrl}?data=${encodedData}`;

        if (shareUrl.length > 2500) {
            alert("ข้อควรระวัง: ลิงก์ยาวเกินไปเนื่องจากคุณอัปโหลดรูปภาพโดยตรง แนะนำให้ใช้ช่อง 'วางลิงก์รูปภาพ' แทนการอัปโหลด เพื่อให้ลิงก์สั้นลงและแชร์ได้สะดวกขึ้นครับ");
        }

        shareUrlInput.value = shareUrl;
        
        qrcodeElement.innerHTML = '';
        try {
             new QRCode(qrcodeElement, {
                text: shareUrl,
                width: 160,
                height: 160,
                colorDark : "#d63031",
                colorLight : "#ffffff",
                correctLevel : QRCode.CorrectLevel.L
            });
            qrContainer.classList.add('show');
            qrContainer.scrollIntoView({ behavior: 'smooth' });
        } catch (e) {
            console.error(e);
            alert("ข้อมูลการ์ดยาวเกินไปสำหรับสร้าง QR Code แนะนำให้ใช้ลิงก์รูปภาพ หรือลบสติกเกอร์บางส่วนออกครับ");
        }
    });

    copyLinkBtn.addEventListener('click', () => {
        shareUrlInput.select();
        document.execCommand('copy');
        
        const originalHTML = copyLinkBtn.innerHTML;
        copyLinkBtn.innerHTML = '<i class="ph ph-check"></i> คัดลอกแล้ว!';
        setTimeout(() => {
            copyLinkBtn.innerHTML = originalHTML;
        }, 2000);
    });

    // --- Initialization Check (Receiver Mode) ---
    function checkUrlParams() {
        const params = new URLSearchParams(window.location.search);
        const dataParam = params.get('data');

        if (dataParam) {
            try {
                const decodedJson = decodeURIComponent(dataParam);
                const data = JSON.parse(decodedJson);

                // Populate values
                occasionSelect.value = data.o || 'birthday';
                recipientInput.value = data.t || '';
                messageInput.value = data.m || '';
                senderInput.value = data.f || '';
                selectedColor = data.c || '#ffffff';
                
                colorButtons.forEach(btn => {
                    if (btn.getAttribute('data-color') === selectedColor) {
                        btn.classList.add('active');
                    } else {
                        btn.classList.remove('active');
                    }
                });

                if (data.p) {
                    currentPhotoData = data.p;
                    photoElement.src = data.p;
                    photoContainer.classList.add('has-photo');
                }

                // Switch to View Mode (hides the edit section)
                appContainer.classList.add('view-mode');
                updatePreview();

                // Load stickers list
                if (data.s && Array.isArray(data.s)) {
                    stickersContainer.innerHTML = '';
                    data.s.forEach((stk, idx) => {
                        stickersList.push({
                            emoji: stk.e,
                            x: stk.x,
                            y: stk.y,
                            id: idx
                        });
                        addSticker(stk.e, stk.x, stk.y, idx);
                    });
                }

                // Close the envelope initially so receiver has to open it
                setEnvelopePhase('closed');

            } catch (e) {
                console.error("Error parsing URL data:", e);
            }
        } else {
            updatePreview();
        }
    }

    checkUrlParams();
});
