import { addDays, keyOf, namesOn, search } from "./calendar.js";

const $ = (id) => document.getElementById(id);
const text = (key, value) => messenger.i18n.getMessage(key, value);
const language = messenger.i18n.getUILanguage().startsWith("lt") ? "lt" : "en-GB";
const long = new Intl.DateTimeFormat(language, { weekday: "long", month: "long", day: "numeric" });
const short = new Intl.DateTimeFormat(language, { weekday: "short", month: "2-digit", day: "2-digit" });

const today = addDays(new Date(), 0);
let shown = today;
let marked = [];

function nameButton(name) {
  const button = document.createElement("button");
  const on = marked.includes(name);
  button.type = "button";
  button.className = "name";
  button.textContent = name;
  button.title = text(on ? "unmark" : "mark", name);
  button.setAttribute("aria-pressed", String(on));
  button.addEventListener("click", async () => {
    marked = on ? marked.filter((other) => other !== name) : [...marked, name];
    await messenger.storage.local.set({ marked });
    render();
    [...document.querySelectorAll(".name")]
      .find((other) => other.textContent === name && other.offsetParent)?.focus();
  });
  return button;
}

function paragraph(message, className = "quiet") {
  const p = document.createElement("p");
  p.className = className;
  p.textContent = message;
  return p;
}

function dayLabel(date) {
  if (keyOf(date) === keyOf(today)) return text("today");
  if (keyOf(date) === keyOf(addDays(today, 1))) return text("tomorrow");
  return "";
}

function renderDay() {
  const names = namesOn(shown);
  $("label").textContent = dayLabel(shown);
  $("full").textContent = long.format(shown);
  $("names").replaceChildren(
    ...(names.length ? names.map(nameButton) : [paragraph(text("none"))])
  );
  $("upcoming").replaceChildren(
    ...[1, 2, 3, 4].map((offset) => {
      const date = addDays(shown, offset);
      const item = document.createElement("li");
      const time = document.createElement("time");
      const list = document.createElement("span");
      time.dateTime = keyOf(date);
      time.textContent = short.format(date);
      namesOn(date).forEach((name, index) => {
        const span = document.createElement("span");
        span.textContent = name;
        span.classList.toggle("marked", marked.includes(name));
        list.append(index ? ", " : "", span);
      });
      item.append(time, list);
      return item;
    })
  );
}

function renderSearch() {
  const { results, more } = search($("search").value, today);
  $("found").replaceChildren(
    ...results.map(({ name, dates }) => {
      const row = document.createElement("div");
      row.className = "result";
      row.append(nameButton(name), paragraph(dates.map((date) => long.format(date)).join("; "), "dates"));
      return row;
    }),
    ...(results.length ? [] : [paragraph(text("notFound"))]),
    ...(more ? [paragraph(text("moreResults"))] : [])
  );
}

function render() {
  const searching = $("search").value.trim() !== "";
  $("day").hidden = searching;
  $("found").hidden = !searching;
  searching ? renderSearch() : renderDay();
}

function move(date) {
  shown = date;
  render();
}

document.documentElement.lang = language;
$("search").placeholder = text("search");
$("search").setAttribute("aria-label", text("search"));
for (const [id, key] of [["previous", "previousDay"], ["next", "nextDay"], ["date", "backToToday"]]) {
  $(id).title = text(key);
}
$("previous").setAttribute("aria-label", text("previousDay"));
$("next").setAttribute("aria-label", text("nextDay"));
$("hint").textContent = text("hint");
$("upcoming-title").textContent = text("upcoming");
$("write").textContent = text("write");

$("search").addEventListener("input", render);
$("previous").addEventListener("click", () => move(addDays(shown, -1)));
$("next").addEventListener("click", () => move(addDays(shown, 1)));
$("date").addEventListener("click", () => move(today));
$("write").addEventListener("click", async () => {
  await messenger.compose.beginNew({
    subject: text("writeSubject"),
    plainTextBody: text("writeBody"),
    isPlainText: true,
  });
  window.close();
});

({ marked = [] } = await messenger.storage.local.get("marked"));
render();
$("search").focus();
