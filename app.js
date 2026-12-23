
// =====================================
// SUPPLIER MANAGER
// Connexion Supabase et gestion fournisseurs
// =====================================

const db = window.supabaseClient;

let suppliers = [];
let currentUser = null;
let currentRole = null;

// Vérifier la connexion
async function initializeSupplierManager() {
  if (!db) {
    alert("Erreur : configuration Supabase introuvable.");
    return;
  }

  const { data, error } = await db.auth.getSession();

  if (error) {
    console.error(error);
    return;
  }

  currentUser = data.session?.user || null;

  if (!currentUser) {
    alert("Aucune session active. La connexion utilisateur sera ajoutée prochainement.");
    return;
  }

  await loadProfile();

  if (currentRole) {
    await loadSuppliers();
  }
}

// Charger le profil utilisateur
async function loadProfile() {
  const { data, error } = await db
    .from("profiles")
    .select("full_name, role, active")
    .eq("id", currentUser.id)
    .single();

  if (error || !data || !data.active) {
    alert("Profil utilisateur indisponible ou désactivé.");
    currentRole = null;
    return;
  }

  currentRole = data.role;
  console.log("Utilisateur connecté :", data.full_name, currentRole);
}

// Charger les fournisseurs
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

// Ajouter un fournisseur
async function addSupplier() {
  if (!currentUser || !currentRole) {
    alert("Connecte-toi avec un compte actif.");
    return;
  }

  const allowedRoles = [
    "admin",
    "daf",
    "procurement_manager",
    "procurement_assistant"
  ];

  if (!allowedRoles.includes(currentRole)) {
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

// Afficher les fournisseurs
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

  document.getElementById("total").textContent =
    suppliers.length;

  document.getElementById("active").textContent =
    suppliers.filter(s => s.status === "Actif").length;

  document.getElementById("inactive").textContent =
    suppliers.filter(s => s.status !== "Actif").length;
}

// Protection contre l'injection HTML
function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, c => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[c]);
}

// Fonctions accessibles depuis index.html
window.render = renderSuppliers;
window.addSupplier = addSupplier;

// Démarrage
initializeSupplierManager();
