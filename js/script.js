const header = document.querySelector('.site-header');
const menuToggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.main-nav');

function updateHeader(){ header.classList.toggle('scrolled', window.scrollY > 40); }
window.addEventListener('scroll', updateHeader, {passive:true});
updateHeader();

menuToggle.addEventListener('click', () => {
  const open = menuToggle.getAttribute('aria-expanded') === 'true';
  menuToggle.setAttribute('aria-expanded', String(!open));
  menuToggle.setAttribute('aria-label', open ? 'Open navigation' : 'Close navigation');
  nav.classList.toggle('open', !open);
});
nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  nav.classList.remove('open');
  menuToggle.setAttribute('aria-expanded', 'false');
  menuToggle.setAttribute('aria-label', 'Open navigation');
}));

const revealObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach(entry => {
    if(entry.isIntersecting){ entry.target.classList.add('visible'); observer.unobserve(entry.target); }
  });
}, {threshold:0.12});
document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

document.querySelectorAll('[data-service]').forEach(link => {
  link.addEventListener('click', () => {
    const select = document.querySelector('select[name="event"]');
    if(select) select.value = link.dataset.service;
  });
});
document.querySelectorAll('[data-package]').forEach(link => {
  link.addEventListener('click', () => {
    const select = document.querySelector('select[name="event"]');
    if(select) select.value = 'Other celebration';
    const msg = document.querySelector('textarea[name="message"]');
    if(msg) msg.value = 'I would like to enquire about the Combine Package (Haldi, Mehendi and Home Decoration).';
  });
});

// Gallery filters
const filterButtons = document.querySelectorAll('.filter-btn');
const galleryItems = [...document.querySelectorAll('.gallery-item')];
filterButtons.forEach(button => button.addEventListener('click', () => {
  filterButtons.forEach(b => b.classList.remove('active'));
  button.classList.add('active');
  const filter = button.dataset.filter;
  galleryItems.forEach(item => item.classList.toggle('is-hidden', filter !== 'all' && item.dataset.category !== filter));
}));

// Accessible lightbox with keyboard navigation
const lightbox = document.querySelector('.lightbox');
const lightboxImage = lightbox.querySelector('img');
const lightboxCaption = lightbox.querySelector('.lightbox-caption');
let visibleGallery = [];
let currentImage = 0;
function refreshVisibleGallery(){ visibleGallery = galleryItems.filter(item => !item.classList.contains('is-hidden')); }
function showImage(index){
  if(!visibleGallery.length) refreshVisibleGallery();
  currentImage = (index + visibleGallery.length) % visibleGallery.length;
  const item = visibleGallery[currentImage];
  lightboxImage.src = item.dataset.full || item.querySelector('img').src;
  lightboxImage.alt = item.querySelector('img').alt;
  lightboxCaption.textContent = item.querySelector('span')?.textContent || 'SM Vision Events';
}
function openLightbox(item){
  refreshVisibleGallery();
  showImage(visibleGallery.indexOf(item));
  lightbox.hidden = false;
  document.body.style.overflow = 'hidden';
  lightbox.querySelector('.lightbox-close').focus();
}
function closeLightbox(){
  lightbox.hidden = true;
  document.body.style.overflow = '';
}
galleryItems.forEach(item => item.addEventListener('click', () => openLightbox(item)));
lightbox.querySelector('.lightbox-close').addEventListener('click', closeLightbox);
lightbox.querySelector('.lightbox-prev').addEventListener('click', () => showImage(currentImage - 1));
lightbox.querySelector('.lightbox-next').addEventListener('click', () => showImage(currentImage + 1));
lightbox.addEventListener('click', e => { if(e.target === lightbox) closeLightbox(); });
document.addEventListener('keydown', e => {
  if(lightbox.hidden) return;
  if(e.key === 'Escape') closeLightbox();
  if(e.key === 'ArrowLeft') showImage(currentImage - 1);
  if(e.key === 'ArrowRight') showImage(currentImage + 1);
});

// WhatsApp enquiry form
const form = document.querySelector('#enquiry-form');
form.addEventListener('submit', e => {
  e.preventDefault();
  const data = new FormData(form);
  const name = String(data.get('name') || '').trim();
  const phone = String(data.get('phone') || '').replace(/\D/g, '');
  const eventType = String(data.get('event') || '').trim();
  const error = form.querySelector('.form-error');
  if(!name || !eventType || !phone){
    error.textContent = 'Please enter your name, phone number and event type.';
    return;
  }
  if(!/^(?:91)?[6-9]\d{9}$/.test(phone)){
    error.textContent = 'Please enter a valid 10-digit Indian mobile number.';
    return;
  }
  error.textContent = '';
  const fields = [
    'Hello SM Vision Events! I would like to enquire about an event.',
    `Name: ${name}`,
    `My phone: ${phone}`,
    `Event: ${eventType}`,
    `Event date: ${data.get('date') || 'Not decided'}`,
    `Event location: ${data.get('location') || 'Not specified'}`,
    `Estimated budget: ${data.get('budget') || 'Not decided'}`,
    `Message: ${String(data.get('message') || '').trim() || 'No additional message'}`
  ];
  const url = `https://wa.me/919211404806?text=${encodeURIComponent(fields.join('\n'))}`;
  window.open(url, '_blank', 'noopener,noreferrer');
});

// Pause video when not in view to reduce unnecessary playback
const promoVideo = document.querySelector('.film-frame video');
if(promoVideo && 'IntersectionObserver' in window){
  const videoObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if(entry.isIntersecting) promoVideo.play().catch(() => {});
      else promoVideo.pause();
    });
  }, {threshold:0.2});
  videoObserver.observe(promoVideo);
}
