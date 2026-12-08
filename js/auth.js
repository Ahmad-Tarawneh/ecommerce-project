// Lab 5 — Part B: show login state in the shared navbar, log out, protect checkout.

async function updateNavForAuth() {
  const { data: { user } } = await supabaseC.auth.getUser();
  const navSlot = document.getElementById("auth-nav-slot");
  if (!navSlot) return;
  if (user) {
    navSlot.innerHTML = `<span class="nav-user">Hi, ${escapeHTML(user.email)}</span>
      <a href="#" id="logout-link">Log out</a>`;
    document.getElementById("logout-link").addEventListener("click", e => {
      e.preventDefault();
      logout();
    });
  } else {
    navSlot.innerHTML = `<a href="login.html">Login</a> <a href="register.html">Register</a>`;
  }
}

async function logout() {
  await supabaseC.auth.signOut();
  window.location.href = "index.html";
}

// Authentication gate: call at the top of checkout's script.
async function requireLogin() {
  const { data: { user } } = await supabaseC.auth.getUser();
  if (!user) window.location.href = "login.html?redirect=" + encodeURIComponent(location.pathname.split("/").pop());
  return user;
}

document.addEventListener("DOMContentLoaded", updateNavForAuth);
