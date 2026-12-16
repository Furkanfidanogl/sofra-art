const group = document.querySelector('.info-filters');
const buttons = group?.querySelectorAll('[data-topic-filter]') || [];
if (group) group.hidden = false;
buttons.forEach(button => button.addEventListener('click', () => {
  const topic = button.dataset.topicFilter;
  buttons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
  document.querySelectorAll('.info-read').forEach(card => {
    card.hidden = topic !== 'all' && topic !== card.dataset.topic;
  });
}));
