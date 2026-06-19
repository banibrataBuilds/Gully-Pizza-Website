// Configuration
const totalFrames = 156;
const images = [];
const frameIndexRange = totalFrames - 1; // 0 to 155
const lerpFactor = 0.15; // Smoothness factor (lower = smoother/slower)

// State variables
let targetFrame = 0;
let currentFrame = 0;
let lastRenderedFrame = -1;
let imagesLoaded = 0;

// DOM Elements
const canvas = document.getElementById('pizza-canvas');
const ctx = canvas.getContext('2d');
const preloader = document.getElementById('preloader');
const loaderBar = document.querySelector('.loader-bar');
const loaderText = document.querySelector('.loader-text');
const heroTextOverlay = document.getElementById('hero-text-overlay');

// Helper to pad numbers (e.g., 1 -> "001")
const pad = (num, size) => {
  let s = num + "";
  while (s.length < size) s = "0" + s;
  return s;
};

// Return the image source file path for a frame index
function getFrameSrc(index) {
  // Frames are named ezgif-frame-001.jpg through ezgif-frame-156.jpg
  // Input index is 0-based, so map 0-155 to 1-156
  const fileNum = pad(index + 1, 3);
  return `./ezgif-frame-${fileNum}.jpg`;
}

// Preload all frames
function preloadImages() {
  return new Promise((resolve) => {
    for (let i = 0; i < totalFrames; i++) {
      const img = new Image();
      img.src = getFrameSrc(i);
      img.onload = () => {
        imagesLoaded++;
        updateLoaderProgress();
        if (imagesLoaded === totalFrames) {
          resolve();
        }
      };
      img.onerror = () => {
        console.error(`Failed to load image frame at index: ${i}`);
        imagesLoaded++;
        updateLoaderProgress();
        if (imagesLoaded === totalFrames) {
          resolve();
        }
      };
      images.push(img);
    }
  });
}

// Update the preloader bar visual
function updateLoaderProgress() {
  const percent = Math.round((imagesLoaded / totalFrames) * 100);
  if (loaderBar) loaderBar.style.width = `${percent}%`;
  if (loaderText) loaderText.textContent = `Baking Gully Pizza: ${percent}%`;
}

// Hide preloader once resources are loaded
function hidePreloader() {
  if (preloader) {
    preloader.classList.add('fade-out');
  }
}

// Draw a specific frame to the canvas with "cover" aspect-ratio centering
function drawFrame(frameIndex) {
  const img = images[frameIndex];
  if (!img) return;

  const canvasWidth = canvas.width;
  const canvasHeight = canvas.height;

  ctx.clearRect(0, 0, canvasWidth, canvasHeight);

  // Calculate drawing sizes based on natural aspect ratios
  const imgWidth = img.naturalWidth || img.width || 1920;
  const imgHeight = img.naturalHeight || img.height || 1080;
  
  const canvasRatio = canvasWidth / canvasHeight;
  const imgRatio = imgWidth / imgHeight;

  let drawWidth, drawHeight, drawX, drawY;

  if (canvasRatio > imgRatio) {
    // Canvas is wider relative to image
    drawWidth = canvasWidth;
    drawHeight = canvasWidth / imgRatio;
    drawX = 0;
    drawY = (canvasHeight - drawHeight) / 2;
  } else {
    // Canvas is taller relative to image
    drawWidth = canvasHeight * imgRatio;
    drawHeight = canvasHeight;
    drawX = (canvasWidth - drawWidth) / 2;
    drawY = 0;
  }

  ctx.drawImage(img, drawX, drawY, drawWidth, drawHeight);
}

// Fit canvas to viewport
function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  
  // Re-draw current frame immediately on resize
  const frameToDraw = Math.round(currentFrame);
  if (images[frameToDraw]) {
    drawFrame(frameToDraw);
  }
}

// Compute scroll percent and update target frame
function updateScrollProgress() {
  const scrollTop = window.scrollY || window.pageYOffset;
  
  // The scroll-spacer is 300vh, so scroll animation should complete when scrolling 300vh
  const animationScrollRange = window.innerHeight * 3;
  if (animationScrollRange <= 0) return;

  const scrollPercent = scrollTop / animationScrollRange;
  // Bound strictly between 0 and 1
  const boundedPercent = Math.max(0, Math.min(1, scrollPercent));
  
  // Calculate target frame
  targetFrame = boundedPercent * frameIndexRange;

  // Heading & sub-heading fade away over the first 30% of the scroll animation
  if (heroTextOverlay) {
    if (boundedPercent <= 0.30) {
      const opacity = 1 - (boundedPercent / 0.30);
      heroTextOverlay.style.opacity = opacity;
      heroTextOverlay.style.transform = 'translateY(' + (-boundedPercent / 0.30 * 40) + 'px)';
      heroTextOverlay.style.visibility = 'visible';
    } else {
      heroTextOverlay.style.opacity = 0;
      heroTextOverlay.style.transform = 'translateY(-40px)';
      heroTextOverlay.style.visibility = 'hidden';
    }
  }
}

// Core animation loop (lerping frame changes)
function tick() {
  // Linear interpolation: current = current + (target - current) * lerpFactor
  const diff = targetFrame - currentFrame;
  
  if (Math.abs(diff) > 0.01) {
    currentFrame += diff * lerpFactor;
  } else {
    currentFrame = targetFrame;
  }

  const roundedFrame = Math.round(currentFrame);
  
  // Only redraw if the integer frame index has actually changed
  if (roundedFrame !== lastRenderedFrame) {
    drawFrame(roundedFrame);
    lastRenderedFrame = roundedFrame;
  }

  requestAnimationFrame(tick);
}

// Setup Event Listeners
window.addEventListener('resize', resizeCanvas);
window.addEventListener('scroll', updateScrollProgress);

// Initialize Project
async function init() {
  // Set initial canvas size
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  
  // Start image preload
  await preloadImages();
  
  // First draw of frame 0
  drawFrame(0);
  
  // Hide preloader screen
  hidePreloader();
  
  // Setup initial scroll position calculations
  updateScrollProgress();
  
  // Start animation loop
  tick();
}

// Run init
init();

// --- Navigation Logic ---

// Navbar background transition on scroll
const navbar = document.getElementById('main-nav');
const navScrollThreshold = window.innerHeight; // Height of hero/animation section (approx)

window.addEventListener('scroll', () => {
  if (window.scrollY > 50) {
    // Passed the very top - solidify background a bit more
    navbar.style.background = 'rgba(0,0,0,0.85)';
    navbar.style.backdropFilter = 'blur(16px)';
    navbar.style.webkitBackdropFilter = 'blur(16px)';
    navbar.style.boxShadow = '0 4px 30px rgba(0, 0, 0, 0.1)';
  } else {
    // At the top - mostly transparent
    navbar.style.background = 'rgba(0,0,0,0.15)';
    navbar.style.backdropFilter = 'blur(12px)';
    navbar.style.webkitBackdropFilter = 'blur(12px)';
    navbar.style.boxShadow = 'none';
  }
});

// Smooth scrolling for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    e.preventDefault();
    const targetId = this.getAttribute('href');
    
    // Close mobile menu if open
    mobileMenu.classList.add('hidden');
    
    if (targetId === '#top') {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
      return;
    }
    
    const targetElement = document.querySelector(targetId);
    if (targetElement) {
      // Get the target's position relative to the document
      const targetPosition = targetElement.getBoundingClientRect().top + window.pageYOffset;
      // Account for fixed navbar height (approx 80px)
      const offsetPosition = targetPosition - 80;
      
      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
    }
  });
});

// Mobile menu toggle
const mobileMenuBtn = document.getElementById('mobile-menu-btn');
const mobileMenu = document.getElementById('mobile-menu');

if (mobileMenuBtn && mobileMenu) {
  mobileMenuBtn.addEventListener('click', () => {
    mobileMenu.classList.toggle('hidden');
  });
}
