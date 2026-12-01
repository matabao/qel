const search = document.querySelector('.event-search');
const queryInput = document.querySelector('#event-query');
const clearButton = document.querySelector('#clear-query');
const searchStatus = document.querySelector('#search-status');
const rangeLinks = document.querySelector('.jump');
const timeline = document.querySelector('.timeline');

function normalize(text) {
  return text.normalize('NFKC').toLowerCase().replace(/\s+/g, '');
}

const events = Array.from(timeline.querySelectorAll('.event'), event => {
  const number = event.querySelector('.event-date').textContent.trim();
  const text = normalize(event.querySelector('.event-card').textContent);
  return { event, number, text };
});

const examples = events.filter(({ number }) => Number(number) > 0).slice(0, 2).map(({ event }) => {
  return event.querySelector('h3').textContent.split('/')[0].trim();
});
queryInput.placeholder = examples.length ? `例如 ${examples.join('、')}` : '搜索蛭朝纪事';

function filterEvents() {
  const query = normalize(queryInput.value);
  let matches = 0;
  for (const { event, number, text } of events) {
    const matchesNumber = /^\d+$/.test(query) && Number(query) === Number(number);
    event.hidden = !text.includes(query) && !matchesNumber;
    if (!event.hidden) matches += 1;
  }
  timeline.hidden = matches === 0;
  rangeLinks.hidden = Boolean(query);
  clearButton.disabled = queryInput.value.length === 0;
  searchStatus.textContent = query
    ? matches ? `找到 ${matches} 条记录` : '没有找到匹配的记录。'
    : '';
}

queryInput.addEventListener('input', filterEvents);
clearButton.addEventListener('click', () => {
  queryInput.value = '';
  filterEvents();
  queryInput.focus();
});
window.addEventListener('pageshow', filterEvents);
window.addEventListener('hashchange', () => {
  const target = document.getElementById(location.hash.slice(1));
  if (target?.matches('.event[hidden]')) {
    queryInput.value = '';
    filterEvents();
    target.scrollIntoView();
  }
});
filterEvents();
search.hidden = false;
