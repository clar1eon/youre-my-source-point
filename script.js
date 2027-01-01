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
music.addEventListener("play", () => {
  $("musicBtn").textContent = "pause music";
  $("musicBtn").classList.add("on");
});
music.addEventListener("pause", () => {
  $("musicBtn").textContent = "play music";
  $("musicBtn").classList.remove("on");
});

// Focus mode: dim the page and enlarge the letter while it's open
const letterCard = $("letter").closest("section");
const dim = document.createElement("div");
dim.id = "dim";
document.body.appendChild(dim);

function setLetter(open) {
  $("letter").classList.toggle("open", open);
  letterCard.classList.toggle("focused", open);
  dim.classList.toggle("show", open);
  $("letterBtn").textContent = open ? "fold it back" : "unfold";
  $("letterBtn").setAttribute("aria-expanded", open);

  if (open) {
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    letterCard.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
  }
}

$("letterBtn").addEventListener("click", () => setLetter(!$("letter").classList.contains("open")));
// Tapping the dark area or pressing Escape also folds it back
dim.addEventListener("click", () => setLetter(false));
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && $("letter").classList.contains("open")) setLetter(false);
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
setInterval(tick, 1000); // run again every sec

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

// Edit these: one entry per picture
const photos = [
  { file: "assets/photo1.jpg", caption: "us <3" },
  { file: "assets/photo2.png", caption: "why are you looking down like that" },
  { file: "assets/photo3.png", caption: "shoutout tarquin" },
  { file: "assets/photo4.png", caption: "you're my peak" },
];

photos.forEach((photo) => {
  const figure = document.createElement("figure");
  const img = document.createElement("img");
  img.src = photo.file;
  img.alt = photo.caption;
  const caption = document.createElement("figcaption");
  caption.textContent = photo.caption;
  figure.append(img, caption);
  $("pages").appendChild(figure);
});

const turnPage = (direction) => $("pages").scrollBy({ left: direction * $("pages").clientWidth, behavior: "smooth" });
$("pageBack").addEventListener("click", () => turnPage(-1));
$("pageNext").addEventListener("click", () => turnPage(1));

// Source orb: sends a notification through ntfy
const TOPIC = "player-two-k7q2mx9v4t";

$("missBtn").addEventListener("click", async () => {
  $("missBtn").disabled = true; // stops repeat taps
  $("missStatus").textContent = "sending...";

  try {
    const message = encodeURIComponent("he misses you ♡");
    await fetch(`https://ntfy.sh/${TOPIC}/publish?message=${message}`, {
      mode: "no-cors",
      referrerPolicy: "no-referrer",
      cache: "no-store",
    });
    $("missStatus").textContent = "sent with love ♡";
  } catch (error) {
    $("missStatus").textContent = `it didn't send (${error.message})`;
  }

  setTimeout(() => {
    $("missBtn").disabled = false;
    $("missStatus").textContent = "tap if you miss me";
  }, 10000);
});

// Achievement pop-ups
const banner = document.createElement("div");
banner.id = "achievement";
banner.setAttribute("role", "status");
document.body.appendChild(banner);

const unlocked = new Set();
let bannerTimer;

function unlock(name) {
  if (unlocked.has(name)) return; // each one only shows once per visit
  unlocked.add(name);
  banner.textContent = `🏆 achievement unlocked: ${name}`;
  banner.classList.add("show");
  clearTimeout(bannerTimer);
  bannerTimer = setTimeout(() => banner.classList.remove("show"), 3500);
}

$("letterBtn").addEventListener("click", () => {
  if ($("letter").classList.contains("open")) unlock("love letter found");
});
$("answers").addEventListener("click", (e) => {
  if (e.target.tagName === "BUTTON" && current === questions.length) {
    unlock("persuasion check complete");
  }
});

// Heart burst from the orb
function burstHearts() {
  const box = $("missBtn").getBoundingClientRect();

  for (let i = 0; i < 12; i++) {
    const heart = document.createElement("span");
    heart.className = "heart";
    heart.textContent = "♥";
    heart.style.left = `${box.left + box.width / 2}px`;
    heart.style.top = `${box.top + box.height / 2}px`;
    heart.style.setProperty("--x", `${Math.random() * 160 - 80}px`);
    heart.style.animationDelay = `${Math.random() * 0.3}s`;
    heart.addEventListener("animationend", () => heart.remove());
    document.body.appendChild(heart);
  }
}

$("missBtn").addEventListener("click", () => {
  burstHearts();
  unlock("you miss me");
});

// Chalk drawing on the background
const board = document.createElement("canvas");
board.id = "chalkboard";
board.style.cssText = "position:absolute; top:0; left:0; z-index:-1; pointer-events:none;";
document.body.appendChild(board);
const chalk = board.getContext("2d");

const tools = document.createElement("div");
tools.id = "chalk-tools";
tools.style.cssText = "position:fixed; right:12px; bottom:12px; z-index:20;";
tools.innerHTML = '<button id="chalkBtn" aria-pressed="false">chalk</button> <button id="wipeBtn">wipe</button>';
$("site").appendChild(tools);

// Match the page size, keeping what's already drawn
function sizeBoard() {
  const width = Math.max(board.width, document.documentElement.clientWidth);
  const height = Math.max(board.height, document.body.offsetHeight);
  if (width === board.width && height === board.height) return;

  const copy = document.createElement("canvas");
  copy.width = board.width;
  copy.height = board.height;
  if (board.width && board.height) copy.getContext("2d").drawImage(board, 0, 0);

  board.width = width;
  board.height = height;
  if (copy.width && copy.height) chalk.drawImage(copy, 0, 0);
}
new ResizeObserver(sizeBoard).observe(document.body);

let last = null;

// Lots of tiny random dots give the grainy chalk look
function scribble(from, to) {
  const distance = Math.hypot(to.x - from.x, to.y - from.y);
  chalk.fillStyle = "rgba(255, 255, 255, 0.6)";
  for (let step = 0; step <= distance; step += 2) {
    const t = distance ? step / distance : 0;
    for (let i = 0; i < 6; i++) {
      chalk.fillRect(
        from.x + (to.x - from.x) * t + Math.random() * 6 - 3,
        from.y + (to.y - from.y) * t + Math.random() * 6 - 3,
        1.5, 1.5
      );
    }
  }
}

document.addEventListener("pointerdown", (e) => {
  // don't draw on top of the cards or buttons
  if (e.target.closest(".paper, .scrap, .miss, button, #intro, #dim")) return;
  if (e.pointerType === "touch" && !document.body.classList.contains("chalking")) return;
  e.preventDefault();
  last = { x: e.pageX, y: e.pageY };
  scribble(last, last);
});

document.addEventListener("pointermove", (e) => {
  if (!last) return;
  const next = { x: e.pageX, y: e.pageY };
  scribble(last, next);
  last = next;
});

document.addEventListener("pointerup", () => { last = null; });
document.addEventListener("pointercancel", () => { last = null; });

$("chalkBtn").addEventListener("click", () => {
  const on = document.body.classList.toggle("chalking");
  $("chalkBtn").textContent = on ? "done" : "chalk";
  $("chalkBtn").setAttribute("aria-pressed", on);
});
$("wipeBtn").addEventListener("click", () => chalk.clearRect(0, 0, board.width, board.height));

// Pixel cat that sits on the music card
// Edit these lines so they sound like you
const catLines = [
  "hi darling ♡",
  "go drink some water (i should be telling myself this)",
  "your laugh is sooo cute",
  "my little baby bird",
  "i love you, meow",
];

// X = fur, o = eyes, p = nose, . = empty
const catPixels = [
  ".X......X...",
  ".XX....XX...",
  ".XXXXXXXX...",
  ".XoXXXXoX...",
  ".XXXppXXX...",
  "..XXXXXX...X",
  ".XXXXXXXX..X",
  ".XXXXXXXXXX.",
  ".XX.XX.XX...",
];
const catColors = { X: "#2b2430", o: "#e8cd82", p: "#f4a6d0" };
const squares = catPixels.flatMap((row, y) =>
  [...row].map((c, x) => (catColors[c] ? `<rect x="${x}" y="${y}" width="1" height="1" fill="${catColors[c]}"/>` : ""))
).join("");

const cat = document.createElement("button");
cat.setAttribute("aria-label", "pet the cat");
cat.style.cssText = "position:absolute; right:20px; bottom:100%; margin:0; padding:0; background:none; line-height:0;";
cat.innerHTML = `<svg width="72" height="54" viewBox="0 0 12 9" shape-rendering="crispEdges">${squares}</svg>`;

const bubble = document.createElement("span");
bubble.setAttribute("aria-live", "polite");
bubble.style.cssText = "position:absolute; right:96px; bottom:calc(100% + 16px); max-width:55%; padding:2px 12px; background:white; border:2px solid #2b2430; border-radius:12px; font-size:1.1rem;";
bubble.hidden = true;

$("cover").closest("section").append(cat, bubble);

let catLine = 0;
let bubbleTimer;
cat.addEventListener("click", () => {
  bubble.textContent = catLines[catLine];
  catLine = (catLine + 1) % catLines.length;
  bubble.hidden = false;
  clearTimeout(bubbleTimer);
  bubbleTimer = setTimeout(() => { bubble.hidden = true; }, 3000);

  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    cat.animate(
      [{ transform: "translateY(0)" }, { transform: "translateY(-14px)" }, { transform: "translateY(0)" }],
      300
    );
  }
});

// Weather for both cities (from open-meteo.com)
const places = [
  { name: "me · jakarta", lat: -6.2088, lon: 106.8456 },
  { name: "you · ha noi", lat: 21.0285, lon: 105.8542 },
];

const widget = document.createElement("div");
widget.style.cssText = "display:flex; justify-content:center; gap:16px; flex-wrap:wrap; margin:16px auto 80px;";
document.querySelector("header").after(widget);

// Turn the weather code into an icon and a word
function describe(code, isDay) {
  if (code === 0) return [isDay ? "☀️" : "🌙", "clear"];
  if (code <= 3) return ["☁️", "cloudy"];
  if (code <= 48) return ["🌫️", "foggy"];
  if (code >= 95) return ["⛈️", "stormy"];
  if (code >= 71 && code <= 77) return ["❄️", "snowy"];
  return ["🌧️", "rainy"];
}

places.forEach((place) => {
  const card = document.createElement("div");
  card.style.cssText = "min-width:170px; padding:10px 16px; text-align:center; background:#fbf7ee; border-radius:6px; box-shadow:3px 5px 0 rgba(0,0,0,0.25);";
  const sky = document.createElement("div");
  sky.textContent = "checking the sky...";
  card.append(place.name, sky);
  widget.appendChild(card);

  const showWeather = async () => {
    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${place.lat}&longitude=${place.lon}&current=temperature_2m,weather_code,is_day`;
      const response = await fetch(url);
      if (!response.ok) throw new Error(response.status);
      const { current } = await response.json();
      const [icon, word] = describe(current.weather_code, current.is_day);
      sky.textContent = `${icon} ${Math.round(current.temperature_2m)}°C, ${word}`;
    } catch {
      sky.textContent = "weather unavailable";
    }
  };
  showWeather();
  setInterval(showWeather, 15 * 60 * 1000); // refresh every 15 minutes
});

// Volume slider for the music
const volumeLabel = document.createElement("label");
volumeLabel.style.cssText = "display:block; margin-top:12px;";
volumeLabel.textContent = "volume ";

const volume = document.createElement("input");
volume.type = "range";
volume.min = 0;
volume.max = 1;
volume.step = 0.05;
volume.value = 0.3; // starting volume
volume.style.cssText = "vertical-align:middle; accent-color:#9c3655;";
volumeLabel.appendChild(volume);
$("nextBtn").after(volumeLabel);

music.volume = volume.value;
volume.addEventListener("input", () => { music.volume = volume.value; });

// keep the music quiet during the voice note, then go back to the slider's level
$("voice").addEventListener("play", () => { music.volume = volume.value * 0.2; });
$("voice").addEventListener("pause", () => { music.volume = volume.value; });
