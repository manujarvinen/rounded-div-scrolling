const tracks = document.querySelectorAll('.track');

function updateRectangles() {
  const viewportHeight = window.innerHeight;

  tracks.forEach((track) => {
    const rectangle = track.querySelector('.rectangle');
    const top = track.getBoundingClientRect().top;
    const entering = Math.max(0, Math.min(1, 1 - top / viewportHeight));
    const leaving = Math.max(0, Math.min(1, -top / viewportHeight));

    rectangle.classList.toggle('is-active', top < viewportHeight && top > -viewportHeight);
    rectangle.style.setProperty('--clip-top', `${(1 - entering) * 100}%`);
    rectangle.style.setProperty('--clip-bottom', `${leaving * 100}%`);
  });
}

let framePending = false;

function requestUpdate() {
  if (framePending) return;
  framePending = true;

  requestAnimationFrame(() => {
    updateRectangles();
    framePending = false;
  });
}

window.addEventListener('scroll', requestUpdate, { passive: true });
window.addEventListener('resize', requestUpdate);
updateRectangles();
