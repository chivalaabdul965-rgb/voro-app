document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const uploadZone = document.getElementById('upload-zone');
    const imageUpload = document.getElementById('image-upload');
    const uploadContent = document.getElementById('upload-content');
    const previewContainer = document.getElementById('preview-container');
    const imagePreview = document.getElementById('image-preview');
    const removeImageBtn = document.getElementById('remove-image');
    
    const promptInput = document.getElementById('prompt-input');
    const generateBtn = document.getElementById('generate-btn');
    
    const loadingOverlay = document.getElementById('loading-overlay');
    const progressFill = document.getElementById('progress-fill');
    const secretToast = document.getElementById('secret-toast');
    
    const vibeBtns = document.querySelectorAll('.vibe-btn');
    
    const resultsSection = document.getElementById('results-section');
    const carouselTrack = document.getElementById('carousel-track');
    const carouselIndicators = document.getElementById('carousel-indicators');

    // State
    let hasImage = false;
    let currentSlide = 0;
    let generatedImages = [];
    let touchStartX = 0;
    let touchEndX = 0;
    let currentVibe = 'none';

    // --- Vibe Selection Logic ---
    vibeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active from all
            vibeBtns.forEach(b => b.classList.remove('active'));
            // Add active to clicked
            btn.classList.add('active');
            currentVibe = btn.dataset.vibe;
            checkReadyState();
        });
    });

    // --- Upload Logic ---

    uploadZone.addEventListener('click', () => {
        if (!hasImage) {
            imageUpload.click();
        }
    });

    imageUpload.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                imagePreview.src = e.target.result;
                uploadContent.classList.add('hidden');
                previewContainer.classList.remove('hidden');
                uploadZone.classList.add('has-image');
                hasImage = true;
                checkReadyState();
            };
            reader.readAsDataURL(file);
        }
    });

    removeImageBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        imageUpload.value = '';
        imagePreview.src = '';
        uploadContent.classList.remove('hidden');
        previewContainer.classList.add('hidden');
        uploadZone.classList.remove('has-image');
        hasImage = false;
        checkReadyState();
    });

    // --- Prompt Logic ---

    promptInput.addEventListener('input', () => {
        checkReadyState();
    });

    function checkReadyState() {
        const promptText = promptInput.value.trim();
        // Allow generation if they have an image AND either typed a prompt OR picked a vibe
        if (hasImage && (promptText.length > 0 || currentVibe !== 'none')) {
            generateBtn.disabled = false;
        } else {
            generateBtn.disabled = true;
        }
    }

    // --- Generation Mock Logic ---

    generateBtn.addEventListener('click', async () => {
        if (generateBtn.disabled) return;
        
        // Hide results if they were showing
        resultsSection.classList.add('hidden');
        
        // Show loading
        loadingOverlay.classList.remove('hidden');
        
        // --- SECRET PROMPT ENGINE ---
        const userPrompt = promptInput.value.trim();
        let finalPrompt = userPrompt;
        
        if (currentVibe !== 'none') {
            // Voro Secret Sauce Formula Injection
            const vibePrompts = {
                'ceo': 'Professional corporate CEO office, high-rise window view, dramatic volumetric lighting, 8k resolution, cinematic composition, Instagram aesthetic',
                'cyberpunk': 'Vibrant neon cyberpunk city streets, rain reflections, glowing signs, cinematic lighting, 8k resolution, highly detailed',
                'minimal': 'Zen minimalist empty white studio, soft diffused natural lighting, plant shadows, ultra clean, high end editorial photography',
                'billionaire': 'Luxurious billionaire mansion interior, modern architecture, infinity pool, golden hour lighting, hyper-realistic, luxury lifestyle'
            };
            finalPrompt = `${userPrompt} ${vibePrompts[currentVibe]}`.trim();
            
            // Show toast
            secretToast.classList.remove('hidden');
            console.log("VORO SECRET PROMPT FIRED: ", finalPrompt);
        }
        
        // Animate progress bar (simulating API wait)
        let progress = 0;
        const progressInterval = setInterval(() => {
            progress += Math.random() * 15;
            if (progress > 90) progress = 90; // Wait for real API response
            progressFill.style.width = `${progress}%`;
        }, 500);

        try {
            // Securely call our backend to protect the API Key
            const apiUrl = window.location.hostname === 'localhost' || window.location.protocol === 'file:' 
                ? 'http://localhost:3000/api/generate' 
                : '/api/generate';

            const response = await fetch(apiUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    prompt: finalPrompt,
                    vibe: currentVibe,
                    imageBase64: imagePreview.src
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to generate image');
            }

            // Finish progress bar
            clearInterval(progressInterval);
            progressFill.style.width = `100%`;
            
            setTimeout(() => {
                loadingOverlay.classList.add('hidden');
                secretToast.classList.add('hidden');
                progressFill.style.width = `0%`;
                showResults(data.images);
            }, 300);

        } catch (error) {
            clearInterval(progressInterval);
            loadingOverlay.classList.add('hidden');
            secretToast.classList.add('hidden');
            progressFill.style.width = `0%`;
            alert('Error: ' + error.message);
            console.error('Generation Error:', error);
        }
    });

    function showResults(images = []) {
        if (images.length === 0) {
            // Fallback mock if API returned empty
            generatedImages = [
                'https://images.unsplash.com/photo-1558244402-286dd748c593?q=80&w=800&h=1000&fit=crop',
                'https://images.unsplash.com/photo-1563240619-44ce02d8a264?q=80&w=800&h=1000&fit=crop',
                'https://images.unsplash.com/photo-1511556532299-8f662fc26c06?q=80&w=800&h=1000&fit=crop'
            ];
        } else {
            generatedImages = images;
        }

        renderCarousel();
        resultsSection.classList.remove('hidden');
        
        // Scroll to results smoothly
        setTimeout(() => {
            resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 100);
    }

    // --- Carousel Logic ---

    function renderCarousel() {
        carouselTrack.innerHTML = '';
        carouselIndicators.innerHTML = '';
        currentSlide = 0;

        generatedImages.forEach((src, index) => {
            // Create slide
            const item = document.createElement('div');
            item.className = 'carousel-item';
            
            const img = document.createElement('img');
            img.src = src;
            img.alt = `Generated Art ${index + 1}`;
            
            item.appendChild(img);
            carouselTrack.appendChild(item);

            // Create indicator
            const dot = document.createElement('div');
            dot.className = `indicator ${index === 0 ? 'active' : ''}`;
            dot.dataset.index = index;
            carouselIndicators.appendChild(dot);
        });

        updateCarouselPosition();
    }

    function updateCarouselPosition() {
        carouselTrack.style.transform = `translateX(-${currentSlide * 100}%)`;
        
        // Update indicators
        document.querySelectorAll('.indicator').forEach((dot, index) => {
            dot.classList.toggle('active', index === currentSlide);
        });
    }

    // Swipe logic for Carousel
    carouselTrack.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
    }, {passive: true});

    carouselTrack.addEventListener('touchend', (e) => {
        touchEndX = e.changedTouches[0].screenX;
        handleSwipe();
    }, {passive: true});
    
    // Mouse swipe support for desktop testing
    let isDragging = false;
    carouselTrack.addEventListener('mousedown', (e) => {
        isDragging = true;
        touchStartX = e.screenX;
    });
    
    window.addEventListener('mouseup', (e) => {
        if(isDragging) {
            isDragging = false;
            touchEndX = e.screenX;
            handleSwipe();
        }
    });

    function handleSwipe() {
        const threshold = 50; // minimum distance to register a swipe
        const diff = touchStartX - touchEndX;

        if (diff > threshold) {
            // Swiped left (next slide)
            if (currentSlide < generatedImages.length - 1) {
                currentSlide++;
                updateCarouselPosition();
            }
        } else if (diff < -threshold) {
            // Swiped right (previous slide)
            if (currentSlide > 0) {
                currentSlide--;
                updateCarouselPosition();
            }
        }
    }
});
