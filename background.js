(() => {
  const canvas = document.getElementById('creative-background');
  if (!canvas) return;
  
  const ctx = canvas.getContext('2d');
  let width = (canvas.width = window.innerWidth);
  let height = (canvas.height = window.innerHeight);

  // Use the accent color from the CSS
  const accentColor = getComputedStyle(document.documentElement).getPropertyValue('--color-accent') || '#b85c38';
  
  // Mouse position
  const mouse = { x: -200, y: -200 };
  const lastMouse = { x: -200, y: -200 };
  
  document.addEventListener('mousemove', (e) => {
    lastMouse.x = mouse.x;
    lastMouse.y = mouse.y;
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });

  // Animation loop
  function animate() {
    // This is the core of the "fade-out" effect.
    // Instead of clearing, we draw a semi-transparent layer of the BG color.
    // This makes old drawings fade away slowly.
    ctx.fillStyle = 'rgba(253, 252, 249, 0.1)'; // 10% opacity fade
    ctx.fillRect(0, 0, width, height);
    
    // Draw the "pencil line"
    // Only draw if the mouse has moved
    if (Math.abs(lastMouse.x - mouse.x) > 0.1 || Math.abs(lastMouse.y - mouse.y) > 0.1) {
      ctx.beginPath();
      ctx.lineWidth = 1; // Very thin line
      ctx.strokeStyle = accentColor;
      ctx.moveTo(lastMouse.x, lastMouse.y);
      ctx.lineTo(mouse.x, mouse.y);
      ctx.stroke();
    }
    
    // Update last mouse position for the next frame
    lastMouse.x = mouse.x;
    lastMouse.y = mouse.y;

    requestAnimationFrame(animate);
  }

  // Resize handling
  let resizeTimeout;
  window.addEventListener("resize", () => {
     clearTimeout(resizeTimeout);
     resizeTimeout = setTimeout(() => {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
     }, 100);
  });

  // Start the animation
  animate();
})();
