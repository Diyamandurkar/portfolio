/* --- Helpers --- */
const qs = (sel, el = document) => el.querySelector(sel);
const qsa = (sel, el = document) => Array.from(el.querySelectorAll(sel));
const setLock = (lock) => document.body.classList.toggle('body--lock', lock);

/* --- Global Elements --- */
const modalEl = qs('#project-modal');
const lightboxEl = qs('#lightbox');
const projectGrid = qs('#project-grid');
const filterButtons = qsa('.filter-btn');

let allProjects = []; // To store project data

/* --- Main Function: Runs on Page Load --- */
document.addEventListener('DOMContentLoaded', () => {
  loadProjects();
  initFilterButtons();
  initModalControls();
  initLightboxControls();
});

/* --- 1. Load Projects from JSON --- */
async function loadProjects() {
  try {
    const res = await fetch('./projects.json');
    if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
    const data = await res.json();
    allProjects = data.projects || [];
    renderProjectGrid('all'); // Render all projects initially
  } catch (err) {
    console.error('Failed to load projects.json:', err);
    projectGrid.innerHTML = '<p>Error loading projects. Please try again later.</p>';
  }
}

/* --- 2. Render Project Grid --- */
function renderProjectGrid(filter) {
  projectGrid.innerHTML = ''; // Clear the grid
  
  const filteredProjects = allProjects.filter(p => 
    filter === 'all' || p.category === filter
  );

  if (filteredProjects.length === 0) {
     projectGrid.innerHTML = '<p style="text-align: center;">No projects found in this category.</p>';
     return;
  }

  filteredProjects.forEach(project => {
    const item = document.createElement('div');
    item.className = 'grid-item';
    item.setAttribute('role', 'button');
    item.setAttribute('tabindex', '0');
    item.dataset.projectId = project.id;
    
    item.innerHTML = `
      <img src="${escapeHtml(project.thumbnail)}" alt="${escapeHtml(project.title)}" class="grid-item__image">
      <div class="grid-item__overlay">
        <h3 class="grid-item__title">${escapeHtml(project.title)}</h3>
      </div>
    `;
    
    // Add click event to open modal
    item.addEventListener('click', () => openProject(project));
    item.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openProject(project);
      }
    });

    projectGrid.appendChild(item);
  });
}

/* --- 3. Initialize Filter Buttons --- */
function initFilterButtons() {
  filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      // Update active button state
      filterButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      // Render the grid with the new filter
      const filter = btn.dataset.filter;
      renderProjectGrid(filter);
    });
  });
}

/* --- 4. Modal Controls --- */
function initModalControls() {
  const modalBackdrop = qs('#modal-backdrop');
  const modalCloseBtn = qs('#modal-close');
  
  modalBackdrop.addEventListener('click', closeModal);
  modalCloseBtn.addEventListener('click', closeModal);
}

function openProject(project) {
  if (!project || !modalEl) return;

  // --- A. Populate Header Info ---
  qs('#modal-title').textContent = project.title || '';
  qs('#modal-description').textContent = project.description || '';
  
  // --- B. Populate Details List ---
  const detailsList = qs('#modal-details-list');
  detailsList.innerHTML = ''; // Clear old details
  
  if (project.details) {
    // Loop through details and create list items
    Object.entries(project.details).forEach(([key, value]) => {
      if (value) {
        const li = document.createElement('li');
        const displayValue = Array.isArray(value) ? value.join(', ') : value;
        // Capitalize the key for the label
        const label = key.charAt(0).toUpperCase() + key.slice(1);
        
        li.innerHTML = `<strong>${escapeHtml(label)}:</strong> ${escapeHtml(displayValue)}`;
        detailsList.appendChild(li);
      }
    });
  }

  // --- C. Populate Gallery ---
  const gallery = qs('#modal-gallery');
  gallery.innerHTML = ''; // Clear old images
  
  if (project.gallery && project.gallery.length > 0) {
    project.gallery.forEach(imgSrc => {
      const img = document.createElement('img');
      img.src = escapeHtml(imgSrc);
      img.alt = `${escapeHtml(project.title)} gallery image`;
      img.loading = 'lazy';
      img.addEventListener('click', () => openLightbox(imgSrc));
      gallery.appendChild(img);
    });
  } else {
    gallery.innerHTML = '<p>No gallery images available for this project.</p>';
  }

  // --- D. Show Modal ---
  modalEl.classList.add('is-open');
  setLock(true);
}

function closeModal() {
  if (!modalEl) return;
  modalEl.classList.remove('is-open');
  setLock(false);
}

/* --- 5. Lightbox Controls --- */
function initLightboxControls() {
  const lightboxCloseBtn = qs('#lightbox-close');
  
  lightboxCloseBtn.addEventListener('click', closeLightbox);
  lightboxEl.addEventListener('click', (e) => {
    // Close if clicking the backdrop, not the image itself
    if (e.target === lightboxEl) {
      closeLightbox();
    }
  });
}

function openLightbox(imgSrc) {
  if (!lightboxEl || !imgSrc) return;
  qs('#lightbox-img').src = imgSrc;
  lightboxEl.classList.add('is-open');
  setLock(true); // Keep body locked
}

function closeLightbox() {
  if (!lightboxEl) return;
  lightboxEl.classList.remove('is-open');
  // Only unlock body if modal is ALSO closed
  if (!modalEl.classList.contains('is-open')) {
    setLock(false);
  }
}

/* --- 6. Helper Functions --- */
function escapeHtml(s=''){ 
  return String(s||'').replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[m])); 
}
