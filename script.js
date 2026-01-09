const ENV = "FACEBOOK"; // Change to "ADSENSE" or "FACEBOOK" as needed

let leaderboard =
  JSON.parse(localStorage.getItem("quizmaster_leaderboard")) || [];

const soundCorrect = new Audio(
  "https://assets.mixkit.co/active_storage/sfx/2018/2018-preview.mp3"
);
const soundWrong = new Audio(
  "https://assets.mixkit.co/active_storage/sfx/2955/2955-preview.mp3"
);
const soundClick = new Audio(
  "https://assets.mixkit.co/active_storage/sfx/2570/2570-preview.mp3"
);

soundCorrect.volume = 0.3;
soundWrong.volume = 0.3;
soundClick.volume = 0.2;

const homeScreen = document.getElementById("home-screen");
const categoryScreen = document.getElementById("category-screen");
const quizScreen = document.getElementById("quiz-screen");
const gameOverScreen = document.getElementById("gameover-screen");

const categoryList = document.getElementById("category-list");
const categoryName = document.getElementById("categoryName");
const questionEl = document.getElementById("question");
const optionsEl = document.getElementById("options");
const scoreEl = document.getElementById("score");
const streakEl = document.getElementById("streak");
const finalScoreEl = document.getElementById("finalScore");
const timerEl = document.getElementById("timer");
const progressFillEl = document.getElementById("progress-fill");

let data = [];
let currentCategory = null;
let currentCategoryName = "";
let questions = [];
let currentIndex = 0;
let score = 0;
let timer;
let timeLeft = 15;
let streak = 0;
let totalQuestions = 0;

let allowContinue = true;
let savedQuestionIndex = 0;
let savedScore = 0;
let savedStreak = 0;
let savedQuestions = [];
let savedCategoryName = "";
let savedTimeLeft = 0;

let isAnswering = false;

async function loadQuestions() {
  try {
    const res = await fetch("./assets/questions.json");
    const json = await res.json();
    data = json.categories;
    renderCategories();
    renderHomePreview();
    renderLeaderboardPreview();
  } catch (error) {
    console.error("Failed to load questions:", error);
  }
}

loadQuestions();

document.getElementById("startBtn").addEventListener("click", () => {
  playSound(soundClick);
  showScreen(categoryScreen);
});

document.getElementById("backToHomeBtn").addEventListener("click", () => {
  playSound(soundClick);
  showScreen(homeScreen);
});

document.getElementById("backToHomeBtn2").addEventListener("click", () => {
  playSound(soundClick);
  showScreen(homeScreen);
});

document.getElementById("playAgainBtn").addEventListener("click", () => {
  playSound(soundClick);
  restartGame();
});

function showScreen(screen) {
  document
    .querySelectorAll(".screen")
    .forEach((s) => s.classList.remove("active"));
  screen.classList.add("active");
}

function renderHomePreview() {
  const previewContainer = document.getElementById("category-preview");
  previewContainer.innerHTML = "";

  const topCategories = data.slice(0, 6);

  topCategories.forEach((cat) => {
    const div = document.createElement("div");
    div.className = "category-preview-card";
    div.textContent = cat.name;
    div.onclick = () => {
      playSound(soundClick);
      startGame(cat);
    };
    previewContainer.appendChild(div);
  });
}

function renderLeaderboardPreview() {
  const previewList = document.getElementById("leaderboard-preview");

  if (leaderboard.length === 0) {
    previewList.innerHTML = "<li>Play to set a score!</li>";
    return;
  }

  previewList.innerHTML = "";
  leaderboard.slice(0, 5).forEach((score) => {
    const li = document.createElement("li");
    li.textContent = `${score} points`;
    previewList.appendChild(li);
  });
}

function renderCategories() {
  categoryList.innerHTML = "";
  data.forEach((cat) => {
    const div = document.createElement("div");
    div.className = "category-card";
    div.textContent = cat.name;
    div.onclick = () => {
      playSound(soundClick);
      startGame(cat);
    };
    categoryList.appendChild(div);
  });
}

function startGame(category) {
  currentCategory = category;
  currentCategoryName = category.name;
  questions = shuffleArray([...category.questions]);
  totalQuestions = questions.length;
  currentIndex = 0;
  score = 0;
  streak = 0;
  timeLeft = 15;

  categoryName.textContent = currentCategoryName;
  scoreEl.textContent = score;
  streakEl.textContent = streak;
  updateProgress();

  showScreen(quizScreen);
  loadBannerAd();
  loadQuestion();
}

function shuffleArray(array) {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

function loadQuestion() {
  if (currentIndex >= questions.length) {
    return endGame();
  }

  isAnswering = false;
  const q = questions[currentIndex];
  questionEl.textContent = q.question;
  optionsEl.innerHTML = "";

  const shuffledOptions = shuffleArray([...q.options]);

  shuffledOptions.forEach((opt) => {
    const btn = document.createElement("button");
    btn.className = "option-btn";
    btn.textContent = opt;
    btn.onclick = () => {
      if (!isAnswering) {
        playSound(soundClick);
        checkAnswer(opt);
      }
    };
    optionsEl.appendChild(btn);
  });

  updateProgress();
  startTimer();
}

function startTimer() {
  clearInterval(timer);
  timeLeft = 15;
  timerEl.textContent = timeLeft + "s";
  timerEl.classList.remove("urgent");

  timer = setInterval(() => {
    timeLeft--;
    timerEl.textContent = timeLeft + "s";

    if (timeLeft <= 5) {
      timerEl.classList.add("urgent");
    }

    if (timeLeft <= 0) {
      clearInterval(timer);
      if (!isAnswering) {
        handleTimeout();
      }
    }
  }, 1000);
}

function handleTimeout() {
  isAnswering = true;
  playSound(soundWrong);

  const buttons = document.querySelectorAll(".option-btn");
  const correct = questions[currentIndex].answer;

  buttons.forEach((btn) => {
    btn.classList.add("disabled");
    if (btn.textContent === correct) {
      btn.classList.add("correct");
    }
  });

  streak = 0;
  streakEl.textContent = streak;

  setTimeout(() => {
    endGame();
  }, 1500);
}

function checkAnswer(selected) {
  if (isAnswering) return;

  isAnswering = true;
  clearInterval(timer);

  const correct = questions[currentIndex].answer;
  const buttons = document.querySelectorAll(".option-btn");

  buttons.forEach((btn) => btn.classList.add("disabled"));

  if (selected === correct) {
    playSound(soundCorrect);
    streak++;
    const basePoints = 10;
    const streakBonus = streak > 1 ? (streak - 1) * 5 : 0;
    const timeBonus = Math.floor(timeLeft / 2);
    score += basePoints + streakBonus + timeBonus;

    scoreEl.textContent = score;
    streakEl.textContent = streak;

    buttons.forEach((btn) => {
      if (btn.textContent === correct) {
        btn.classList.add("correct");
      }
    });

    setTimeout(() => {
      currentIndex++;
      loadQuestion();
    }, 1000);
  } else {
    playSound(soundWrong);
    streak = 0;
    streakEl.textContent = streak;

    buttons.forEach((btn) => {
      if (btn.textContent === correct) {
        btn.classList.add("correct");
      }
      if (btn.textContent === selected) {
        btn.classList.add("wrong");
      }
    });

    setTimeout(() => {
      endGame();
    }, 1500);
  }
}

function updateProgress() {
  const progress = (currentIndex / totalQuestions) * 100;
  progressFillEl.style.width = progress + "%";
}

function endGame() {
  savedQuestionIndex = currentIndex;
  savedScore = score;
  savedStreak = streak;
  savedQuestions = questions;
  savedCategoryName = currentCategoryName;
  savedTimeLeft = timeLeft;

  clearInterval(timer);
  finalScoreEl.textContent = score;

  saveScore(score);
  renderLeaderboard();
  renderLeaderboardPreview();

  if (allowContinue) {
    document.getElementById("continueBtn").style.display = "block";
  } else {
    document.getElementById("continueBtn").style.display = "none";
  }

  showScreen(gameOverScreen);
  showInterstitialAd();
}

function restartGame() {
  allowContinue = true;
  showScreen(categoryScreen);
}

function saveScore(score) {
  leaderboard.push(score);
  leaderboard.sort((a, b) => b - a);
  leaderboard = leaderboard.slice(0, 10);
  localStorage.setItem("quizmaster_leaderboard", JSON.stringify(leaderboard));
}

function renderLeaderboard() {
  const list = document.getElementById("leaderboardList");
  list.innerHTML = "";

  if (leaderboard.length === 0) {
    const li = document.createElement("li");
    li.textContent = "No scores yet!";
    li.style.listStyle = "none";
    list.appendChild(li);
    return;
  }

  leaderboard.forEach((score) => {
    const li = document.createElement("li");
    li.textContent = score + " points";
    list.appendChild(li);
  });
}

document.getElementById("continueBtn").addEventListener("click", () => {
  if (!allowContinue) return;

  playSound(soundClick);

  showRewardedAd()
    .then(() => {
      allowContinue = false;
      document.getElementById("continueBtn").style.display = "none";

      currentIndex = savedQuestionIndex;
      score = savedScore;
      streak = savedStreak;
      questions = savedQuestions;
      currentCategoryName = savedCategoryName;
      timeLeft = savedTimeLeft + 5;

      categoryName.textContent = currentCategoryName;
      scoreEl.textContent = score;
      streakEl.textContent = streak;

      showScreen(quizScreen);
      loadQuestion();
    })
    .catch((err) => {
      console.log("Ad not watched:", err);
    });
});

function playSound(sound) {
  sound.currentTime = 0;
  sound.play().catch(() => {});
}

function loadBannerAd() {
  const bannerContainer = document.getElementById("banner-ad-container");
  bannerContainer.innerHTML = "";

  if (ENV === "ADSENSE") {
    bannerContainer.innerHTML = `
      <div style="text-align: center; padding: 10px; color: #8B98A5; font-size: 0.75rem;">
        [AdSense Banner Ad Placement]
      </div>
    `;
  } else if (ENV === "FACEBOOK") {
    FBInstant.loadBannerAdAsync(
      "1949163112664936_1951818762399371" // Replace with your Ad Placement ID.
    )
      .then(function () {
        console.log("loadBannerAdAsync resolved.");
      })
      .catch(function (err) {
        console.error("Banner failed to load: " + err.message);
      });
  }
}

function showInterstitialAd() {
  return new Promise((resolve, reject) => {
    if (ENV === "ADSENSE") {
      showAdSenseInterstitial().then(resolve).catch(reject);
    } else if (ENV === "FACEBOOK") {
      showFacebookInterstitial().then(resolve).catch(reject);
    } else {
      resolve();
    }
  });
}

function showRewardedAd() {
  return new Promise((resolve, reject) => {
    if (ENV === "ADSENSE") {
      showAdSenseRewarded().then(resolve).catch(reject);
    } else if (ENV === "FACEBOOK") {
      showFacebookRewarded().then(resolve).catch(reject);
    } else {
      reject("No ad environment configured");
    }
  });
}

function showAdSenseInterstitial() {
  return new Promise((resolve, reject) => {
    console.log("[AdSense] Showing interstitial ad...");

    const adContainer = document.getElementById("fullscreen-ad-container");
    adContainer.classList.add("active");
    adContainer.innerHTML = `
      <div style="text-align: center; color: white;">
        <h2>AdSense Interstitial Ad</h2>
        <p style="margin: 20px 0;">Replace this with actual AdSense interstitial code</p>
        <button id="close-ad-btn" style="padding: 12px 32px; background: #00D9FF; border: none; border-radius: 8px; font-weight: 600; cursor: pointer;">Close Ad</button>
      </div>
    `;

    document.getElementById("close-ad-btn").onclick = () => {
      adContainer.classList.remove("active");
      adContainer.innerHTML = "";
      resolve();
    };

    setTimeout(() => {
      if (adContainer.classList.contains("active")) {
        adContainer.classList.remove("active");
        adContainer.innerHTML = "";
        resolve();
      }
    }, 3000);
  });
}

function showAdSenseRewarded() {
  return new Promise((resolve, reject) => {
    console.log("[AdSense] Showing rewarded ad...");

    const adContainer = document.getElementById("fullscreen-ad-container");
    adContainer.classList.add("active");

    let adWatched = false;

    adContainer.innerHTML = `
      <div style="text-align: center; color: white; padding: 40px;">
        <h2>Watch Ad to Continue</h2>
        <p style="margin: 20px 0;">AdSense Rewarded Video Ad</p>
        <p style="margin: 20px 0; font-size: 0.875rem; color: #8B98A5;">Replace this with actual AdSense rewarded video code</p>
        <div style="margin-top: 32px; display: flex; gap: 16px; justify-content: center;">
          <button id="watch-ad-btn" style="padding: 12px 32px; background: #51CF66; border: none; border-radius: 8px; font-weight: 600; cursor: pointer; color: white;">Complete Ad</button>
          <button id="skip-ad-btn" style="padding: 12px 32px; background: #FF6B6B; border: none; border-radius: 8px; font-weight: 600; cursor: pointer; color: white;">Skip</button>
        </div>
      </div>
    `;

    document.getElementById("watch-ad-btn").onclick = () => {
      adWatched = true;
      adContainer.classList.remove("active");
      adContainer.innerHTML = "";
      resolve();
    };

    document.getElementById("skip-ad-btn").onclick = () => {
      adContainer.classList.remove("active");
      adContainer.innerHTML = "";
      if (!adWatched) {
        reject("Ad skipped");
      }
    };
  });
}

function showFacebookInterstitial() {
  return new Promise((resolve, reject) => {
    console.log("[Facebook] Showing interstitial ad...");

    if (typeof FBInstant === "undefined") {
      console.log("[Facebook] FBInstant not available");
      resolve();
      return;
    }

    FBInstant.getInterstitialAdAsync("1949163112664936_1951818762399371")
      .then((interstitial) => {
        return interstitial.loadAsync();
      })
      .then((interstitial) => {
        return interstitial.showAsync();
      })
      .then(() => {
        console.log("[Facebook] Interstitial ad shown");
        resolve();
      })
      .catch((err) => {
        console.log("[Facebook] Interstitial ad error:", err);
        resolve();
      });
  });
}

function showFacebookRewarded() {
  return new Promise((resolve, reject) => {
    console.log("[Facebook] Showing rewarded ad...");

    if (typeof FBInstant === "undefined") {
      console.log("[Facebook] FBInstant not available, showing placeholder");

      const adContainer = document.getElementById("fullscreen-ad-container");
      adContainer.classList.add("active");

      let adWatched = false;

      adContainer.innerHTML = `
        <div style="text-align: center; color: white; padding: 40px;">
          <h2>Watch Ad to Continue</h2>
          <p style="margin: 20px 0;">Facebook Audience Network Rewarded Video</p>
          <p style="margin: 20px 0; font-size: 0.875rem; color: #8B98A5;">This is a placeholder. In Facebook Instant Games, this will show a real rewarded video ad.</p>
          <div style="margin-top: 32px; display: flex; gap: 16px; justify-content: center;">
            <button id="watch-fb-ad-btn" style="padding: 12px 32px; background: #51CF66; border: none; border-radius: 8px; font-weight: 600; cursor: pointer; color: white;">Complete Ad</button>
            <button id="skip-fb-ad-btn" style="padding: 12px 32px; background: #FF6B6B; border: none; border-radius: 8px; font-weight: 600; cursor: pointer; color: white;">Skip</button>
          </div>
        </div>
      `;

      document.getElementById("watch-fb-ad-btn").onclick = () => {
        adWatched = true;
        adContainer.classList.remove("active");
        adContainer.innerHTML = "";
        resolve();
      };

      document.getElementById("skip-fb-ad-btn").onclick = () => {
        adContainer.classList.remove("active");
        adContainer.innerHTML = "";
        if (!adWatched) {
          reject("Ad skipped");
        }
      };

      return;
    }

    FBInstant.getRewardedVideoAsync("YOUR_PLACEMENT_ID")
      .then((rewarded) => {
        return rewarded.loadAsync();
      })
      .then((rewarded) => {
        return rewarded.showAsync();
      })
      .then(() => {
        console.log("[Facebook] Rewarded ad completed");
        resolve();
      })
      .catch((err) => {
        console.log("[Facebook] Rewarded ad error:", err);
        reject(err);
      });
  });
}

if (ENV === "FACEBOOK" && typeof FBInstant !== "undefined") {
  FBInstant.initializeAsync().then(() => {
    console.log("[Facebook] Instant Games initialized");
    FBInstant.startGameAsync().then(() => {
      console.log("[Facebook] Game started");
    });
  });
}
