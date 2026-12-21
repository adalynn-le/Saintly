console.log("Running join.js script");
const toggleBrightness = document.getElementById("brightness");
let colorMode = "light";
let colorModeTrue = localStorage.getItem("colorMode");
console.log(colorModeTrue);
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
  console.log("Loading Classroom Stats");
  const { data: courseArray, error } = await supabase
    .from("classrooms")
    .select("*");
  if (error) {
    console.error("Error downloading classroom data");
    return;
  }
  courses = [];
  courseArray.forEach((course) => {
    courses.push(course);
  });
  console.log(courses);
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
document.getElementById("error").innerHTML = "";
document.getElementById("checkJoinCode").addEventListener("click", function () {
  let joinCourseIndex = courses.findIndex(
    (course) => course.join_code == document.getElementById("joinCode").value,
  );
  if (joinCourseIndex == -1) {
    document.getElementById("error").innerHTML =
      "Invalid Join Code, Please Try Again";
  } else {
    document.getElementById("error").innerHTML = "";
    showConfirmationPannel(courses[joinCourseIndex]);
  }
});
function showConfirmationPannel(course) {
  document.getElementById("confirmationDisplay").style.display = "flex";
  document.getElementById("joinCodeDisplay").style.display = "none";
  document.getElementById("confirmationDisplayTitle").innerHTML = course.title;
  document.getElementById("confirmationDisplayAdmin").innerHTML =
    `<p class="par">Administrators:</p>`;
  course.administrators.forEach((administrator) => {
    const adminDesc = document.createElement("p");
    adminDesc.classList = "par";
    adminDesc.innerHTML = administrator.name;
    document.getElementById("confirmationDisplayAdmin").appendChild(adminDesc);
  });
  document.getElementById("tagContainer").innerHTML = "";
  course.tags.forEach((tag) => {
    const tagSpan = document.createElement("span");
    tagSpan.classList = "saintly-tag";
    tagSpan.innerHTML = tag;
    document.getElementById("tagContainer").appendChild(tagSpan);
  });
  document
    .getElementById("joinThisClassroom")
    .addEventListener("click", async function () {
      if (document.getElementById("displayNameClassroom").value == "") {
        document.getElementById("error").innerHTML =
          "Please enter a display name";
      } else {
        if (
          course.students.findIndex(
            (student) =>
              student.name ===
              document.getElementById("displayNameClassroom").value,
          ) !== -1
        ) {
          document.getElementById("error").innerHTML = "Display Name Taken";
        } else {
          const {
            data: { session },
            error: sessionError,
          } = await supabase.auth.getSession();

          if (session && !sessionError) {
            if (
              course.students.findIndex(
                (student) => student.id == session.user.id,
              ) !== -1
            ) {
              document.getElementById("error").innerHTML =
                "Already Enrolled in This Classroom";
            } else {
              if (course.joinSetting == `Join Code Only`) {
                const { data, error } = await supabase.rpc(
                  "append_student_to_classroom",
                  {
                    row_id: course.id,
                    new_student: {
                      name: document.getElementById("displayNameClassroom")
                        .value,
                      id: session.user.id,
                      accuracy: 0,
                      completion: 0,
                      tags: [],
                    },
                  },
                );
                if (error) {
                  console.error(error);
                }
                document.getElementById("confirmationDisplay").style.display =
                  "none";
                document.getElementById("finalDisplay").style.display = "flex";
                document.getElementById("error").innerHTML = "";
              } else {
                const { data, error } = await supabase.rpc(
                  "append_student_to_classroom",
                  {
                    row_id: course.id,
                    new_student: {
                      name: document.getElementById("displayNameClassroom")
                        .value,
                      id: session.user.id,
                      accuracy: 0,
                      completion: 0,
                      tags: ["pending"],
                    },
                  },
                );
                if (error) {
                  console.error(error);
                }
                upsertStudentJoinData(course);
                document.getElementById("confirmationDisplay").style.display =
                  "none";
                document.getElementById("finalDisplay").style.display = "flex";
                document.getElementById("error").innerHTML = "";
                document.getElementById("joinMessage").innerHTML =
                  "Your request to join this classroom has been submitted. Please wait for your administrator to approve this request.";
              }
            }
          }
        }
      }
    });
}
async function upsertStudentJoinData(course) {
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session) return { ok: false, reason: "not signed in" };
  console.log(course.id);
  const { data, error } = await supabase.rpc("add_course_to_user_fixed", {
    user_id: session.user.id,
    course_id: course.id,
  });

  if (error) {
    console.error(
      "add_course_to_user_fixed:",
      error.code,
      error.message,
      error.details,
      error.hint,
    );
    return { ok: false, error };
  }
  if (data) {
    console.log(data);
  }
  return { ok: true };
}
