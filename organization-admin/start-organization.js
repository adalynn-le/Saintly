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

    // 1. Check what the system preference is, or if it's already set
    if (!root.style.colorScheme) {
      // If it's not set yet, match the user's system preferences
      const prefersDark = window.matchMedia(
        "(prefers-color-scheme: dark)",
      ).matches;
      root.style.colorScheme = prefersDark ? "dark" : "light";
    }

    colorMode = root.style.colorScheme;

    // 2. Add the correct matching class right away so the logos render correctly!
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
  // 3. Pull their ELO data out of the database (Step 2 below)
  await loadUserStats(data.user.id);

  // Reset button state
  loginBtn.disabled = false;
});
const logoutBtn = document.getElementById("btn-logout");

logoutBtn.addEventListener("click", async () => {
  document.getElementById("login").style.display = "block";
  // 1. Call Supabase to clear the secure cloud session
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

  // 2. Insert their CURRENT ELO ratings into your 'profiles' table
  if (password === passwordCheck) {
    // 1. Create the user credentials using your existing supabase client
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

  // A. Check if a secure user session actually exists
  if (session && (event === "SIGNED_IN" || event === "INITIAL_SESSION")) {
    for (const stage of document.getElementById("onboardingModal").children) {
      stage.classList.add("hidden");
    }
    document
      .getElementById("onboardingModal")
      .children[1].classList.remove("hidden");
    console.log(
      "Secure adaptive practice session discovered for:",
      session.user.email,
    );

    // Toggle UI display blocks safely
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
    for (const stage of document.getElementById("onboardingModal").children) {
      stage.classList.add("hidden");
    }
    document
      .getElementById("onboardingModal")
      .children[0].classList.remove("hidden");
    document.getElementById("next").style.display = "none";
    document.getElementById("back").style.display = "none";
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
let format = [];
document.getElementById("next").addEventListener("click", function () {
  document.getElementById("onboardingModalError").innerHTML = "";
  const stages = document.getElementById("onboardingModal").children;
  const currentStage = Array.from(stages).findIndex(
    (stage) => !stage.classList.contains("hidden"),
  );
  if (
    currentStage === 1 &&
    document.getElementById("classroomTitle").value === ""
  ) {
    document.getElementById("onboardingModalError").innerHTML =
      "Please Enter a Title";
  } else if (
    currentStage == 1 &&
    document.getElementById("classroomName").value === ""
  ) {
    document.getElementById("onboardingModalError").innerHTML =
      "Please Enter a Display Name";
  } else if (currentStage === 2 && format.length == 0) {
    document.getElementById("onboardingModalError").innerHTML =
      "Please Enter a Classroom Format";
  } else if (currentStage === 3 && joinSetting == "") {
    document.getElementById("onboardingModalError").innerHTML =
      "Please select a join setting";
  } else if (currentStage == 3 && journalSetting == "") {
    document.getElementById("onboardingModalError").innerHTML =
      "Please select a journal setting";
  } else if (currentStage !== -1 && currentStage < stages.length - 1) {
    stages[currentStage].classList.add("hidden");
    stages[currentStage + 1].classList.remove("hidden");
    if (currentStage + 1 == stages.length - 2) {
      document.getElementById("next").style.display = "none";
      document.getElementById("submit").style.display = "block";
    } else {
      document.getElementById("next").style.display = "block";
      document.getElementById("submit").style.display = "none";
      document.getElementById("back").style.display = "block";
    }
  }
});
document.getElementById("back").addEventListener("click", function () {
  document.getElementById("onboardingModalError").innerHTML = "";

  const stages = document.getElementById("onboardingModal").children;
  const currentStage = Array.from(stages).findIndex(
    (stage) => !stage.classList.contains("hidden"),
  );

  document.getElementById("submit").style.display = "none";
  if (
    currentStage !== -1 &&
    currentStage > 1 &&
    currentStage < stages.length - 1
  ) {
    stages[currentStage].classList.add("hidden");
    stages[currentStage - 1].classList.remove("hidden");
    if (currentStage - 1 == 1) {
      document.getElementById("back").style.display = "none";
    } else {
      document.getElementById("back").style.display = "block";
      document.getElementById("next").style.display = "block";
    }
  }
});
const uses = [];
document
  .getElementById("useOptions")
  .querySelectorAll(".option")
  .forEach((option) => {
    const icon = option.querySelector(".onboardingModalIcon");
    option.addEventListener("click", function () {
      if (icon.innerHTML == "check_box_outline_blank") {
        icon.innerHTML = "check_box";
        icon.style.color = "var(--primary-color)";
        icon.classList.add(".fill");
        uses.push(option.querySelector(".par").innerHTML);
      } else if (icon.innerHTML == "check_box") {
        icon.innerHTML = "check_box_outline_blank";
        icon.style.color = "var(--text-variant)";
        icon.classList.remove(".fill");
        const index = use.indexOf(option.querySelector(".par").innerHTML);
        uses.splice(index, 1);
      }
    });
  });
document
  .getElementById("format")
  .querySelectorAll(".saintly-tag")
  .forEach((tag) => {
    tag.addEventListener("click", function () {
      console.log("clicked");
      if (tag.classList.contains("saintly-tagOrange")) {
        tag.classList.remove("saintly-tagOrange");
        const index = format.indexOf(tag.innerHTML);
        format.splice(index, 1);
      } else {
        tag.classList.add("saintly-tagOrange");
        format.push(tag.innerHTML);
      }
      if (format.indexOf("Other") !== -1) {
        document.getElementById("other").style.display = "block";
      } else {
        document.getElementById("other").style.display = "none";
      }
    });
  });
document.getElementById("otherFormat").addEventListener("input", (event) => {
  format = [];
  document
    .getElementById("format")
    .querySelectorAll(".saintly-tag")
    .forEach((tag) => {
      if (
        tag.classList.contains("saintly-tagOrange") &&
        tag.innerHTML !== "Other"
      ) {
        format.push(tag.innerHTML);
      }
    });
  const items = event.target.value.split(", ");
  format.push(...items);
});
let joinSetting = "";
document
  .getElementById("joinSetting")
  .querySelectorAll(".option")
  .forEach((option) => {
    option.addEventListener("click", function () {
      document
        .getElementById("joinSetting")
        .querySelectorAll(".onboardingModalIcon")
        .forEach((icon) => {
          icon.innerHTML = "radio_button_unchecked";
          icon.style.color = "var(--text-variant)";
        });
      option.querySelector(".onboardingModalIcon").innerHTML =
        "radio_button_checked";
      option.querySelector(".onboardingModalIcon").style.color =
        "var(--primary-color)";
      joinSetting = option.querySelector(".par").innerHTML;
    });
  });
let journalSetting = "";
document
  .getElementById("journalSetting")
  .querySelectorAll(".option")
  .forEach((option) => {
    option.addEventListener("click", function () {
      document
        .getElementById("journalSetting")
        .querySelectorAll(".onboardingModalIcon")
        .forEach((icon) => {
          icon.innerHTML = "radio_button_unchecked";
          icon.style.color = "var(--text-variant)";
        });
      option.querySelector(".onboardingModalIcon").innerHTML =
        "radio_button_checked";
      option.querySelector(".onboardingModalIcon").style.color =
        "var(--primary-color)";
      journalSetting = option.querySelector(".par").innerHTML;
    });
  });
document.getElementById("submit").addEventListener("click", async function () {
  document.getElementById("onboardingModalError").innerHTML = "";
  const stages = document.getElementById("onboardingModal").children;
  const currentStage = Array.from(stages).findIndex(
    (stage) => !stage.classList.contains("hidden"),
  );
  if (currentStage === 3 && joinSetting == "") {
    document.getElementById("onboardingModalError").innerHTML =
      "Please select a join setting";
  } else if (currentStage == 3 && journalSetting == "") {
    document.getElementById("onboardingModalError").innerHTML =
      "Please select a journal setting";
  } else {
    const {
      data: { session },
      error: sessionError,
    } = await supabase.auth.getSession();
    if (session && !sessionError) {
      const userId = session.user.id;
      let payload = createPayload(userId);
      if ((await createClassroom(supabase, payload)) == "23505") {
        const maxAttempts = 5;
        for (let attempts = 1; attempts <= maxAttempts; attempts++) {
          payload = createPayload(userId);
          if ((await createClassroom(supabase, payload)) !== "23505") {
            break;
          }
        }
      }
      stages[currentStage].classList.add("hidden");
      stages[currentStage + 1].classList.remove("hidden");
      document.getElementById("joinCode").innerHTML = payload.joinCode;
      document.getElementById("back").style.display = "none";
      document.getElementById("next").style.display = "none";
      document.getElementById("submit").style.display = "none";
      document.getElementById("classroomDashboard").style.display = "block";
    }
  }
});
function createPayload(userId) {
  return {
    administrators: [
      {
        id: userId,
        name: document.getElementById("classroomName").value,
      },
    ],
    tags: format,
    joinSetting: joinSetting,
    journalSetting: journalSetting,
    joinCode: generateJoinCode(),
  };
}
async function createClassroom(supabase, payload) {
  const { data, error } = await supabase
    .from("classrooms")
    .insert({
      administrators: payload.administrators,
      tags: payload.tags,
      joinSetting: payload.joinSetting,
      journalSetting: payload.journalSetting,
      joinCode: payload.joinCode,
    })
    .select()
    .single();
  if (!error) {
    console.log(data);
  }
  if (error) {
    console.log(error.code);
    return error.code;
  } else {
    return "Success!";
  }
}
function generateJoinCode(length = 6) {
  const chars = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  const randomValues = new Uint32Array(length);
  crypto.getRandomValues(randomValues);

  let code = "";
  for (let i = 0; i < length; i++) {
    code += chars[randomValues[i] % chars.length];
  }
  return code;
}
