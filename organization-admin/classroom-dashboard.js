const routes = [
  [/^\/$/, cardsView],
  [/^\/classrooms\/([\w-]+)$/, analyticsView],
  [/^\/newAssignment\/([\w-]+)$/, newAssignment],
];
marked.use({
  extensions: [
    {
      name: "highlight",
      level: "inline",
      start(src) {
        return src.indexOf("==");
      },
      tokenizer(src) {
        const m = /^==([^=\n]+)==/.exec(src);
        if (m) {
          return {
            type: "highlight",
            raw: m[0],
            tokens: this.lexer.inlineTokens(m[1]),
          };
        }
      },
      renderer(token) {
        return `<mark class="hl">${this.parser.parseInline(token.tokens)}</mark>`;
      },
    },
  ],
});
function render() {
  const path = location.hash.slice(1) || "/";
  for (const [re, view] of routes) {
    const m = path.match(re);
    if (m) return view(...m.slice(1));
  }
  cardsView();
}
function go(path) {
  history.pushState({}, "", "#" + path);
  render();
}
addEventListener("popstate", render);
addEventListener("hashchange", render);
const toggleBrightness = document.getElementById("brightness");
let colorMode = "light";
let colorModeTrue = localStorage.getItem("colorMode");
if (colorModeTrue !== false) {
  console.log("setting color mode");
  colorMode = colorModeTrue;
  console.log(colorModeTrue);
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
  console.log(localStorage.getItem("colorMode"));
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
  document.querySelectorAll(".helpPannel").forEach((helpPannel) => {
    helpPannel.style.display = "none";
  });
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
async function loadClassroomStats(userId) {
  const { data: courseArray, error } = await supabase
    .from("classrooms")
    .select("*");
  if (error) {
    console.error("Error downloading classroom data");
    return;
  }
  courses = [];
  courseArray.forEach((course) => {
    if (
      course.administrators.some((administrator) => administrator.id === userId)
    ) {
      courses.push(course);
    }
  });
}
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
    document.getElementById("cardsViewTitle").innerHTML =
      `Welcome ${userProfile.username}`;
  }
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
  await loadUserStats(data.user.id);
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
    await loadClassroomStats(session.user.id);
    resolveReady();
    loadClassroomCards();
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
function loadClassroomCards() {
  document.getElementById("classroomsCardsContainer").innerHTML = "";
  console.log(courses);
  courses.forEach((course) => {
    const card = document.createElement("span");
    card.classList = "howworkcard";
    card.style.flex = "25%";
    card.style.maxWidth = "25%";
    const cardTitle = document.createElement("h2");
    cardTitle.innerHTML = `${course.title}`;
    cardTitle.classList = "amc10subtitle ittyBitty";
    card.appendChild(cardTitle);
    document.getElementById("classroomsCardsContainer").appendChild(card);
    const cardDetails = document.createElement("span");
    cardDetails.style.display = "flex";
    cardDetails.style.flexDirection = "row";
    cardDetails.style.justifyContent = "space-between";
    cardDetails.style.marginTop = "0px";
    cardDetails.style.marginBottom = "0px";
    cardDetails.innerHTML = `<p class="par">${course.students.length} students</p>
    <p class="par">${getAverageCompletion(course.students)}% Assignment Completion</p>`;
    card.appendChild(cardDetails);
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
  });
}
function getAverageCompletion(students) {
  let sum = 0;
  students.forEach((student) => {
    sum += student.completion;
  });
  console.log((sum * 100) / students.length);
  if (students.length == 0) {
    return 0;
  } else {
    return (sum * 100) / students.length;
  }
}
function showDashboardView(course) {
  console.log(course.tags);
  document.getElementById("cardsView").style.display = "none";
  document.getElementById("dashboardView").style.display = "block";
  document.getElementById("dashboardTitle").innerHTML = course.title;
  document.getElementById("dashboardTagsContainer").innerHTML = "";
  course.tags.forEach((tag) => {
    const tagSpan = document.createElement("span");
    tagSpan.classList = "saintly-tag";
    tagSpan.innerHTML = tag;
    document.getElementById("dashboardTagsContainer").appendChild(tagSpan);
  });
  document.getElementById("dashboardDetails").innerHTML =
    `${course.students.length} students • ${getAverageCompletion(course.students)}% Average Completion • ${getUpcomingAssignments(course.assignments).length} Upcoming Assignments`;
  document.getElementById("dashboardDescription").innerHTML =
    course.description;
  document.getElementById("joinCodeDisplay").innerHTML =
    "Join Code: " + course.join_code;
  loadAssignmentsDisplay(course.assignments);
  loadStudentsDisplay(course.students);
}
function getUpcomingAssignments(assignments) {
  const upcomingAssignments = [];
  assignments.forEach((assignment) => {
    if (assignment.dueDate >= new Date().toISOString().split("T")[0]) {
      upcomingAssignments.push(assignment);
    }
  });
  return upcomingAssignments;
}
function loadAssignmentsDisplay(assignments) {
  const upcomingAssignments = getUpcomingAssignments(assignments);
  document.getElementById("dashboardAssignmentsGrid").innerHTML = "";
  if (upcomingAssignments.length == 0) {
    document.getElementById("dashboardAssignmentsGrid").innerHTML =
      `<p class="par" style="grid-column: 1/10; text-align: center;margin-top: 50px; color: var(--text-variant-light); font-size: 30px">No Upcoming Assignments`;
  } else {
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
      .getElementById("dashboardAssignmentsGrid")
      .appendChild(dashboardAssignmentTitles);
    document
      .getElementById("dashboardAssignmentsGrid")
      .appendChild(dashboardAssignmentCompletion);
    document
      .getElementById("dashboardAssignmentsGrid")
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
    });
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
function loadStudentsDisplay(students) {
  document.getElementById("studentsContainer").innerHTML = "";
  students.forEach((student) => {
    if (student.tags.length > 0) {
      const studentCard = document.createElement("div");
      studentCard.style.cssText = `display: grid; grid-template-columns: repeat(15, 1fr); width: fit-content grid-template-rows: repeat(3, 1fr);column-gap: 20px; `;
      const icon = document.createElement("span");
      icon.classList = "material-symbols-outlined";
      ((icon.style.cssText =
        "grid-column: 1/2; grid-row: 1/4; font-size: 50px; color: var(--text-color) !important;"),
        (icon.innerHTML = "account_circle"));
      studentCard.appendChild(icon);
      const studentName = document.createElement("span");
      studentName.style.cssText =
        "grid-column: 2/5; grid-row: 1/2; font-size: 20px; color: var(--text-color); font-weight: 400; text-wrap: nowrap; text-justify: left; ";
      studentName.innerHTML = student.name;
      studentCard.appendChild(studentName);
      const studentDescription = document.createElement("span");
      studentDescription.style.cssText =
        "grid-column: 2/15; grid-row: 2/3; font-size: 15px; color: var(--text-variant-light); font-weight: 300; text-wrap: nowrap; text-justify: left";
      studentDescription.innerHTML = `${student.completion}% Completion • ${student.accuracy}% Accuracy`;
      studentCard.appendChild(studentDescription);
      const studentTags = document.createElement("span");
      studentTags.style.cssText =
        "grid-column: 2/15; grid-row: 3/4; display: flex; flex-direction: row; gap: 5px; align-content: left";
      student.tags.forEach((tag) => {
        const tagSpan = document.createElement("span");
        tagSpan.classList = "saintly-tagOrange";
        tagSpan.innerHTML = tag;
        studentTags.appendChild(tagSpan);
        tagSpan.style.padding = "1px 7px";
        tagSpan.style.fontSize = "12px";
      });
      studentCard.appendChild(studentTags);
      document.getElementById("studentsContainer").appendChild(studentCard);
    } else {
      const studentCard = document.createElement("div");
      studentCard.style.cssText = `display: grid; grid-template-columns: repeat(15, 1fr); width: fit-content grid-template-rows: repeat(3, 1fr);column-gap: 20px; `;
      const icon = document.createElement("span");
      icon.classList = "material-symbols-outlined";
      ((icon.style.cssText =
        "grid-column: 1/2; grid-row: 1/4; font-size: 50px; color: var(--text-color) !important;"),
        (icon.innerHTML = "account_circle"));
      studentCard.appendChild(icon);
      const studentName = document.createElement("span");
      studentName.style.cssText =
        "grid-column: 2/5; grid-row: 1/2; font-size: 20px; color: var(--text-color); font-weight: 400; text-wrap: nowrap; text-justify: left; ";
      studentName.innerHTML = student.name;
      studentCard.appendChild(studentName);
      const studentDescription = document.createElement("span");
      studentDescription.style.cssText =
        "grid-column: 2/15; grid-row: 2/3; font-size: 15px; color: var(--text-variant-light); font-weight: 300; text-wrap: nowrap; text-justify: left";
      studentDescription.innerHTML = `${student.completion}% Completion • ${student.accuracy}% Accuracy`;
      studentCard.appendChild(studentDescription);
      const studentTags = document.createElement("span");
      studentTags.style.cssText =
        "grid-column: 2/15; grid-row: 3/4; display: flex; flex-direction: row; gap: 5px; align-content: left";
      student.tags.forEach((tag) => {
        const tagSpan = document.createElement("span");
        tagSpan.classList = "saintly-tagOrange";
        tagSpan.innerHTML = tag;
        studentTags.appendChild(tagSpan);
      });
      studentCard.appendChild(studentTags);
      document.getElementById("studentsContainer").appendChild(studentCard);
    }
  });
  if (students.length === 0) {
    document.getElementById("studentsContainer").innerHTML =
      `<p class="par" style="grid-column: 1/10; text-align: center;margin-top: 50px; color: var(--text-variant-light); font-size: 30px">No Students`;
  }
  if (students.some((student) => student.tags.includes("pending"))) {
    document.getElementById("warning").style.display = "inline-block";
  }
}
let resolveReady;
const ready = new Promise((r) => (resolveReady = r));
function newAssignment(id) {
  console.log("new assignment view");
  showView("newAssignment");
  const course = courses.find((c) => String(c.id) === id);
  if (!course) return go("/");
  createAssignmentView(course);
}
function analyticsView(id) {
  showView("dashboard");

  ready.then(() => {
    const course = courses.find((c) => String(c.id) === id);
    if (!course) return go("/");

    document.getElementById("dashboardTitle").innerHTML = course.title;
    document.getElementById("dashboardTagsContainer").innerHTML = "";
    (course.tags || []).forEach((tag) => {
      const s = document.createElement("span");
      s.className = "saintly-tag";
      s.textContent = tag;
      document.getElementById("dashboardTagsContainer").appendChild(s);
    });

    document.getElementById("dashboardDetails").innerHTML =
      `${course.students.length} students • ${getAverageCompletion(course.students)}% Average Completion • ${getUpcomingAssignments(course.assignments).length} Upcoming Assignments`;

    document.getElementById("dashboardDescription").innerHTML =
      course.description;
    document.getElementById("joinCodeDisplay").innerHTML =
      "Join Code: " + course.join_code;

    loadAssignmentsDisplay(course.assignments);
    loadStudentsDisplay(course.students);
    document
      .getElementById("createAssignment")
      .addEventListener("click", function () {
        go("/newAssignment/" + course.id);
      });
  });
}
function cardsView() {
  showView("cards");
  ready.then(loadClassroomCards);
}
function showView(name) {
  document.getElementById("cardsView").style.display =
    name === "cards" ? "block" : "none";
  document.getElementById("dashboardView").style.display =
    name === "dashboard" ? "block" : "none";
  document.getElementById("newAssignmentView").style.display =
    name === "newAssignment" ? "block" : "none";
}
render();
let assignmentData = [];
function createAssignmentView(course) {
  assignmentData = [];
  assignmentData.questions = [];
  document
    .getElementById("assignmentTitleInput")
    .addEventListener("input", function () {
      document.getElementById("assignmentTitlePreview").innerHTML = this.value;
      assignmentData.title = this.value;
      if (this.value.trim() === "") {
        this.style.borderColor = "red";
        this.placeholder = "Title cannot be empty";
        this.style.placeholderColor = "red !important";
      }
    });
  document.getElementById("assignmentDescriptionPreview").innerHTML = "";
  document
    .getElementById("assignmentDescriptionInput")
    .addEventListener("input", function () {
      document.getElementById("assignmentDescriptionPreview").innerHTML =
        this.value;
      assignmentData.description = this.value;
    });
  document
    .getElementById("assignmentDueDateInput")
    .addEventListener("input", function () {
      const dueDate = this.value ? new Date(`${this.value}T00:00:00`) : null;
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const daysLeft = dueDate
        ? Math.round((dueDate - today) / (24 * 60 * 60 * 1000))
        : "##";
      if (!this.value || !dueDate || Number.isNaN(dueDate.getTime())) {
        this.style.borderColor = "red";
        document.getElementById("dateError").innerHTML =
          "Please enter a complete due date";
      } else if (dueDate < today) {
        this.style.borderColor = "red";
        document.getElementById("dateError").innerHTML =
          "Due date cannot be in the past";
      } else {
        this.style.borderColor = "";
        document.getElementById("dateError").innerHTML = "";
        document.getElementById("assignmentDetailsPreview").innerHTML =
          `XX% Complete • Due: ${dateToPlainText(this.value)} • ${daysLeft} Days Left • %% Accuracy`;
      }
      assignmentData.dueDate = this.value;
    });
  document
    .getElementById("formatOptionsAssignment")
    .querySelectorAll(".option")
    .forEach((option) => {
      option.addEventListener("click", function () {
        toggleAssignmentFormat(option.querySelector(".par").innerHTML);
        document
          .getElementById("formatOptionsAssignment")
          .querySelectorAll(".option")
          .forEach((opt) => {
            opt.querySelector(".material-symbols-rounded").textContent =
              "radio_button_unchecked";
            opt.querySelector(".material-symbols-rounded").style.color =
              "var(--text-color)";
          });
        option.querySelector(".material-symbols-rounded").textContent =
          "radio_button_checked";
        option.querySelector(".material-symbols-rounded").style.color =
          "var(--primary-color)";
        assignmentData.format = option.querySelector(".par").textContent;
      });
    });
  assignmentData.format = "Article";
  document.getElementById("articleTextPreview").innerHTML = "";
  document
    .getElementById("assignmentArticleInput")
    .addEventListener("input", function () {
      document.getElementById("articleTextPreview").innerHTML =
        DOMPurify.sanitize(marked.parse(this.value));
      assignmentData.articleText = document.getElementById(
        "assignmentArticleInput",
      ).value;
    });
  assignmentData.completionCriteria = "Read Through";
  toggleCompletionCriteria(assignmentData.completionCriteria);
}
function dateToPlainText(dateString) {
  const [year, month, day] = dateString.split("-");
  return `${month}/${day}/${year}`;
}
function toggleAssignmentFormat(format) {
  if (format == "Article") {
    document.getElementById("articleAssignmentInput").style.display = "block";
    document.getElementById("assignmentQuestionInput").style.display = "none";
    document.getElementById("articleTextPreview").style.display = "block";
  } else {
    document.getElementById("articleAssignmentInput").style.display = "none";
    document.getElementById("assignmentQuestionInput").style.display = "block";
    document.getElementById("articleTextPreview").style.display = "none";
  }
}
function toggleCompletionCriteria(completionCriteria) {
  if (assignmentData.format === "Article") {
    if (completionCriteria === "Read Through") {
      document.getElementById("assignmentQuestionInput").style.display = "none";
      document.getElementById("completionCriteriaDisplay").innerHTML =
        "To Complete: Read Through";
    } else if (completionCriteria == "Problem Set Completion") {
      document.getElementById("assignmentQuestionInput").style.display =
        "block";
      document
        .getElementById("shuffleQuestions")
        .querySelectorAll(".option")
        .forEach((option) => {
          option.addEventListener("click", function () {
            document
              .getElementById("shuffleQuestions")
              .querySelectorAll(".option")
              .forEach((opt) => {
                opt.querySelector(".material-symbols-rounded").innerHTML =
                  "radio_button_unchecked";
                opt.querySelector(".material-symbols-rounded").style.color =
                  "var(--text-color)";
              });
            option.querySelector(".material-symbols-rounded").innerHTML =
              "radio_button_checked";
            option.querySelector(".material-symbols-rounded").style.color =
              "var(--primary-color)";
          });
          if (option.querySelector(".par").innerHTML == "Yes") {
            assignmentData.shuffleQuestions = true;
          } else {
            assignmentData.shuffleQuestions = false;
          }
        });
      document
        .getElementById("articleHowManyQuestions")
        .addEventListener("input", function () {
          assignmentData.questionCount = this.value;
        });
      document
        .getElementById("articleMinimumAccuracy")
        .addEventListener("input", function () {
          assignmentData.minAccuracy = this.value;
        });
      drawQuestionCards();
    }
  }
}
document
  .getElementById("completionCriteria")
  .querySelectorAll(".option")
  .forEach((option) => {
    const criterionText = option.querySelector(".par").textContent;

    option.addEventListener("click", function () {
      document
        .getElementById("completionCriteria")
        .querySelectorAll(".option")
        .forEach((opt) => {
          opt.querySelector(".material-symbols-rounded").textContent =
            "radio_button_unchecked";
          opt.querySelector(".material-symbols-rounded").style.color =
            "var(--text-color)";
        });
      option.querySelector(".material-symbols-rounded").textContent =
        "radio_button_checked";
      option.querySelector(".material-symbols-rounded").style.color =
        "var(--primary-color)";

      assignmentData.completionCriteria = criterionText;
      toggleCompletionCriteria(criterionText);
    });
  });
function drawQuestionCards() {
  assignmentData.questions.forEach((question) => {
    const questionCard = document.createElement("span");
    questionCard.classList = "howworkcard";
    questionCard.style.flex = "1";
    questionCard.innerHTML = `<h3 class="amc10subtitle ittyBitty">${question.title}</h3>
    <p class="par">${question.text}</p>`;
    document.getElementById("articleQuestionsSet").appendChild(questionCard);
    if (window.MathJax) {
      MathJax.typesetPromise([questionCard.querySelector(".par")]).catch(
        () => {},
      );
    }
  });
  const addQuestionCard = document.createElement("span");
  addQuestionCard.classList = "howworkcard";
  addQuestionCard.innerHTML = `<span class="material-symbols-rounded" style="color: var(--text-variant-light); font-size: 50px; flex: 1;">add_circle</span>`;
  document.getElementById("articleQuestionsSet").appendChild(addQuestionCard);
  addQuestionCard.addEventListener("click", function () {
    document.getElementById("addQuestionPannel").style.display = "block";
    overlay.style.display = "block";
  });
}
