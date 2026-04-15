let timerInterval;
let pausedTime = null;

const keypadPanel = document.getElementById("keypadPanel");
const keypadInput = document.getElementById("keypadInput");
const keypadHint = document.getElementById("keypadHint");
const keypadSubmit = document.getElementById("keypadSubmit");
const keypadCancel = document.getElementById("keypadCancel");

const rooms = {
  init: {
    title: "Initialization Chamber",
    text: "A mannequin is bolted into a stained frame. A rusted blade hums below it.",
    companion: "This unit measures hesitation.",
    timer: 30,
    choices: [
      { text: "Examine keypad", action: "open_keypad" },
      { text: "Wait", next: "death_camera" },
      { text: "Touch mannequin", next: "init_touch", pauseTimer: true }
    ]
  },

  init_touch: {
    title: "Initialization Chamber",
    text: "The surface is freezing. It feels damp, like skin left in cold water.",
    companion: "Please don't.",
    choices: [
      { text: "Step back", next: "init", resumeTimer: true }
    ]
  },

  hallway: {
    title: "Compliance Corridor",
    text: "EXIT signs buzz overhead while tape hiss leaks from unseen speakers.",
    companion: "The signs are decorative.",
    choices: [
      { text: "Follow the EXIT signs", next: "death_camera" },
      { text: "Walk toward the figure", next: "theater" },
      { text: "Stop and observe", next: "hallway_observe" }
    ]
  },

  hallway_observe: {
    title: "Compliance Corridor",
    text: "A body on the floor twitches every time the lights flicker.",
    companion: "I failed this one.",
    choices: [
      { text: "Continue forward", next: "theater" }
    ]
  },

  death_camera: {
    title: "Observation Terminated",
    text: "",
    companion: "",
    choices: []
  },

  theater: {
    title: "Observation Theater",
    text: "Rows of empty seats face a black mirror. Something moves behind your reflection.",
    companion: "This was my station.",
    choices: [
      { text: "Continue", next: "end_placeholder" }
    ]
  },

  end_placeholder: {
    title: "END OF TEST BUILD",
    text: "More rooms pending.",
    companion: "Outcome logged.",
    choices: []
  }
};

function pauseTimer() {
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
}

function resumeTimer() {
  if (pausedTime !== null && pausedTime > 0) {
    startTimer(pausedTime);
  }
}

function openKeypad() {
  pauseTimer();
  keypadInput.value = "";
  keypadHint.textContent = "A smear of dried blood marks four keys.";
  keypadPanel.classList.add("visible");
  keypadPanel.setAttribute("aria-hidden", "false");
  setTimeout(() => keypadInput.focus(), 100);
}

function closeKeypad(resume = true) {
  keypadPanel.classList.remove("visible");
  keypadPanel.setAttribute("aria-hidden", "true");
  if (resume) resumeTimer();
}

function createBloodDrips() {
  document.querySelectorAll(".blood-drip").forEach(node => node.remove());

  for (let i = 0; i < 10; i++) {
    const drip = document.createElement("div");
    drip.className = "blood-drip";
    drip.style.left = `${Math.random() * 100}vw`;
    drip.style.animationDelay = `${Math.random() * 0.8}s`;
    drip.style.height = `${80 + Math.random() * 120}px`;
    document.body.appendChild(drip);
    setTimeout(() => drip.remove(), 5000);
  }
}

function runDeathSequence() {
  const title = document.getElementById("roomTitle");
  const text = document.getElementById("roomText");
  const companion = document.getElementById("companionText");

  document.body.classList.add("death-flash");
  title.classList.add("glitch");
  createBloodDrips();

  title.textContent = "OBSERVATION TERMINATED";
  text.textContent = "";
  companion.textContent = "";

  const message = "Thank you for your participation.";
  let index = 0;

  setTimeout(() => {
    const typer = setInterval(() => {
      text.textContent += message[index] || "";
      index++;
      if (index > message.length) {
        clearInterval(typer);
        companion.textContent = "the camera continues recording.";
        companion.classList.add("flicker");
      }
    }, 70);
  }, 450);
}

function loadRoom(key, choice) {
  const room = rooms[key];

  if (choice && choice.action === "open_keypad") {
    openKeypad();
    return;
  }

  if (choice && choice.pauseTimer) {
    pauseTimer();
  } else if (choice && choice.resumeTimer) {
    resumeTimer();
    document.getElementById("roomTitle").textContent = room.title;
    document.getElementById("roomText").textContent = room.text;
    document.getElementById("companionText").textContent = room.companion;

    const choicesDiv = document.getElementById("choices");
    choicesDiv.innerHTML = "";

    room.choices.forEach(c => {
      const btn = document.createElement("button");
      btn.textContent = c.text;
      btn.onclick = () => loadRoom(c.next, c);
      choicesDiv.appendChild(btn);
    });
    return;
  } else {
    clearInterval(timerInterval);
    pausedTime = null;
    document.getElementById("timer").textContent = "";
  }

  document.getElementById("roomTitle").classList.remove("glitch");
  document.getElementById("companionText").classList.remove("flicker");
  document.body.classList.remove("death-flash");

  document.getElementById("roomTitle").textContent = room.title;
  document.getElementById("roomText").textContent = room.text;
  document.getElementById("companionText").textContent = room.companion;

  const choicesDiv = document.getElementById("choices");
  choicesDiv.innerHTML = "";

  room.choices.forEach(c => {
    const btn = document.createElement("button");
    btn.textContent = c.text;
    btn.onclick = () => loadRoom(c.next, c);
    choicesDiv.appendChild(btn);
  });

  if (room.timer) startTimer(room.timer);
  if (key === "death_camera") runDeathSequence();
}

function startTimer(seconds) {
  let time = seconds;
  pausedTime = null;
  document.getElementById("timer").textContent = "TIME: " + time;

  timerInterval = setInterval(() => {
    time--;
    pausedTime = time;
    document.getElementById("timer").textContent = "TIME: " + time;
    if (time <= 0) {
      clearInterval(timerInterval);
      loadRoom("death_camera");
    }
  }, 1000);
}

keypadSubmit.addEventListener("click", () => {
  const code = keypadInput.value.trim();
  if (code === "1946") {
    keypadHint.textContent = "UNLOCK ACCEPTED.";
    closeKeypad(false);
    loadRoom("hallway");
  } else {
    keypadHint.textContent = "INVALID CODE. SOMETHING MOVED BEHIND YOU.";
    keypadInput.value = "";
    keypadInput.focus();
  }
});

keypadCancel.addEventListener("click", () => closeKeypad(true));

keypadInput.addEventListener("keydown", event => {
  if (event.key === "Enter") keypadSubmit.click();
  if (event.key === "Escape") closeKeypad(true);
});

loadRoom("init");
