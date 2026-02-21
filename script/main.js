// Данные из твоего текущего изображения (Aşgabat, 2026).
// Формат: ISO date -> { imsak, iftar }
const schedule = new Map(
  Object.entries({
    "2026-02-18": { imsak: "06:04", iftar: "19:00" },
    "2026-02-19": { imsak: "06:03", iftar: "19:01" },
    "2026-02-20": { imsak: "06:02", iftar: "19:02" },
    "2026-02-21": { imsak: "06:00", iftar: "19:03" },
    "2026-02-22": { imsak: "05:59", iftar: "19:04" },
    "2026-02-23": { imsak: "05:57", iftar: "19:05" },
    "2026-02-24": { imsak: "05:56", iftar: "19:06" },
    "2026-02-25": { imsak: "05:54", iftar: "19:07" },
    "2026-02-26": { imsak: "05:53", iftar: "19:08" },
    "2026-02-27": { imsak: "05:52", iftar: "19:09" },
    "2026-02-28": { imsak: "05:50", iftar: "19:11" },

    "2026-03-01": { imsak: "05:48", iftar: "19:13" },
    "2026-03-02": { imsak: "05:46", iftar: "19:14" },
    "2026-03-03": { imsak: "05:45", iftar: "19:15" },
    "2026-03-04": { imsak: "05:43", iftar: "19:16" },
    "2026-03-05": { imsak: "05:42", iftar: "19:17" },
    "2026-03-06": { imsak: "05:40", iftar: "19:18" },
    "2026-03-07": { imsak: "05:39", iftar: "19:18" },
    "2026-03-08": { imsak: "05:38", iftar: "19:19" },
    "2026-03-09": { imsak: "05:36", iftar: "19:21" },
    "2026-03-10": { imsak: "05:34", iftar: "19:22" },
    "2026-03-11": { imsak: "05:33", iftar: "19:22" },
    "2026-03-12": { imsak: "05:32", iftar: "19:23" },
    "2026-03-13": { imsak: "05:30", iftar: "19:24" },
    "2026-03-14": { imsak: "05:28", iftar: "19:25" },
    "2026-03-15": { imsak: "05:26", iftar: "19:26" },
    "2026-03-16": { imsak: "05:25", iftar: "19:27" },
    "2026-03-17": { imsak: "05:24", iftar: "19:28" },
    "2026-03-18": { imsak: "05:22", iftar: "19:29" },
    "2026-03-19": { imsak: "05:20", iftar: "19:30" },
    "2026-03-20": { imsak: "05:20", iftar: "19:30" },
  }),
);

const $ = (id) => document.getElementById(id);

const datePicker = $("datePicker");
const todayText = $("todayText");
const clockEl = $("clock");
const statusText = $("statusText");
const imsakValue = $("imsakValue");
const iftarValue = $("iftarValue");
const tbody = $("tbody");
const pickedLabel = $("pickedLabel");
const fastStatus = $("fastStatus");
const countdown = $("countdown");

function pad(n) {
  return String(n).padStart(2, "0");
}

function toISODate(d) {
  const y = d.getFullYear();
  const m = pad(d.getMonth() + 1);
  const day = pad(d.getDate());
  return `${y}-${m}-${day}`;
}

function parseTimeToDate(baseDate, hhmm) {
  const [hh, mm] = hhmm.split(":").map(Number);
  const d = new Date(baseDate);
  d.setHours(hh, mm, 0, 0);
  return d;
}

function formatRuDate(d) {
  // "19 февраля 2026"
  return new Intl.DateTimeFormat("ru-RU", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(d);
}

function tickClock() {
  const now = new Date();
  clockEl.textContent = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
}

function setPickedDate(iso) {
  datePicker.value = iso;
  const d = new Date(iso + "T00:00:00");
  pickedLabel.textContent = formatRuDate(d);
  renderForDate(iso);
}

function renderForDate(iso) {
  const d = new Date(iso + "T00:00:00");
  const pretty = formatRuDate(d);

  todayText.textContent = `Сегодня: ${pretty}`;
  const row = schedule.get(iso);

  if (!row) {
    statusText.textContent =
      "Для этой даты нет расписания в базе (возможно, ты выбрал дату вне диапазона).";
    imsakValue.textContent = "--:--";
    iftarValue.textContent = "--:--";
    fastStatus.textContent = "нет данных";
    countdown.textContent = "—";
    return;
  }

  statusText.textContent = `Agyz beklenýan wagty: ${row.imsak} / Agyz açar wagty: ${row.iftar}`;
  imsakValue.textContent = row.imsak;
  iftarValue.textContent = row.iftar;

  // Статус поста и таймер до ближайшего события
  const now = new Date();
  const imsakDT = parseTimeToDate(d, row.imsak);
  const iftarDT = parseTimeToDate(d, row.iftar);

  let nextLabel = "";
  let diffMs = 0;

  if (now < imsakDT) {
    fastStatus.textContent = "ещё не начался";
    nextLabel = "до начала";
    diffMs = imsakDT - now;
  } else if (now >= imsakDT && now < iftarDT) {
    fastStatus.textContent = "идёт пост";
    nextLabel = "до ифтара";
    diffMs = iftarDT - now;
  } else {
    fastStatus.textContent = "пост завершён";
    nextLabel = "до завтра (если есть)";
    // до завтрашнего имсака, если он есть
    const tomorrow = new Date(d);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const iso2 = toISODate(tomorrow);
    const row2 = schedule.get(iso2);
    if (row2) {
      const imsak2 = parseTimeToDate(tomorrow, row2.imsak);
      diffMs = imsak2 - now;
    } else {
      diffMs = 0;
    }
  }

  if (diffMs <= 0) {
    countdown.textContent = "—";
    return;
  }

  const totalSec = Math.floor(diffMs / 1000);
  const hh = Math.floor(totalSec / 3600);
  const mm = Math.floor((totalSec % 3600) / 60);
  const ss = totalSec % 60;
  countdown.textContent = `${nextLabel}: ${pad(hh)}:${pad(mm)}:${pad(ss)}`;
}

function renderTable() {
  tbody.innerHTML = "";
  // сортировка по ключу ISO
  const entries = [...schedule.entries()].sort((a, b) =>
    a[0].localeCompare(b[0]),
  );
  for (const [iso, row] of entries) {
    const d = new Date(iso + "T00:00:00");
    const tr = document.createElement("tr");
    tr.innerHTML = `
          <td class="td-date">${formatRuDate(d)}</td>
          <td class="td-imsak">${row.imsak}</td>
          <td class="td-iftar">${row.iftar}</td>
        `;
    tbody.appendChild(tr);
  }
}

// init
renderTable();
tickClock();
setInterval(tickClock, 1000);

const today = new Date();
const todayIso = toISODate(today);

// Если сегодня не в диапазоне — по умолчанию ставим первую дату из расписания
const firstIso = [...schedule.keys()].sort()[0];
const initialIso = schedule.has(todayIso) ? todayIso : firstIso;

datePicker.min = firstIso;
datePicker.max = [...schedule.keys()].sort().at(-1);
setPickedDate(initialIso);

// обновляем данные/таймер каждую секунду (чтобы countdown жил)
setInterval(() => renderForDate(datePicker.value), 1000);

datePicker.addEventListener("change", () => {
  const iso = datePicker.value;
  setPickedDate(iso);
});
