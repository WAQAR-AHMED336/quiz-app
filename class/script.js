import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAnalytics, isSupported as analyticsSupported } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-analytics.js";
import {
  createUserWithEmailAndPassword,
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import {
  addDoc,
  collection,
  doc,
  getFirestore,
  serverTimestamp,
  setDoc
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyD6s5N7QvSAwokC4f30nijwZM7tPPutok8",
  authDomain: "finalquizjs.firebaseapp.com",
  projectId: "finalquizjs",
  storageBucket: "finalquizjs.firebasestorage.app",
  messagingSenderId: "928868246716",
  appId: "1:928868246716:web:c1cc5dd5dd3651006f5cb9",
  measurementId: "G-VEXHQNEQ4Y"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

analyticsSupported().then((ok) => {
  if (ok) getAnalytics(app);
}).catch(() => {});

const qs = (selector) => document.querySelector(selector);
const qsa = (selector) => document.querySelectorAll(selector);

const tabLogin = qs("#tab-login");
const tabSignup = qs("#tab-signup");
const loginForm = qs("#login-form");
const signupForm = qs("#signup-form");
const toSignup = qs("#to-signup");
const toLogin = qs("#to-login");
const messageEl = qs("#message");
const dashboard = qs("#dashboard");
const card = qs(".card");
const welcome = qs("#welcome");
const logoutBtn = qs("#logout");
const quizArea = qs("#quiz-area");
const questionEl = qs("#question");
const optionButtons = qsa(".option");
const nextBtn = qs("#next-btn");
const bar = qs("#bar");

const quizData = [
  {
    question: "CSS ka full form kya hai?",
    options: ["Cascading Style Sheets", "Creative Style System", "Computer Style Sheets", "Colorful Style Sheets"],
    answer: 0
  },
  {
    question: "CSS file ko HTML me kaise link karte hain?",
    options: [
      "<style src='style.css'>",
      "<css link='style.css'>",
      "<link rel='stylesheet' href='style.css'>",
      "<script src='style.css'>"
    ],
    answer: 2
  },
  {
    question: "Text ka color change karne ke liye kaunsi property hoti hai?",
    options: ["font-color", "text-color", "color", "background-color"],
    answer: 2
  },
  {
    question: "CSS me class selector ka symbol kya hota hai?",
    options: ["#", ".", "*", "@"],
    answer: 1
  },
  {
    question: "Padding ka matlab kya hai?",
    options: ["Elements ke beech space", "Content aur border ke beech space", "Border ke bahar space", "Text ko bold karna"],
    answer: 1
  },
  {
    question: "Responsive design ke liye kaunsa feature use hota hai?",
    options: ["Transitions", "Media Queries", "Variables", "Flexbox"],
    answer: 1
  },
  {
    question: "ID selector ka symbol kya hota hai?",
    options: [".", "#", "@", "*"],
    answer: 1
  },
  {
    question: "Background image set karne ke liye kaunsi property hoti hai?",
    options: ["image", "background-img", "background-image", "bg-image"],
    answer: 2
  },
  {
    question: "Text ko center karne ke liye kaunsi property hoti hai?",
    options: ["align", "text-align", "center", "float"],
    answer: 1
  },
  {
    question: "Flexbox enable karne ke liye display ki value kya hoti hai?",
    options: ["block", "inline", "flex", "grid"],
    answer: 2
  }
];

let qIndex = 0;
let qScore = 0;
let qAnswered = false;
let currentUser = null;

function showMessage(text, ok = true) {
  messageEl.textContent = text;
  messageEl.style.color = ok ? "#b8ffd4" : "#ffd6e6";
  setTimeout(() => {
    if (messageEl.textContent === text) {
      messageEl.textContent = "";
    }
  }, 4000);
}

function switchTo(formName) {
  const showLogin = formName === "login";
  loginForm.classList.toggle("hidden", !showLogin);
  signupForm.classList.toggle("hidden", showLogin);
  tabLogin.classList.toggle("active", showLogin);
  tabSignup.classList.toggle("active", !showLogin);
}

function authErrorMessage(error) {
  const code = error?.code || "";
  if (code === "auth/email-already-in-use") return "Email already registered.";
  if (code === "auth/invalid-email") return "Invalid email format.";
  if (code === "auth/weak-password") return "Password should be at least 6 characters.";
  if (code === "auth/invalid-credential") return "Invalid email or password.";
  if (code === "auth/user-not-found") return "User not found.";
  if (code === "auth/wrong-password") return "Invalid email or password.";
  if (code === "auth/too-many-requests") return "Too many attempts. Please try later.";
  return "Something went wrong. Please try again.";
}

function loadQuestion() {
  qAnswered = false;
  nextBtn.style.display = "none";
  const current = quizData[qIndex];
  questionEl.textContent = current.question;

  optionButtons.forEach((btn, index) => {
    btn.textContent = current.options[index];
    btn.disabled = false;
    btn.style.background = "";
    btn.style.color = "";
  });

  bar.style.width = `${(qIndex / quizData.length) * 100}%`;
}

function selectAnswer(index) {
  if (qAnswered) return;
  qAnswered = true;

  const correct = quizData[qIndex].answer;
  if (index === correct) {
    optionButtons[index].style.background = "#00c26f";
    optionButtons[index].style.color = "#041b12";
    qScore += 1;
  } else {
    optionButtons[index].style.background = "#d83a52";
    optionButtons[index].style.color = "#ffffff";
    optionButtons[correct].style.background = "#00c26f";
    optionButtons[correct].style.color = "#041b12";
  }

  optionButtons.forEach((btn) => {
    btn.disabled = true;
  });

  nextBtn.style.display = "block";
}

function startQuiz() {
  qIndex = 0;
  qScore = 0;
  qAnswered = false;
  quizArea.classList.remove("hidden");
  loadQuestion();
}

function showDashboard(user) {
  card.classList.add("hidden");
  dashboard.classList.remove("hidden");
  welcome.textContent = `Hello, ${user.displayName || user.email}`;
  startQuiz();
}

function showAuthCard() {
  dashboard.classList.add("hidden");
  card.classList.remove("hidden");
  quizArea.classList.add("hidden");
  switchTo("login");
}

async function saveUserProfile(user, nameFallback = "") {
  await setDoc(
    doc(db, "users", user.uid),
    {
      uid: user.uid,
      name: user.displayName || nameFallback || "",
      email: user.email || "",
      updatedAt: serverTimestamp()
    },
    { merge: true }
  );
}

async function saveQuizResult() {
  if (!currentUser) return;
  await addDoc(collection(db, "quizResults"), {
    uid: currentUser.uid,
    email: currentUser.email || "",
    name: currentUser.displayName || "",
    score: qScore,
    total: quizData.length,
    submittedAt: serverTimestamp()
  });
}

tabLogin.addEventListener("click", () => switchTo("login"));
tabSignup.addEventListener("click", () => switchTo("signup"));
toSignup.addEventListener("click", (event) => {
  event.preventDefault();
  switchTo("signup");
});
toLogin.addEventListener("click", (event) => {
  event.preventDefault();
  switchTo("login");
});

signupForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const name = qs("#signup-name").value.trim();
  const email = qs("#signup-email").value.trim();
  const pass = qs("#signup-password").value;
  const conf = qs("#signup-confirm").value;

  if (!name || !email || !pass || !conf) {
    showMessage("Please fill all fields.", false);
    return;
  }
  if (pass.length < 6) {
    showMessage("Password must be at least 6 characters.", false);
    return;
  }
  if (pass !== conf) {
    showMessage("Passwords do not match.", false);
    return;
  }

  try {
    const cred = await createUserWithEmailAndPassword(auth, email, pass);
    await updateProfile(cred.user, { displayName: name });
    await saveUserProfile(cred.user, name);
    showMessage("Account created successfully.");
    signupForm.reset();
  } catch (error) {
    showMessage(authErrorMessage(error), false);
  }
});

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const email = qs("#login-email").value.trim();
  const pass = qs("#login-password").value;

  try {
    const cred = await signInWithEmailAndPassword(auth, email, pass);
    await saveUserProfile(cred.user);
    showMessage("Login successful.");
  } catch (error) {
    showMessage(authErrorMessage(error), false);
  }
});

optionButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const index = Number(btn.dataset.index);
    selectAnswer(index);
  });
});

nextBtn.addEventListener("click", async () => {
  qIndex += 1;
  if (qIndex < quizData.length) {
    loadQuestion();
    return;
  }

  bar.style.width = "100%";
  try {
    await saveQuizResult();
  } catch (error) {
    showMessage("Score save nahi hua, lekin quiz complete hai.", false);
  }
  alert(`Quiz Finished! Your Score: ${qScore} / ${quizData.length}`);
  startQuiz();
});

logoutBtn.addEventListener("click", async () => {
  try {
    await signOut(auth);
  } catch (error) {
    showMessage("Logout failed. Try again.", false);
  }
});

onAuthStateChanged(auth, (user) => {
  currentUser = user;
  if (user) {
    showDashboard(user);
  } else {
    showAuthCard();
  }
});
