
const db = window.supabaseClient;

let suppliers = [];
let currentUser = null;
let currentRole = null;

function showLogin() {
  document.getElementById("loginScreen").hidden = false;
  document.getElementById("appShell").hidden = true;
}

function showApp() {
  document.getElementById("loginScreen").hidden = true;
  document.getElementById("appShell").hidden = false;
}

async function initializeSupplierManager() {
  if (!db) {
    alert("Configuration Supabase introuvable.");
    return;
  }

  const { data, error } = await db.auth.getSession();

  if (error) {
    console.error(error);
    showLogin();
    return;
  }

  if (data.session) {
    currentUser = data.session.user;
    await loadProfile();
  } else {
    showLogin();
  }
}

async function login(event) {
  event.preventDefault();

  const email = document.getElementById("loginEmail").value.trim();
  const password = document.getElementById("loginPassword").value;
  const message = document.getElementById("loginError");

  message.textContent = "Connexion en cours...";

  const { data, error } = await db.auth.signInWithPassword({
    email,
    password
  });

  if (error) {
    message.textContent = "Identifiants incorrects ou erreur de connexion.";
    return;
  }

  currentUser = data.user;
  await loadProfile();
}

async function loadProfile() {
  const { data, error } = await db
    .from("profiles")
    .select("full_name, role, active")
    .eq("id", currentUser.id)
    .single();

  if (error || !data || !data.active) {
    await db.auth.signOut();
    currentUser = null;
    currentRole = null;
    showLogin();
    document.getElementById("loginError").textContent =
      "Profil indisponible ou compte désactivé.";
    return;
  }

  currentRole = data.role;
  showApp();
  await loadSuppliers();
}

async function logout() {
  await db.auth.signOut();
  currentUser = null;
  currentRole = null;
  suppliers = [];
  showLogin();
}

async function loadSuppliers() {
  const { data, error } = await db
    .from("suppliers")
    .select("*")
    .order("name");

  if (error) {
    console.error("Erreur fournisseurs :", error.message);
    return;
  }

  suppliers = data || [];
  renderSuppliers();
}

async function addSupplier() {
  const allowedRoles = [
    "admin",
    "daf",
    "procurement_manager",
    "procurement_assistant"
  ];

  if (!currentUser || !allowedRoles.includes(currentRole)) {
    alert("Tu n'as pas l'autorisation d'ajouter un fournisseur.");
    return;
  }

  const name = prompt("Nom du fournisseur :");
  if (!name || !name.trim()) return;

  const category = prompt("Catégorie :") || "Autre";
  const contact = prompt("Téléphone ou contact :") || "";

  const { error } = await db
    .from("suppliers")
    .insert({
      name: name.trim(),
      code: "FOUR-" + Date.now(),
      category: category.trim(),
      phone: contact.trim(),
      status: "Actif",
      updated_by: currentUser.id
    });

  if (error) {
    alert("Erreur : " + error.message);
    return;
  }

  alert("Fournisseur ajouté avec succès.");
  await loadSuppliers();
}

function renderSuppliers() {
  const rows = document.getElementById("supplierRows");
  if (!rows) return;

  const search = (
    document.getElementById("search")?.value || ""
  ).toLowerCase();

  const filtered = suppliers.filter(s =>
    (s.name || "").toLowerCase().includes(search)
  );

  rows.innerHTML = filtered.map(s => `
    <tr>
      <td>${escapeHTML(s.name)}</td>
      <td>${escapeHTML(s.category)}</td>
      <td>${escapeHTML(s.phone || "")}</td>
      <td>${escapeHTML(s.status)}</td>
    </tr>
  `).join("");

  document.getElementById("total").textContent = suppliers.length;
  document.getElementById("active").textContent =
    suppliers.filter(s => s.status === "Actif").length;
  document.getElementById("inactive").textContent =
    suppliers.filter(s => s.status !== "Actif").length;
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, c => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[c]);
}

window.render = renderSuppliers;
window.addSupplier = addSupplier;
window.logout = logout;

document.getElementById("loginForm").addEventListener("submit", login);

initializeSupplierManager();
