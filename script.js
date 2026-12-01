const form = document.getElementById("quest-form");
const nameInput = document.getElementById("quest-name");
const dateInput = document.getElementById("quest-date");
const list = document.getElementById("quest-list");
const counter = document.getElementById("counter");
const emptyMessage = document.getElementById("empty");
const sortButton = document.getElementById("sort-btn");
const sayingBox = document.getElementById("frieren-says");

// ---------- 2. Data ----------
// Write your own lines here!
const icons = ["fern", "stark", "aura", "green", "frieren"];
const sayings = [
  "Only a few days? That's hardly any time at all.",
  "I'll start tomorrow. Or maybe next year.",
  "Magic takes patience. Deadlines take a calendar.",
  "A quest cleared is a quest cleared. Rest a little.",
  "Time moves strangely, but this deadline is real."
];

// Load saved quests from the browser, or start with an empty list
let quests = [];
try {
  quests = JSON.parse(localStorage.getItem("quests")) || [];
} catch (error) {
  quests = [];
}

// ---------- 3. Helper functions ----------
function saveQuests() {
  localStorage.setItem("quests", JSON.stringify(quests));
}

// How many days from today until the deadline? (negative = overdue)
function daysUntil(dateString) {
  const parts = dateString.split("-"); // "2026-12-25" -> ["2026","12","25"]
  const deadline = new Date(parts[0], parts[1] - 1, parts[2]);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((deadline - today) / 86400000);
}

function describeDeadline(quest) {
  const days = daysUntil(quest.date);
  if (quest.done) return "Cleared. Due " + quest.date;
  if (days < 0) {
    const late = Math.abs(days);
    return "Overdue by " + late + (late === 1 ? " day" : " days") +
      ". Frieren would say it's only been a short while...";
  }
  if (days === 0) return "Due today";
  if (days === 1) return "Due tomorrow";
  return days + " days left (" + quest.date + ")";
}

function randomSaying() {
  const index = Math.floor(Math.random() * sayings.length);
  sayingBox.textContent = sayings[index];
}

// ---------- 4. Draw the list on the page ----------
function render() {
  list.innerHTML = ""; // clear the old list

  quests.forEach(function (quest) {
    const li = document.createElement("li");
    if (quest.done) li.classList.add("done");
    else if (daysUntil(quest.date) < 0) li.classList.add("overdue");

    // Checkbox
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = quest.done;
    checkbox.setAttribute("aria-label", "Mark " + quest.name + " as cleared");
    checkbox.addEventListener("change", function () {
      quest.done = checkbox.checked;
      saveQuests();
      render();
    });
	const icon = document.createElement("img");
  icon.className = "quest-icon";
  icon.src = "images/icon-" + (quest.icon || "frieren") + ".png";
  icon.alt = "";

    // Name + deadline text
    const text = document.createElement("div");
    text.className = "quest-text";
    const nameEl = document.createElement("div");
    nameEl.className = "quest-name";
    nameEl.textContent = quest.name; // textContent is safe for user input
    const infoEl = document.createElement("div");
    infoEl.className = "quest-info";
    infoEl.textContent = describeDeadline(quest);
    text.appendChild(nameEl);
    text.appendChild(infoEl);

    // Delete button
    const deleteBtn = document.createElement("button");
    deleteBtn.className = "delete-btn";
    deleteBtn.textContent = "Delete";
    deleteBtn.addEventListener("click", function () {
      quests = quests.filter(function (q) { return q.id !== quest.id; });
      saveQuests();
      render();
    });

    li.appendChild(checkbox);
	li.appendChild(icon);
    li.appendChild(text);
    li.appendChild(deleteBtn);
    list.appendChild(li);
  });

  // Counter and empty message
  const remaining = quests.filter(function (q) { return !q.done; }).length;
  counter.textContent = remaining + (remaining === 1 ? " quest left" : " quests left");
  emptyMessage.style.display = quests.length === 0 ? "block" : "none";
}

// ---------- 5. React to the user ----------
form.addEventListener("submit", function (event) {
  event.preventDefault(); // stop the page from reloading

  quests.push({
    id: Date.now(),            // a simple unique number
    name: nameInput.value.trim(),
    date: dateInput.value,
    done: false,
	icon: icons[Math.floor(Math.random() * icons.length)]
  });

  saveQuests();
  render();
  form.reset();
  nameInput.focus();
});

sortButton.addEventListener("click", function () {
  quests.sort(function (a, b) { return a.date.localeCompare(b.date); });
  saveQuests();
  render();
});

// ---------- 6. Start ----------
randomSaying();
render();
