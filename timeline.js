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
  const card = event.querySelector('.event-card');
  const heading = card.querySelector('h3');
  const text = normalize(card.textContent);
  const example = (heading?.textContent ?? card.textContent).split('/', 1)[0].trim().replace(/\s+/g, ' ');
  return { event, number, text, example };
});

const examples = events.filter(({ number, example }) => Number(number) > 0 && example)
  .slice(0, 2).map(({ example }) => example);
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

for (const preview of timeline.querySelectorAll('.event-image-preview')) {
  const image = preview.querySelector('img');
  const status = preview.querySelector('.event-image-status');
  if (image.complete && image.naturalWidth) continue;

  preview.dataset.state = 'loading';
  status.textContent = '图片加载中…';
  status.hidden = false;

  image.decode().then(() => {
    delete preview.dataset.state;
    status.hidden = true;
  }, () => {
    preview.dataset.state = 'error';
    status.textContent = '图片加载失败';
  });
}
