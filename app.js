
const SUPABASE_URL = "https://lsyoqvwbymakcfdviryz.supabase.co";
const SUPABASE_KEY = "sb_publishable_U4-J1nX0ofIRqcqVR0imvA_AHgdxQ-W";

const db = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

let suppliers = [];
let currentUser = null;
let currentRole = null;

async function initializeSupplierManager() {
  const { data, error } = await db.auth.getSession();

  if (error) {
    console.error(error);
    return;
  }

  currentUser = data.session?.user || null;

  if (currentUser) {
    await loadProfile();
    await loadSuppliers();
  }

  console.log("Supplier Manager initialisé");
}

async function loadProfile() {
  const { data, error } = await db
    .from("profiles")
    .select("full_name, role, active")
    .eq("id", currentUser.id)
    .single();

  if (error || !data || !data.active) {
    alert("Profil utilisateur indisponible.");
    return;
  }

  currentRole = data.role;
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
  if (!currentUser) {
    alert("Connecte-toi d'abord.");
    return;
  }

  const name = prompt("Nom du fournisseur :");
  if (!name || !name.trim()) return;

  const category = prompt("Catégorie :") || "Autre";
  const contact = prompt("Téléphone ou contact :") || "";

  const { error } = await db.from("suppliers").insert({
    name: name.trim(),
    code: "FOUR-" + Date.now(),
    category,
    phone: contact,
    status: "Actif",
    updated_by: currentUser.id
  });

  if (error) {
    alert("Erreur : " + error.message);
    return;
  }

  await loadSuppliers();
}

function renderSuppliers() {
  const rows = document.getElementById("supplierRows");
  if (!rows) return;

  const query = (
    document.getElementById("search")?.value || ""
  ).toLowerCase();

  const filtered = suppliers.filter(s =>
    (s.name || "").toLowerCase().includes(query)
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

initializeSupplierManager();
