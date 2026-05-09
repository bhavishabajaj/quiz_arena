console.log("JS LOADED");

/* ===============================
   🔽 DROPDOWN FIX
================================ */
function toggleDropdown() {
  const dropdown = document.getElementById("profileDropdown");
  dropdown.classList.toggle("open");
}

/* close when clicking outside */
document.addEventListener("click", function (e) {
  const wrap = document.getElementById("profileWrap");
  if (wrap && !wrap.contains(e.target)) {
    document.getElementById("profileDropdown").classList.remove("open");
  }
});

/* ===============================
   🔄 TAB SWITCH
================================ */
function switchTab(tab) {
  document.getElementById("panel-login").style.display =
    tab === "login" ? "block" : "none";
  document.getElementById("panel-signup").style.display =
    tab === "signup" ? "block" : "none";
}

/* ===============================
   👁 PASSWORD TOGGLE
================================ */
function togglePw(id, eye) {
  const input = document.getElementById(id);

  if (input.type === "password") {
    input.type = "text";
    eye.textContent = "🙈";
  } else {
    input.type = "password";
    eye.textContent = "👁";
  }
}

/* ===============================
   🔐 LOGIN
================================ */
async function handleLogin() {
  const email = document.getElementById("login-email").value;
  const password = document.getElementById("login-password").value;

  try {
    const res = await fetch("http://localhost:3000/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    });

    const data = await res.json();

    if (data.token) {
      localStorage.setItem("token", data.token);
      alert("Login successful ✅");
      window.location.href = "home.html";
    } else {
      alert(data.message || "Login failed ❌");
    }
  } catch (err) {
    alert("Server error ❌");
  }
}

/* ===============================
   📝 SIGNUP
================================ */
async function handleSignup() {
  const username = document.getElementById("signup-username").value;
  const email = document.getElementById("signup-email").value;
  const password = document.getElementById("signup-password").value;

  try {
    const res = await fetch("http://localhost:3000/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, email, password })
    });

    const data = await res.json();

    if (res.status === 200) {
      alert("Signup successful 🎉");
      switchTab("login");
    } else {
      alert(data.message);
    }
  } catch (err) {
    alert("Server error ❌");
  }
}

/* ===============================
   🧠 LOAD PROFILE
================================ */
async function loadProfile() {
  const token = localStorage.getItem("token");

  if (!token) {
    window.location.href = "index.html";
    return;
  }

  try {
    const res = await fetch("http://localhost:3000/api/auth/profile", {
      headers: { Authorization: `Bearer ${token}` }
    });

    const data = await res.json();
    const user = data.user;

    if (document.getElementById("dropName")) {
      document.getElementById("dropName").innerText = user.username;
    }

    if (user.profilePic) {
      const imageUrl = "http://localhost:3000" + user.profilePic;

      const img = document.getElementById("avatarImg");
      const dropImg = document.getElementById("dropAvatarImg");

      if (img) {
        img.src = imageUrl;
        img.style.display = "block";
      }

      if (dropImg) {
        dropImg.src = imageUrl;
        dropImg.style.display = "block";
      }

      const initials = document.getElementById("avatarInitials");
      const dropInitials = document.getElementById("dropInitials");

      if (initials) initials.style.display = "none";
      if (dropInitials) dropInitials.style.display = "none";
    }
  } catch (err) {
    console.error("Profile load error:", err);
  }
}

/* ===============================
   📸 UPLOAD PHOTO (🔥 FIXED)
================================ */
async function handlePhoto(event) {
  const file = event.target.files[0];
  if (!file) return;

  console.log("Uploading file:", file);

  const formData = new FormData();

  // ✅🔥 MAIN FIX HERE
  formData.append("profilePic", file);

  const token = localStorage.getItem("token");

  try {
    const res = await fetch("http://localhost:3000/api/auth/upload", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`
      },
      body: formData
    });

    const data = await res.json();
    console.log("Upload response:", data);

    if (!res.ok) {
      alert(data.error || "Upload failed ❌");
      return;
    }

    if (data.imageUrl) {
      const imageUrl = "http://localhost:3000" + data.imageUrl;
      localStorage.setItem("profilePic", imageUrl);

      const img = document.getElementById("avatarImg");
      const dropImg = document.getElementById("dropAvatarImg");

      if (img) {
        img.src = imageUrl + "?t=" + new Date().getTime();
        img.style.display = "block";
      }

      if (dropImg) {
        dropImg.src = imageUrl + "?t=" + new Date().getTime();
        dropImg.style.display = "block";
      }

      document.getElementById("avatarInitials").style.display = "none";
      document.getElementById("dropInitials").style.display = "none";

      alert("Profile picture updated ✅");
    }
  } catch (err) {
    console.error("Upload error:", err);
    alert("Upload error ❌");
  }
}

/* ===============================
   🚪 LOGOUT
================================ */
function logout() {
  localStorage.removeItem("token");
  window.location.href = "index.html";
}

/* ===============================
   🚀 ON LOAD
================================ */
window.onload = function () {
  loadProfile();

  const input = document.getElementById("photo-input");
  if (input) {
    input.addEventListener("change", handlePhoto);
  }
};