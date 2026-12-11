const exam = document.querySelector('#exam');
const examData = document.querySelector('#exam-data');
const sections = JSON.parse(examData.textContent);
const questionList = document.querySelector('#questions');
const sectionLinks = document.querySelector('#sections');
const result = document.querySelector('#result');
const rating = document.querySelector('#rating');
const breakdown = document.querySelector('#breakdown');
const answerKey = document.querySelector('#answer-key');
const referenceAnswers = document.querySelector('#reference-answers');
const progress = document.querySelector('#progress');
const progressLabel = document.querySelector('#progress-label');
const submitButton = document.querySelector('#submit');
const resetButton = document.querySelector('#reset');
const confirmSubmit = document.querySelector('#confirm-submit');
const bottomActions = document.querySelector('#bottom-actions');
const { storageKey } = examData.dataset;
const examRevision = Number(examData.dataset.revision);
const answerGroups = [];
let submitted = false;

function element(tag, content = '', className = '') {
  const node = document.createElement(tag);
  node.textContent = content;
  node.className = className;
  return node;
}

for (const section of sections) {
  const sectionNode = element('section', '', 'section');
  sectionNode.id = section.id;
  const maxPoints = section.questions.reduce((sum, question) => {
    return sum + (question.blanks?.length ?? 1) * section.points;
  }, 0);
  const heading = element('div', '', 'section-heading');
  heading.append(element('h2', section.title), element('p', `${section.unit} ${section.points} 分 · 共 ${maxPoints} 分`));
  sectionNode.append(heading);
  const link = element('a', section.title);
  link.href = '#' + section.id;
  link.append(element('small', `${maxPoints} 分`));
  sectionLinks.append(link);
  questionList.append(sectionNode);
  section.maxPoints = maxPoints;

  section.questions.forEach((question, index) => {
    const number = index + 1;
    const id = question.answerId ?? `${section.id}-${number}${question.revision ? `-v${question.revision}` : ''}`;
    const card = element('div', '', 'question');
    const group = { section, question, units: [], card };
    answerGroups.push(group);
    sectionNode.append(card);

    if (question.blanks) {
      const prompt = element('p', section.id === 'final' ? question.parts[0] : `${number}. ${question.parts[0]}`, 'prompt');
      question.blanks.forEach((accepted, blankIndex) => {
        const input = document.createElement('input');
        input.type = 'text';
        input.name = `${id}-${blankIndex + 1}`;
        const inputLabel = section.id === 'final' ? '材料分析题作答' : `${section.title}第 ${number} 题第 ${blankIndex + 1} 空`;
        input.setAttribute('aria-label', inputLabel);
        input.spellcheck = false;
        input.maxLength = 120;
        prompt.append(input, question.parts[blankIndex + 1]);
        group.units.push({ name: input.name, controls: [input], accepted, reference: accepted[0], points: section.points });
      });
      card.append(prompt);
    } else {
      const fieldset = document.createElement('fieldset');
      fieldset.append(element('legend', `${number}. ${question.prompt}`));
      const options = element('div', '', 'options');
      const labels = Object.fromEntries(question.options.map((option, i) => ['ABCD'[i], `${'ABCD'[i]}. ${option}`]));
      const controls = [];
      for (const [value, label] of Object.entries(labels)) {
        const input = document.createElement('input');
        input.type = 'radio';
        input.name = id;
        input.value = value;
        const option = element('label', '', 'option');
        option.append(input, element('span', label));
        options.append(option);
        controls.push(input);
      }
      group.units.push({ name: id, controls, accepted: [question.answer], reference: labels[question.answer], points: section.points });
      fieldset.append(options);
      card.append(fieldset);
    }
  });
}

const units = answerGroups.flatMap(group => group.units);
progress.max = units.length;

function normalize(value) {
  return value.normalize('NFKC').toLowerCase().replace(/[\p{White_Space}\p{Punctuation}]/gu, '');
}

function updateProgress() {
  const answers = new FormData(exam);
  const count = units.filter(unit => String(answers.get(unit.name) ?? '').trim()).length;
  progress.value = count;
  progressLabel.textContent = `已作答 ${count} / ${units.length}`;
  return count;
}

function saveAttempt() {
  try {
    localStorage.setItem(storageKey, JSON.stringify({ revision: examRevision, answers: Object.fromEntries(new FormData(exam)), submitted }));
  } catch {
    // The exam works even if the browser blocks local storage.
  }
}

function renderReferenceAnswers() {
  referenceAnswers.replaceChildren(...sections.map(section => {
    const panel = element('section', '', 'answer-section');
    const list = document.createElement('ol');
    for (const group of answerGroups.filter(group => group.section === section)) {
      const answer = element('li', group.units.map(unit => unit.reference).join(' · '));
      if (group.question.note) answer.append(element('p', group.question.note, 'answer-note'));
      list.append(answer);
    }
    panel.append(element('h3', section.title), list);
    return panel;
  }));
}

function finishAttempt(focusResult = true) {
  const answers = new FormData(exam);
  const totals = new Map(sections.map(section => [section.id, 0]));
  let score = 0;

  for (const { section, question, units, card } of answerGroups) {
    units.forEach((unit, index) => {
      const response = String(answers.get(unit.name) ?? '').trim();
      const correct = question.exact
        ? unit.accepted.includes(response)
        : unit.accepted.some(value => normalize(value) === normalize(response));
      const points = correct ? unit.points : 0;
      const label = units.length > 1 ? `第 ${index + 1} 问 · ` : '';
      const status = correct ? '正确' : response ? '答错' : '未作答';
      const reference = correct ? '' : ` · 参考答案 ${unit.reference}`;
      card.append(element('p', `${label}${status} · ${points} / ${unit.points} 分${reference}`, correct ? 'feedback' : 'feedback incorrect'));
      unit.controls.forEach(control => { control.disabled = true; });
      totals.set(section.id, totals.get(section.id) + points);
      score += points;
    });
    if (question.note) card.append(element('p', question.note, 'feedback'));
  }

  document.querySelector('#score').textContent = score;
  if (rating) {
    const ratingBands = [[95, 'SSS'], [90, 'SS+'], [85, 'SS'], [80, 'S+'], [75, 'S'],
      [70, 'A+'], [60, 'A'], [50, 'B+']];
    rating.textContent = ratingBands.find(([minimum]) => score >= minimum)?.[1] ?? 'B';
  }
  breakdown.replaceChildren(...sections.map(section =>
    element('li', `${section.title.split('、')[1]} ${totals.get(section.id)} / ${section.maxPoints} 分`)
  ));
  renderReferenceAnswers();
  result.hidden = false;
  submitButton.hidden = true;
  bottomActions.hidden = true;
  resetButton.hidden = false;
  if (focusResult) {
    result.focus({ preventScroll: true });
    result.scrollIntoView({ block: 'start' });
  }
}

function playGoldRain() {
  const rain = element('div', '', 'gold-rain');
  rain.setAttribute('aria-hidden', 'true');
  document.body.append(rain);

  const colors = ['#b87911', '#da9d22', '#efbc47', '#ffe197'];
  for (let index = 0; index < 52; index++) {
    const piece = element('span');
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.backgroundColor = colors[index % colors.length];
    const drift = (Math.random() - 0.5) * 140;
    const rotation = 250 + Math.random() * 500;
    rain.append(piece);

    piece.animate([
      { transform: 'translateY(0) rotate(0)', opacity: 0 },
      { opacity: 1, offset: 0.12 },
      { opacity: 1, offset: 0.72 },
      { transform: `translate(${drift}px, 105vh) rotate(${rotation}deg)`, opacity: 0 },
    ], {
      duration: 2700 + Math.random() * 850,
      delay: Math.random() * 400,
      fill: 'backwards',
    });
  }

  window.setTimeout(() => rain.remove(), 4000);
}

function submitAttempt() {
  submitted = true;
  saveAttempt();
  finishAttempt();
  playGoldRain();
}

exam.addEventListener('input', () => {
  updateProgress();
  saveAttempt();
});

exam.addEventListener('keydown', event => {
  if (event.key === 'Enter' && !event.isComposing && event.target.matches('input[type="text"]')) {
    event.preventDefault();
  }
});

exam.addEventListener('submit', event => {
  event.preventDefault();
  if (submitted) return;
  const remaining = units.length - updateProgress();
  if (remaining === 0) {
    submitAttempt();
  } else {
    document.querySelector('#unanswered').textContent = `还有 ${remaining} 项未作答，空着的题目或填空计 0 分。`;
    confirmSubmit.returnValue = '';
    confirmSubmit.showModal();
  }
});

confirmSubmit.addEventListener('close', () => {
  if (confirmSubmit.returnValue === 'submit') submitAttempt();
});

resetButton.addEventListener('click', () => {
  if (!window.confirm('清除本次答题和得分，重新开始？')) return;
  exam.reset();
  units.forEach(unit => unit.controls.forEach(control => { control.disabled = false; }));
  questionList.querySelectorAll('.feedback').forEach(node => node.remove());
  submitted = false;
  updateProgress();
  saveAttempt();
  result.hidden = true;
  answerKey.open = false;
  submitButton.hidden = false;
  bottomActions.hidden = false;
  resetButton.hidden = true;
  submitButton.focus({ preventScroll: true });
  window.scrollTo(0, 0);
});

try {
  const attempt = JSON.parse(localStorage.getItem(storageKey));
  if (attempt?.answers) {
    for (const unit of units) {
      const answer = attempt.answers[unit.name];
      if (typeof answer !== 'string') continue;
      for (const control of unit.controls) {
        if (control.type === 'radio') control.checked = control.value === answer;
        else control.value = answer;
      }
    }
    submitted = attempt.revision === examRevision && attempt.submitted === true;
  }
} catch {
  // An unavailable or invalid draft can be ignored.
}
updateProgress();
if (submitted) finishAttempt(false);
