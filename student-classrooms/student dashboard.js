const toggleBrightness = document.getElementById("brightness");
let resolveReady;
const ready = new Promise((r) => (resolveReady = r));
let colorMode = "light";
let colorModeTrue = localStorage.getItem("colorMode");
if (colorModeTrue !== false) {
  colorMode = colorModeTrue;
  if (colorMode === "dark") {
    colorMode = "dark";
    document.documentElement.style.colorScheme = "dark";
    document.documentElement.classList.add("dark");
    document.documentElement.classList.remove("light");
    toggleBrightness.textContent = "sunny";
    localStorage.setItem("colorMode", "dark");
  } else {
    colorMode = "light";
    document.documentElement.style.colorScheme = "light";
    document.documentElement.classList.add("light");
    document.documentElement.classList.remove("dark");
    toggleBrightness.textContent = "bedtime";
    localStorage.setItem("colorMode", "light");
  }
} else {
  function toggleSystemTheme() {
    const root = document.documentElement;
    if (!root.style.colorScheme) {
      const prefersDark = window.matchMedia(
        "(prefers-color-scheme: dark)",
      ).matches;
      root.style.colorScheme = prefersDark ? "dark" : "light";
    }

    colorMode = root.style.colorScheme;
    if (colorMode === "dark") {
      root.classList.add("dark");
      root.classList.remove("light");
    } else {
      root.classList.add("light");
      root.classList.remove("dark");
    }
  }
  toggleSystemTheme();
}
toggleBrightness.addEventListener("click", function () {
  if (colorMode === "dark") {
    colorMode = "light";
    document.documentElement.style.colorScheme = "light";
    document.documentElement.classList.add("light");
    document.documentElement.classList.remove("dark");
    toggleBrightness.textContent = "bedtime";
    localStorage.setItem("colorMode", colorMode);
  } else {
    colorMode = "dark";
    document.documentElement.style.colorScheme = "dark";
    document.documentElement.classList.add("dark");
    document.documentElement.classList.remove("light");
    toggleBrightness.textContent = "sunny";
    localStorage.setItem("colorMode", colorMode);
  }
});
const helpPannel = document.getElementById("helpPannel");
const { createClient } = window.supabase;
const supabaseURL = "https://joevkictcfaoofqhbhgw.supabase.co";
const supabaseKey = "sb_publishable_8Iat4psKXuFn91uT8yuw7g_2n3Buc5w";
const supabase = createClient(supabaseURL, supabaseKey);
let helpOn = false;
let helpBtn = document.getElementById("helpButton");
let accountTrue = false;
let accountBtn = document.getElementById("accountBtn");
let accountPannel = document.getElementById("accountPannel");
let overlay = document.getElementById("overlay");
accountBtn.addEventListener("click", function () {
  let account = true;

  document.getElementById("no-account").addEventListener("click", function () {
    if (account === false) {
      account = true;
      document.getElementById("login").style.display = "block";
      document.getElementById("signup").style.display = "none";
      document.getElementById("no-account").innerHTML =
        "Don't have an account? Sign up!";
    } else {
      document.getElementById("login").style.display = "none";
      account = false;
      document.getElementById("signup").style.display = "block";
      document.getElementById("no-account").innerHTML =
        "Already have an account? Log in!";
    }
  });
  helpPannel.style.display = "none";
  if (accountTrue === false) {
    accountPannel.style.display = "block";
    overlay.style.display = "block";
    accountTrue = true;
  } else {
    accountPannel.style.display = "none";
    overlay.style.display = "none";
    accountTrue = false;
  }
});
overlay.addEventListener("click", function () {
  if (helpOn === true) {
    helpPannel.style.display = "none";
    overlay.style.display = "none";
    helpOn = false;
  }
  if (accountTrue === true) {
    accountPannel.style.display = "none";
    overlay.style.display = "none";
    accountTrue = false;
  }
});
helpBtn.addEventListener("click", function () {
  if (helpOn === true) {
    helpPannel.style.display = "none";
    overlay.style.display = "none";
    helpOn = false;
  } else {
    helpPannel.style.display = "block";
    overlay.style.display = "block";
    helpOn = true;
  }
});
let courses = [];
//-----------------------Authentication--------------------------
async function loadUserStats(userId) {
  const { data: profile, error } = await supabase
    .from("profiles")
    .select("id, username")
    .eq("id", userId);

  if (error) {
    console.error("Error downloading profile data:");
    return;
  }

  if (profile) {
    console.log(profile);
    let userProfile = profile[0];
    console.log(userProfile.username);
    document.getElementById("username-display").innerHTML =
      userProfile.username;
    document.getElementById("btn-dashboard").innerHTML = userProfile.username;
  }
  loadStudentDetails(userId);
}
const loginBtn = document.getElementById("btn-login");
loginBtn.addEventListener("click", async () => {
  console.log("clicked");
  const email = document.getElementById("login-email").value.trim();
  const password = document.getElementById("login-password").value;
  if (!email || !password) {
    document.getElementById("login-error").innerHTML =
      "Please Input Both Fields";
    return;
  }
  loginBtn.disabled = true;
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email,
    password: password,
  });

  if (error) {
    alert("Login Error: " + error.message);
    loginBtn.disabled = false;
    loginBtn.innerText = "Login";
    return;
  }
  document.getElementById("accountPannel").style.display = "none";
  document.getElementById("overlay").style.display = "none";
  accountTrue = false;
  loginBtn.disabled = false;
});
const logoutBtn = document.getElementById("btn-logout");

logoutBtn.addEventListener("click", async () => {
  document.getElementById("login").style.display = "block";
  console.log("logging out");
  const { error } = await supabase.auth.signOut();

  if (error) {
    alert("Error logging out: " + error.message);
    return;
  }

  alert("You have been logged out successfully!");
  window.location.reload();
});

const deleteAccountBtn = document.getElementById("btn-delete-account");

if (deleteAccountBtn) {
  deleteAccountBtn.addEventListener("click", async () => {
    const confirmed = confirm(
      "Are you absolutely sure you want to delete your account? This will permanently erase your math rankings, diagnostic logs, and history. This action cannot be undone.",
    );

    if (!confirmed) return;
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session) return;

    const userId = session.user.id;

    // 3. Clear their specific user row from your public profiles table
    const { error: dbError } = await supabase
      .from("profiles")
      .delete()
      .eq("id", userId);

    if (dbError) {
      alert("Error erasing profile data: " + dbError.message);
      return;
    }

    await supabase.auth.signOut();
    alert("Your account records and progress have been completely erased.");
    window.location.reload();
  });
}

document.getElementById("btn-signup").addEventListener("click", async () => {
  const email = document.getElementById("auth-email").value;
  const password = document.getElementById("auth-password").value;
  const username = document.getElementById("auth-username").value;
  const passwordCheck = document.getElementById("auth-password-check").value;
  if (!email || !password || !username) {
    document.getElementById("signup-error").innerHTML =
      "Please fill out all fields";
    return;
  }
  if (password === passwordCheck) {
    const { data, error } = await supabase.auth.signUp({ email, password });

    if (error) return alert(error.message);
    if (data.user) {
      await supabase.from("profiles").insert([
        {
          id: data.user.id,
          username: username,
        },
      ]);

      alert("Account created!");

      document.getElementById("accountPannel").style.display = "none";
      document.getElementById("overlay").style.display = "none";
      document.getElementById("username-display").innerHTML = username;
    }
  } else {
    document.getElementById("signup-error").innerHTML =
      "Passwords do not match";
    return;
  }
});
console.log(supabase);

supabase.auth.onAuthStateChange(async (event, session) => {
  const accountBtn = document.getElementById("accountBtn");
  const logoutBtn = document.getElementById("btn-logout");
  const loginBtn = document.getElementById("btn-login");
  const signup = document.getElementById("no-account");
  const login = document.getElementById("login");
  const usernameDisplay = document.getElementById("username-display");
  const createAccount = document.getElementById("no-account");
  const deleteAccount = document.getElementById("btn-delete-account");
  const usernameDisplayModal = document.getElementById("btn-dashboard");
  if (session && (event === "SIGNED_IN" || event === "INITIAL_SESSION")) {
    console.log(
      "Secure adaptive practice session discovered for:",
      session.user.email,
    );
    if (logoutBtn) logoutBtn.style.display = "block";
    if (login) login.style.display = "none";
    console.log("login goes invisible");
    if (createAccount) createAccount.style.display = "none";
    if (deleteAccount) deleteAccount.style.display = "block";
    if (usernameDisplayModal) usernameDisplayModal.style.display = "block";
    await loadUserStats(session.user.id);
  } else {
    console.log(
      "No user session found. Reverting adaptive practice to Guest defaults.",
    );
    if (typeof runDiagnostic === "function") runDiagnostic();

    if (logoutBtn) logoutBtn.style.display = "none";
    if (login) login.style.display = "block";
    if (usernameDisplay) usernameDisplay.innerHTML = "Log In";
    if (createAccount) createAccount.style.display = "block";
    if (deleteAccount) deleteAccount.style.display = "none";
    if (usernameDisplayModal) usernameDisplayModal.style.display = "none";
  }
});
const resetBtn = document.getElementById("btn-request-reset");

if (resetBtn) {
  resetBtn.addEventListener("click", async () => {
    const email = document.getElementById("login-email").value;

    if (!email) {
      alert("Please enter your email address first.");
      return;
    }

    const { data, error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin + "/update-password.html",
    });

    if (error) {
      console.error("Reset request failed:", error.message);
      alert("Error: " + error.message);
    } else {
      alert("Check your inbox! A secure password reset link has been sent.");
    }
  });
}
async function loadStudentDetails(userId) {
  const { data, error } = await supabase
    .from("students")
    .select("*")
    .eq("id", userId)
    .single();
  if (error) {
    console.error(error);
  }
  if (data) {
    studentCourses = data.courses;
    assignments = data.assignments;
    console.log(assignments);
  }
  loadClassroomInformation();
}

let studentCourses = [];
let assignments = [];
const routes = [
  [/^\/$/, cardsView],
  [/^\/classrooms\/([\w-]+)$/, analyticsView],
  [/^\/assignment\/([\w-]+)$/, assignmentsView],
];
function cardsView() {
  showView("cards");
  ready.then(loadClassroomCards);
}
function showView(name) {
  document.getElementById("cardsView").style.display =
    name === "cards" ? "block" : "none";
  document.getElementById("classroomView").style.display =
    name === "classroom" ? "block" : "none";
  document.getElementById("assignmentsView").style.display =
    name === "assignment" ? "block" : "none";
}
async function loadClassroomInformation() {
  const { data, error } = await supabase.from("classrooms").select();
  if (error) {
    console.error(error);
  }
  courses = data;
  loadClassroomCards();
  loadAssignmentInformation();
}
function loadClassroomCards() {
  document.getElementById("classroomsCardsContainer").innerHTML = "";
  studentCourses.forEach((studentCourseElement) => {
    const index = courses.findIndex(
      (courseElement) =>
        Number(courseElement.id) === Number(studentCourseElement.course),
    );
    const course = courses[index];
    if (course) {
      const card = document.createElement("span");
      card.classList = "howworkcard";
      card.style.flex = "25%";
      card.style.maxWidth = "25%";
      const cardTitle = document.createElement("h2");
      cardTitle.innerHTML = `${course.title}`;
      cardTitle.classList = "amc10subtitle ittyBitty";
      card.appendChild(cardTitle);
      document.getElementById("classroomsCardsContainer").appendChild(card);
      if (course.description) {
        const hr = document.createElement("hr");
        hr.classList = "hrcard";
        card.appendChild(hr);
        const cardDescription = document.createElement("par");
        cardDescription.classList = "ar";
        cardDescription.innerHTML = `${course.description}`;
        card.appendChild(cardDescription);
      }
      card.addEventListener("click", function () {
        go("/classrooms/" + course.id);
      });
      assignments.forEach((assignment) => {
        if (
          assignment.dueDate > new Date().toISOString().slice(0, 10) &&
          Number(assignment.course) == Number(studentCourseElement.course)
        ) {
          const assignmentDisplay = document.createElement("div");
          const [year, month, day] = assignment.dueDate.split("-");
          assignmentDisplay.innerHTML = `Upcoming: "${assignment.title}" due ${month}/${day}/${year}`;
          card.appendChild(assignmentDisplay);
        }
      });
    }
  });
}
function analyticsView(id) {
  showView("classroom");
  let course =
    courses[
      courses.findIndex(
        (courseElement) => Number(courseElement.id) === Number(id),
      )
    ];
  document.getElementById("courseTitle").innerHTML = course.title;
  document.getElementById("courseTagsContainer").innerHTML = "";
  course.tags.forEach((tag) => {
    const tagSpan = document.createElement("span");
    tagSpan.classList = "saintly-tag";
    tagSpan.innerHTML = tag;
    document.getElementById("courseTagsContainer").appendChild(tagSpan);
  });
  document.getElementById("courseDescription").innerHTML = course.description;
  showCourseAssignments(getUpcomingAssignments(assignments));
  document.getElementById("toggleUpcoming").onclick = function () {
    if (this.innerHTML == "Show All Assignments") {
      this.innerHTML = "Show Upcoming Assignments";
      showCourseAssignments(assignments);
    } else {
      this.innerHTML = "Show All Assignments";
      showCourseAssignments(getUpcomingAssignments(assignments));
    }
  };
}
function go(path) {
  history.pushState({}, "", "#" + path);
  render();
}
function render() {
  const path = location.hash.slice(1) || "/";
  for (const [re, view] of routes) {
    const m = path.match(re);
    if (m) return view(...m.slice(1));
  }
  cardsView();
}
render();
addEventListener("popstate", render);
addEventListener("hashchange", render);
function getUpcomingAssignments(assignments) {
  let upcomingAssignments = [];
  assignments.forEach((assignment) => {
    if (assignment.dueDate > new Date().toISOString().slice(0, 10)) {
      upcomingAssignments.push(assignment);
    }
  });
  return upcomingAssignments;
}
function showCourseAssignments(assignments) {
  document.getElementById("assignmentsColumnDisplay").innerHTML = "";

  const dashboardAssignmentTitles = document.createElement("span");
  dashboardAssignmentTitles.style.cssText = `grid-column: 1/8;
display: flex;
                    flex-direction: column;
                    gap: 2.5px;
                    align-content: left;
`;
  const dashboardAssignmentCompletion = document.createElement("span");
  dashboardAssignmentCompletion.style.cssText = `grid-column: 8/10;
                    display: flex;
                    flex-direction: column;
                    gap: 2.5px;
                    align-content: left;

`;
  const dashboardAssignmentDate = document.createElement("span");
  dashboardAssignmentDate.style.cssText = `grid-column: 10/11;
                    display: flex;
                    flex-direction: column;
                    gap: 2.5px;
                    align-content: left;
`;
  document
    .getElementById("assignmentsColumnDisplay")
    .appendChild(dashboardAssignmentTitles);
  document
    .getElementById("assignmentsColumnDisplay")
    .appendChild(dashboardAssignmentCompletion);
  document
    .getElementById("assignmentsColumnDisplay")
    .appendChild(dashboardAssignmentDate);

  assignments.forEach((assignment) => {
    const assignmentTitle = document.createElement("par");
    assignmentTitle.classList = "par";
    assignmentTitle.innerHTML = `${assignment.title}`;
    dashboardAssignmentTitles.appendChild(assignmentTitle);
    const assignmentCompletion = document.createElement("par");
    assignmentCompletion.classList = "par";
    assignmentCompletion.innerHTML = `${assignment.completion * 100}%`;
    dashboardAssignmentCompletion.appendChild(assignmentCompletion);
    const assignmentDate = document.createElement("par");
    assignmentDate.classList = "par";
    assignmentDate.innerHTML = `${formatDate(assignment.dueDate)}`;
    dashboardAssignmentDate.appendChild(assignmentDate);
    assignmentTitle.style.textDecoration = "underline";
    assignmentTitle.style.cursor = "pointer";
    assignmentTitle.addEventListener("click", function () {
      go("/assignment/" + assignment.id);
      showView("assignment");
    });
  });
  if (assignments.length == 0) {
    document.getElementById("assignmentsColumnDisplay").innerHTML =
      `<p class="par" style="grid-column: 1/10; text-align: center;margin-top: 50px; color: var(--text-variant-light); font-size: 30px">No Upcoming Assignments`;
  }
}
function formatDate(date) {
  const dateObj = new Date(`${date}T00:00:00`);
  const formattedDate = new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(dateObj);
  return formattedDate;
}
async function loadAssignmentInformation() {
  const { data, error } = await supabase.from("assignments").select();
  if (error) {
    console.error(error);
  }
  assignmentsTotal = data;
}
let assignmentsTotal = [];
async function assignmentsView(id) {
  await loadAssignmentInformation();
  console.log("showing assignments view");
  showView("assignment");
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session) return;

  const userId = session.user.id;
  await loadStudentDetails(userId);
  console.log("assignments", assignmentsTotal);
  const assignment =
    assignmentsTotal[
      assignmentsTotal.findIndex(
        (assignmentElement) => Number(assignmentElement.id) === Number(id),
      )
    ];
  console.log("assignment", assignment);
  document.getElementById("assignmentTitle").innerHTML = assignment.title;
  if (assignment.description) {
    document.getElementById("assignmentDescription").innerHTML =
      assignment.description;
  } else {
    document.getElementById("assignmentDescription").innerHTML = "";
  }
  if (assignment.format == "Article") {
    document.getElementById("assignmentArticleText").innerHTML =
      assignment.article_text;
  } else {
    document.getElementById("assignmentArticleText").innerHTML = "";
  }
  if (assignment.questions && assignment.questions.length > 0) {
    let questionsOrdered = [];
    if (assignment.shuffle_questions !== false) {
      questionsOrdered = shuffleArray(assignment.questions);
    } else {
      questionOrdered = assignment.questions;
    }
    loadQuestionAssignment(questionOrdered[0], 1);
  }
}
function shuffleArray(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
}
function loadQuestionAssigment(question, index) {
  document.getElementById("assignmentQuestionTitle").innerHTML = question.title;
  document.getElementById("assignmentQuestionMCQ").innerHTML = "";
  document.getElementById("assignmentQuestionParagraphText").innerHTML =
    question.text;
  if (question.type === "mc") {
    document.getElementById("assignmentQuestionFRQ").style.display = "none";
    question.choices.forEach((choice) => {
      const choiceButton = document.createElement("button");
      choiceButton.classList = "start-practice";
      choiceButton.innerHTML = choice;
      choiceButton.addEventListener("click", function () {
        checkAnswer(choice, question, index);
      });
      if (window.MathJax) {
        MathJax.typesetPromise([choice]).catch(() => {});
      }
    });
  } else {
    document.getElementById("assignmentQuestionFRQ").style.display = "block";
    document.getElementById("assignmentQuestionInput").value = "";
    document
      .getElementById("assignmentQuestionSubmit")
      .addEventListener("click", function () {
        checkAnswer(
          document.getElementById("assignmentQuestionInput"),
          question,
          index,
        );
      });
  }
}
function checkAnswer(answer, question, index) {}
