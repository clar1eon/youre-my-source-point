window.addEventListener("error", (e) => alert(e.message || "Couldn't load: " + e.target.src), true);

// Grab an element by its id
const $ = (id) => document.getElementById(id);
const music = $("music");

// Browsers block autoplay, so music starts on the first click
$("openBtn").addEventListener("click", () => {
  $("intro").hidden = true;
  $("site").hidden = false;
  music.play().catch(() => { $("musicBtn").textContent = "play music"; });
});

$("musicBtn").addEventListener("click", () => {
  if (music.paused) {
    music.play().catch(() => {});
  } else {
    music.pause();
  }
});
// Keep the button label matching what the audio is doing
music.addEventListener("play", () => { $("musicBtn").textContent = "pause music"; });
music.addEventListener("pause", () => { $("musicBtn").textContent = "play music"; });

$("letterBtn").addEventListener("click", () => {
  const open = $("letter").classList.toggle("open");
  $("letterBtn").textContent = open ? "fold it back" : "unfold";
  $("letterBtn").setAttribute("aria-expanded", open);
});

// Edit these! "correct" is the position of the right answer, starting at 0
const questions = [
  { img: "assets/q1.jpg", q: "What's my comfort food?", options: ["Ube Matcha", "You", "Pumpkin Soup"], correct: 1 },
  { img: "assets/q2.jpg", q: "In DOS2, who's most likely to kill the entire party?", options: ["Me", "You", "Apeopothoposis"], correct: 2 },
  { img: "assets/q3.jpg", q: "What would I use a teleporter pyramid for?", options: ["Loot", "Escaping fights", "Giving you wheels"], correct: 2 },
];
let current = 0;
let score = 0;

function showQuestion() {
  $("answers").innerHTML = "";
  // only show "go back" when the quiz is finished
  $("backBtn").hidden = current !== questions.length;
  $("qImage").hidden = current === questions.length;

  if (current === questions.length) {
    $("question").textContent = `You got ${score} out of ${questions.length}. That's crazy`;
    return;
  }

  const item = questions[current];
  $("question").textContent = item.q;
  $("qImage").src = item.img;

  item.options.forEach((text, i) => {
    const button = document.createElement("button");
    button.textContent = text;
    button.addEventListener("click", () => {
      const right = i === item.correct;
      if (right) score++;
      $("feedback").textContent = right
        ? "Critical success!"
        : `Critical miss. It was: ${item.options[item.correct]}`;
      current++;
      showQuestion();
    });
    $("answers").appendChild(button);
  });
  
}

showQuestion();

// Turn the music down while the voice note plays (skipped if there isn't one)
if ($("voice")) {
  $("voice").addEventListener("play", () => { music.volume = 0.2; });
  $("voice").addEventListener("pause", () => { music.volume = 1; });
}

// Edit these: one entry per song
const songs = [
  { title: "soft spot - keshi", file: "assets/song1.mp3", cover: "assets/cover1.jpg", desc: "this is a song by keshi about being introverted and having a special weakness for someone but still wanting to do things that you usually don't do just for them. reminded me of you" },
  { title: "blossom - porter robinson", file: "assets/song2.mp3", cover: "assets/cover2.jpg", desc: "my favorite artist (you know this) and a song he wrote for his wife. super cute and pure, one of my favorite lyrics being -it's not alright that one day we're out of time. i'll write you another life, i'm sorry for crying. it's just that i love you-" },
  { title: "i can't let you go in this life - love spells", file: "assets/song3.mp3", cover: "assets/cover3.jpg", desc: "i love love spells, this song is really pretty." },
];
let songIndex = 0;

function showSong() {
  const song = songs[songIndex];
  $("title").textContent = song.title;
  $("desc").textContent = song.desc;
  $("cover").src = song.cover;
  $("cover").alt = "cover for " + song.title;
}

function playSong(index) {
  songIndex = (index + songs.length) % songs.length;
  music.src = songs[songIndex].file;
  showSong();
  music.play().catch(() => {});
}

$("nextBtn").addEventListener("click", () => playSong(songIndex + 1));
$("prevBtn").addEventListener("click", () => playSong(songIndex - 1));
music.addEventListener("ended", () => playSong(songIndex + 1));
music.src = songs[0].file;
showSong();

// Months start at 0, so 7 is August
const met = new Date(2026, 7, 29);

function tick() {
  const seconds = Math.floor((Date.now() - met) / 1000);
  const hours = Math.floor(seconds / 3600) % 24;
  const minutes = Math.floor(seconds / 60) % 60;

  $("days").textContent = Math.floor(seconds / 86400);
  $("clock").textContent = `${hours}h ${minutes}m ${seconds % 60}s`;

  // a small bounce, unless the viewer has turned motion off
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    $("clock").animate(
      [{ transform: "scale(1.04)" }, { transform: "scale(1)" }],
      300
    );
  }
}

tick();
setInterval(tick, 1000); // run again every second

// Build the map after the note is opened, so it has a size on screen
$("openBtn").addEventListener("click", () => {
  const jakarta = [-6.2088, 106.8456];
  const hanoi = [21.0285, 105.8542];

  const map = L.map("map", { scrollWheelZoom: false });
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "&copy; OpenStreetMap contributors",
  }).addTo(map);

  L.marker(jakarta).addTo(map).bindPopup("me");
  L.marker(hanoi).addTo(map).bindPopup("you");
  L.polyline([jakarta, hanoi], { color: "#9c3655", dashArray: "8 8" }).addTo(map);

  map.fitBounds([jakarta, hanoi], { padding: [30, 30] });
}, { once: true });

$("backBtn").addEventListener("click", () => {
  current = 0;
  score = 0;
  $("feedback").textContent = "";
  showQuestion();
});

$("voiceBtn").addEventListener("click", () => {
  if ($("voice").paused) $("voice").play();
  else $("voice").pause();
});
$("voice").addEventListener("play", () => {
  $("voiceBtn").textContent = "pause";
  $("voiceBtn").parentElement.classList.add("playing");
});
$("voice").addEventListener("pause", () => {
  $("voiceBtn").textContent = "play";
  $("voiceBtn").parentElement.classList.remove("playing");
});

@media (max-width: 600px) {
  body { padding: 12px; overflow-x: hidden; }
  h1 { font-size: 1.7rem; }
  h2 { font-size: 1.25rem; }

  .paper { margin: 32px auto; padding: 24px 16px; }
  .tilt-left, .tilt-right { transform: none; }

  button { padding: 8px 12px; margin: 4px 0; }
  img { max-width: 100%; }
  #cover { height: auto !important; aspect-ratio: 1; }

  .stationery { padding: 24px 12px 24px 40px; font-size: 1.3rem; }
  .stationery {
    background:
      linear-gradient(90deg, transparent 28px, #e8a0a8 28px 30px, transparent 30px),
      repeating-linear-gradient(#fffdf5 0 31px, #c9d8e6 31px 32px);
  }
  #letter > div { padding: 0 6px; }
}
