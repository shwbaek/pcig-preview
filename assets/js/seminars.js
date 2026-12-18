const seminarDate = new Intl.DateTimeFormat('sv-SE', {timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
document.querySelectorAll('.sem-badge[data-upcoming-through]').forEach(badge => {
  if (badge.dataset.upcomingThrough < seminarDate) badge.remove();
});
