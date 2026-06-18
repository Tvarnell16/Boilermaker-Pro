const statusOptions = {
  Hire: 'status-hire',
  Layoff: 'status-layoff',
  Fired: 'status-fired',
};

const emptyDay = {
  hours: '',
  company: '',
  workStatus: 'Hire',
  expenses: '',
};

let activeMonth = new Date();
let selectedDate = new Date();
let workLog = JSON.parse(localStorage.getItem('boilermakerWorkLog') || '{}');

const calendarGrid = document.querySelector('#calendarGrid');
const monthTitle = document.querySelector('#monthTitle');
const selectedDateTitle = document.querySelector('#selectedDateTitle');
const statusBanner = document.querySelector('#statusBanner');
const hoursInput = document.querySelector('#hoursInput');
const companyInput = document.querySelector('#companyInput');
const workStatusInput = document.querySelector('#workStatusInput');
const expensesInput = document.querySelector('#expensesInput');

function toDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatMonth(date) {
  return new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(date);
}

function formatFullDate(date) {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

function getMonthDays(date) {
  const year = date.getFullYear();
  const month = date.getMonth();
  const firstDay = new Date(year, month, 1);
  const calendarStart = new Date(firstDay);
  calendarStart.setDate(firstDay.getDate() - firstDay.getDay());

  return Array.from({ length: 42 }, (_, index) => {
    const day = new Date(calendarStart);
    day.setDate(calendarStart.getDate() + index);
    return day;
  });
}

function getSelectedEntry() {
  return workLog[toDateKey(selectedDate)] || { ...emptyDay };
}

function saveWorkLog() {
  localStorage.setItem('boilermakerWorkLog', JSON.stringify(workLog));
}

function updateEntry(field, value) {
  const key = toDateKey(selectedDate);
  workLog[key] = {
    ...emptyDay,
    ...workLog[key],
    [field]: value,
  };
  saveWorkLog();
  render();
}

function renderEditor() {
  const entry = getSelectedEntry();
  selectedDateTitle.textContent = formatFullDate(selectedDate);
  hoursInput.value = entry.hours;
  companyInput.value = entry.company;
  workStatusInput.value = entry.workStatus;
  expensesInput.value = entry.expenses;

  statusBanner.className = `status-banner ${statusOptions[entry.workStatus]}`;
  statusBanner.textContent = entry.workStatus;
}

function renderCalendar() {
  monthTitle.textContent = formatMonth(activeMonth);
  calendarGrid.innerHTML = '';

  getMonthDays(activeMonth).forEach((date) => {
    const key = toDateKey(date);
    const entry = workLog[key];
    const dayCell = document.createElement('button');
    dayCell.type = 'button';
    dayCell.className = 'day-cell';
    if (date.getMonth() !== activeMonth.getMonth()) dayCell.classList.add('muted');
    if (key === toDateKey(new Date())) dayCell.classList.add('today');
    if (key === toDateKey(selectedDate)) dayCell.classList.add('selected');
    dayCell.setAttribute('aria-label', `Edit ${formatFullDate(date)}`);

    dayCell.innerHTML = `
      <span class="day-number">${date.getDate()}</span>
      ${entry ? `<span class="status-dot ${statusOptions[entry.workStatus]}" aria-label="${entry.workStatus} status"></span>` : ''}
      ${entry?.hours ? `<span class="day-detail">${entry.hours} hrs</span>` : ''}
      ${entry?.company ? `<span class="day-company"></span>` : ''}
    `;

    const company = dayCell.querySelector('.day-company');
    if (company) company.textContent = entry.company;

    dayCell.addEventListener('click', () => {
      selectedDate = date;
      if (date.getMonth() !== activeMonth.getMonth()) {
        activeMonth = new Date(date.getFullYear(), date.getMonth(), 1);
      }
      render();
    });

    calendarGrid.appendChild(dayCell);
  });
}

function render() {
  renderCalendar();
  renderEditor();
}

document.querySelector('#previousMonth').addEventListener('click', () => {
  activeMonth = new Date(activeMonth.getFullYear(), activeMonth.getMonth() - 1, 1);
  render();
});

document.querySelector('#nextMonth').addEventListener('click', () => {
  activeMonth = new Date(activeMonth.getFullYear(), activeMonth.getMonth() + 1, 1);
  render();
});

hoursInput.addEventListener('input', (event) => updateEntry('hours', event.target.value));
companyInput.addEventListener('input', (event) => updateEntry('company', event.target.value));
workStatusInput.addEventListener('change', (event) => updateEntry('workStatus', event.target.value));
expensesInput.addEventListener('input', (event) => updateEntry('expenses', event.target.value));

render();
