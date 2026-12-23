
<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>SUPPLIER MANAGER</title>

<style>
* { box-sizing: border-box; }

body {
  margin: 0;
  font-family: Arial, sans-serif;
  background: #f4f6f9;
  color: #263449;
}

header {
  background: #17365d;
  color: white;
  padding: 22px 30px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}

header h1 {
  font-size: 22px;
  margin: 0;
}

.layout {
  display: flex;
  min-height: calc(100vh - 70px);
}

nav {
  width: 230px;
  flex-shrink: 0;
  background: white;
  padding: 25px 15px;
  box-shadow: 1px 0 5px #ddd;
}

nav button {
  display: block;
  width: 100%;
  padding: 14px;
  text-align: left;
  border: 0;
  background: white;
  border-radius: 7px;
  margin-bottom: 8px;
  cursor: pointer;
  color: #263449;
  font-size: 15px;
}

nav button:hover,
nav button.active {
  background: #e8eff8;
  color: #17365d;
  font-weight: bold;
}

main {
  padding: 30px;
  flex: 1;
  min-width: 0;
}

h2 { margin-top: 0; }

.cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 18px;
  margin: 25px 0;
}

.card {
  background: white;
  padding: 22px;
  border-radius: 10px;
  box-shadow: 0 2px 8px #ddd;
}

.card strong {
  font-size: 28px;
  color: #17365d;
  display: block;
  margin-top: 10px;
}

.panel {
  background: white;
  padding: 22px;
  border-radius: 10px;
  box-shadow: 0 2px 8px #ddd;
}

.actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 20px;
}

input, select {
  padding: 12px;
  border: 1px solid #ccd3dd;
  border-radius: 6px;
  font-size: 14px;
}

button.primary {
  background: #176b50;
  color: white;
  border: 0;
  padding: 12px 18px;
  border-radius: 6px;
  cursor: pointer;
}

table {
  width: 100%;
  border-collapse: collapse;
  min-width: 600px;
}

th, td {
  padding: 13px;
  text-align: left;
  border-bottom: 1px solid #eee;
}

th { background: #f1f4f8; }

.table-wrap { overflow-x: auto; }

[hidden] { display: none !important; }

@media(max-width:650px) {
  nav {
    width: 65px;
    padding: 10px 5px;
  }

  nav button {
    font-size: 0;
    text-align: center;
  }

  main { padding: 15px; }
  header { padding: 18px; }
}
</style>
</head>

<body>

<header>
  <h1>SUPPLIER MANAGER</h1>
  <span>Gestion professionnelle des fournisseurs</span>
</header>

<div class="layout">

<nav>
  <button class="active" onclick="show('dashboard',this)">📊 Tableau de bord</button>
  <button onclick="show('suppliers',this)">🏢 Fournisseurs</button>
  <button onclick="show('documents',this)">📁 Documents</button>
  <button onclick="show('evaluations',this)">⭐ Évaluations</button>
  <button onclick="show('users',this)">👥 Utilisateurs</button>
  <button onclick="show('settings',this)">⚙️ Paramètres</button>
</nav>

<main>

<section id="dashboard">
  <h2>Tableau de bord</h2>
  <p>Bienvenue dans votre espace de gestion des fournisseurs.</p>

  <div class="cards">
    <div class="card">
      Total fournisseurs
      <strong id="total">0</strong>
    </div>

    <div class="card">
      Fournisseurs actifs
      <strong id="active">0</strong>
    </div>

    <div class="card">
      Fournisseurs inactifs
      <strong id="inactive">0</strong>
    </div>

    <div class="card">
      Dernière mise à jour
      <strong>--</strong>
    </div>
  </div>

  <div class="panel">
    <h3>Activité récente</h3>
    <p>Les activités apparaîtront ici.</p>
  </div>
</section>

<section id="suppliers" hidden>
  <h2>Gestion des fournisseurs</h2>

  <div class="panel">
    <div class="actions">
      <input
        id="search"
        placeholder="Rechercher un fournisseur..."
        oninput="render()"
      >

      <button class="primary" onclick="addSupplier()">
        + Nouveau fournisseur
      </button>
    </div>

    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Nom</th>
            <th>Catégorie</th>
            <th>Contact</th>
            <th>Statut</th>
          </tr>
        </thead>
        <tbody id="supplierRows"></tbody>
      </table>
    </div>
  </div>
</section>

<section id="documents" hidden>
  <h2>Documents fournisseurs</h2>
  <div class="panel">
    Gestion des contrats, agréments et documents administratifs.
  </div>
</section>

<section id="evaluations" hidden>
  <h2>Évaluation des fournisseurs</h2>
  <div class="panel">
    Suivi de la qualité, des délais et des performances.
  </div>
</section>

<section id="users" hidden>
  <h2>Gestion des utilisateurs</h2>
  <div class="panel">
    La création des comptes et l'attribution des rôles seront réservées aux administrateurs.
  </div>
</section>

<section id="settings" hidden>
  <h2>Paramètres</h2>
  <div class="panel">
    Configuration de Supplier Manager.
  </div>
</section>

</main>
</div>

<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
<script src="app.js"></script>

<script>
function show(id, button) {
  document.querySelectorAll("main section").forEach(section => {
    section.hidden = true;
  });

  document.getElementById(id).hidden = false;

  document.querySelectorAll("nav button").forEach(btn => {
    btn.classList.remove("active");
  });

  button.classList.add("active");

  if (typeof render === "function") {
    render();
  }
}
</script>

</body>
</html>
