// A failed remote image leaves a readable initials placeholder.
document.querySelectorAll('.portrait img').forEach(function (img) {
  function fallback() { img.hidden = true; img.style.display = 'none'; }
  img.addEventListener('error', fallback);
  if (img.complete && !img.naturalWidth) fallback();
});
