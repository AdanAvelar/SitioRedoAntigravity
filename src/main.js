import './style.css'
import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

// Initialize Lenis for Smooth Scrolling
const lenis = new Lenis({
  duration: 1.2,
  easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), 
  direction: 'vertical',
  gestureDirection: 'vertical',
  smooth: true,
})

lenis.on('scroll', ScrollTrigger.update)
gsap.ticker.add((time) => { lenis.raf(time * 1000) })
gsap.ticker.lagSmoothing(0)

// 1. Page Load Transition
const tl = gsap.timeline({
  onComplete: () => {
    document.querySelector('.page-transition').style.display = 'none';
  }
});

tl.to('.trans-text', { opacity: 0, y: -20, duration: 1, delay: 0.5, ease: 'power2.inOut' })
  .to('.trans-pane', { 
    scaleY: 0, 
    transformOrigin: 'top', 
    duration: 1.2, 
    stagger: 0.1, 
    ease: 'expo.inOut' 
  }, "-=0.5")
  .fromTo('.c-welcome .line-1', { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: 1, ease: 'power3.out' }, "-=0.5")
  .fromTo('.c-welcome .line-2', { opacity: 0, x: 50 }, { opacity: 1, x: 0, duration: 1, ease: 'power3.out' }, "-=0.8")
  .fromTo('.c-welcome .line-3', { opacity: 0, y: -50 }, { opacity: 1, y: 0, duration: 1, ease: 'power3.out' }, "-=0.8")
  .fromTo('.c-welcome .stone', { scale: 0.8, opacity: 0 }, { scale: 1, opacity: 1, duration: 2, ease: 'power4.out' }, "-=1.5");

// 2. Parallax Stone
gsap.to('.c-welcome .stone', {
  yPercent: 30,
  ease: 'none',
  scrollTrigger: {
    trigger: '.c-welcome',
    start: 'top top',
    end: 'bottom top',
    scrub: true
  }
});

// --- 3. Places Section Image Stack (3D-like parallax) ---
const serviceTitles = ["Strategy Consulting", "Data Analytics", "Financial Advisory", "Team Training"];
const nameEl = document.querySelector('.place-name');
const counterEl = document.querySelector('.order span');
let currentServiceIndex = 0;

const tlPlaces = gsap.timeline({
  scrollTrigger: {
    trigger: '.c-places',
    start: 'top top', 
    end: 'bottom bottom', 
    scrub: 1,
    onUpdate: (self) => {
      const placesImg = gsap.utils.toArray('.carousel-stack figure');
      // Phase 1 (converging) happens from 0 to logic point. We map text to Phase 2.
      let normalizedProgress = Math.max(0, (self.progress - 0.3) / 0.7);
      let index = Math.round(normalizedProgress * (placesImg.length - 1));
      
      if (index !== currentServiceIndex) {
        currentServiceIndex = index;
        if(nameEl) nameEl.innerText = serviceTitles[index];
        if(counterEl) counterEl.innerText = `${index + 1}/${placesImg.length}`;
      }
    }
  }
});

const placesImg = gsap.utils.toArray('.carousel-stack figure');

// Initial setup: The final stacked 3D arrangement
placesImg.forEach((img, i) => {
  gsap.set(img, {
    xPercent: 0,
    yPercent: 0,
    y: i * 40,
    scale: 1 - (i * 0.05),
    zIndex: placesImg.length - i,
    opacity: 1
  });
});

// Phase 1: Arrive FROM a scattered collage (0 to 1)
const scatteredPositions = [
  { xPercent: 0, yPercent: 0, scale: 1 },         // Center (Hero)
  { xPercent: 120, yPercent: -40, scale: 0.8 },   // Top Right
  { xPercent: 100, yPercent: 60, scale: 0.7 },    // Bottom Right
  { xPercent: -100, yPercent: 30, scale: 0.9 }    // Bottom Left
];

placesImg.forEach((img, i) => {
  if (i > 0) { // Center image doesn't scatter
    tlPlaces.from(img, {
      xPercent: scatteredPositions[i].xPercent,
      yPercent: scatteredPositions[i].yPercent,
      y: scatteredPositions[i].yPercent * 2, // Extra vertical spread
      scale: scatteredPositions[i].scale,
      rotation: -10 + (Math.random() * 20),
      ease: 'power2.out',
      duration: 1
    }, 0); 
  }
});

// Phase 2: Sequential Fade Out & Shift Forward
const startPhase2 = 1.3; // Give a slight pause after converging
placesImg.forEach((img, i) => {
  if (i < placesImg.length - 1) {
    // Top card fades out in place (no flying up)
    tlPlaces.to(img, {
      opacity: 0,
      ease: 'power2.inOut',
      duration: 1
    }, startPhase2 + i); 
    
    // Remaining cards shift forward
    for (let j = i + 1; j < placesImg.length; j++) {
      let newIndex = j - i - 1; 
      tlPlaces.to(placesImg[j], {
        y: newIndex * 40,
        scale: 1 - (newIndex * 0.05),
        ease: 'power2.out',
        duration: 1
      }, startPhase2 + i);
    }
  }
});

// Arrow Button Logic to scroll to exact positions
const nextBtn = document.querySelector('.sequence-nav .next');
const prevBtn = document.querySelector('.sequence-nav .prev');
const placesSection = document.querySelector('.c-places');

if (nextBtn && prevBtn && placesSection) {
  nextBtn.addEventListener('click', () => {
    if (currentServiceIndex < placesImg.length - 1) {
      const scrollDist = placesSection.offsetHeight - window.innerHeight;
      const step = scrollDist / (placesImg.length - 1);
      lenis.scrollTo(placesSection.offsetTop + (step * (currentServiceIndex + 1)) + 5, { duration: 1.5 });
    }
  });

  prevBtn.addEventListener('click', () => {
    if (currentServiceIndex > 0) {
      const scrollDist = placesSection.offsetHeight - window.innerHeight;
      const step = scrollDist / (placesImg.length - 1);
      lenis.scrollTo(placesSection.offsetTop + (step * (currentServiceIndex - 1)) + 5, { duration: 1.5 });
    }
  });
}
// --- End Places Logic ---

// 4. Objects Title Horizontal Movement
gsap.to('.mover-l', {
  xPercent: -50,
  ease: 'none',
  scrollTrigger: {
    trigger: '.c-objects',
    start: 'top bottom',
    end: 'bottom top',
    scrub: true
  }
});

gsap.to('.mover-r', {
  xPercent: 50,
  ease: 'none',
  scrollTrigger: {
    trigger: '.c-objects',
    start: 'top bottom',
    end: 'bottom top',
    scrub: true
  }
});

// 5. Updates Carousel Horizontal Scroll
gsap.to('.figure-sequence', {
  xPercent: -66.66,
  ease: 'none',
  scrollTrigger: {
    trigger: '.c-updates',
    start: 'top center',
    end: 'bottom center',
    scrub: true
  }
});

// --- 6. Rosa Video Scroll-Stop Logic ---
const canvas = document.getElementById('rosa-canvas');
if (canvas) {
  const context = canvas.getContext('2d');
  
  canvas.width = window.innerWidth * window.devicePixelRatio;
  canvas.height = window.innerHeight * window.devicePixelRatio;

  const frameCount = 122; // From FFmpeg extraction
  const currentFrame = index => (
    `/rosa-frames/frame_${(index + 1).toString().padStart(4, '0')}.jpg`
  );

  const images = [];
  const preloadImages = () => {
    for (let i = 0; i < frameCount; i++) {
      const img = new Image();
      img.src = currentFrame(i);
      images.push(img);
    }
  };

  const render = (index) => {
    if (images[index] && images[index].complete) {
      const img = images[index];
      const hRatio = canvas.width / img.width;
      const vRatio = canvas.height / img.height;
      const ratio = Math.max(hRatio, vRatio);
      const centerShift_x = (canvas.width - img.width * ratio) / 2;
      const centerShift_y = (canvas.height - img.height * ratio) / 2;

      context.clearRect(0, 0, canvas.width, canvas.height);
      context.drawImage(img, 0, 0, img.width, img.height,
         centerShift_x, centerShift_y, img.width * ratio, img.height * ratio);
    }
  };

  preloadImages();
  images[0].onload = () => render(0);

  const videoObj = { frame: 0 };
  gsap.to(videoObj, {
    frame: frameCount - 1,
    snap: "frame",
    ease: "none",
    scrollTrigger: {
      trigger: '.c-places-after',
      start: 'top top',
      end: 'bottom bottom',
      scrub: 1
    },
    onUpdate: () => render(videoObj.frame)
  });

  window.addEventListener('resize', () => {
    canvas.width = window.innerWidth * window.devicePixelRatio;
    canvas.height = window.innerHeight * window.devicePixelRatio;
    render(videoObj.frame);
  });
}
