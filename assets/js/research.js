document.querySelectorAll('.research-media video').forEach(video => {
const showError = () => { if (video.querySelector('source').hasAttribute('src')) video.parentElement.querySelector('.media-error').hidden = false; };
video.addEventListener('error', showError); video.querySelector('source').addEventListener('error', showError);
});
