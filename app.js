const API  = "http://localhost:8080/api";
const user = () => localStorage.getItem("name") || "Unknown";

// LOGIN
async function login() {
  const email = document.getElementById("email").value;
  const pass  = document.getElementById("password").value;
  const res   = await fetch(`${API}/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password: pass })
  });
  if (res.ok) {
    const d = await res.json();
    localStorage.setItem("name", d.name);
    localStorage.setItem("role", d.role);
    if      (d.role === "ADMIN")    location.href = "admin.html";
    else if (d.role === "OPERATOR") location.href = "operator.html";
    else                            location.href = "user.html";
  } else {
    document.getElementById("msg").textContent = "❌ Wrong email or password!";
  }
}

// LOAD RECORDS (with buttons)
async function loadRecords() {
  const data = await (await fetch(`${API}/records`)).json();
  const tb   = document.getElementById("rec-table");
  const cnt  = document.getElementById("cnt-rec");
  if (cnt) cnt.textContent = data.length;
  tb.innerHTML = "";
  data.forEach(r => {
    tb.innerHTML += `<tr>
      <td>${r.id}</td><td>${r.title}</td><td>${r.description}</td>
      <td>
        <button class="btn-edit" onclick="editRecord(${r.id})">Edit</button>
        <button class="btn-del"  onclick="delRecord(${r.id})">Delete</button>
      </td></tr>`;
  });
}

// LOAD RECORDS (view only)
async function loadRecordsOnly() {
  const data = await (await fetch(`${API}/records`)).json();
  const tb   = document.getElementById("rec-table");
  tb.innerHTML = "";
  data.forEach(r => {
    tb.innerHTML += `<tr><td>${r.id}</td><td>${r.title}</td><td>${r.description}</td></tr>`;
  });
}

// ADD RECORD
async function addRecord() {
  const title = document.getElementById("rtitle").value;
  const desc  = document.getElementById("rdesc").value;
  if (!title || !desc) { alert("Fill both fields!"); return; }
  await fetch(`${API}/records?user=${user()}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title, description: desc })
  });
  document.getElementById("rtitle").value = "";
  document.getElementById("rdesc").value  = "";
  loadRecords();
}

// EDIT RECORD
async function editRecord(id) {
  const title = prompt("New title:");
  const desc  = prompt("New description:");
  if (!title || !desc) return;
  await fetch(`${API}/records/${id}?user=${user()}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title, description: desc })
  });
  loadRecords();
}

// DELETE RECORD
async function delRecord(id) {
  if (!confirm("Delete this?")) return;
  await fetch(`${API}/records/${id}?user=${user()}`, { method: "DELETE" });
  loadRecords();
}

// LOAD ACTIVITY
async function loadActivity() {
  const data = await (await fetch(`${API}/activity`)).json();
  const tb   = document.getElementById("act-table");
  const cnt  = document.getElementById("cnt-act");
  if (cnt) cnt.textContent = data.length;
  tb.innerHTML = "";
  const isAdmin = localStorage.getItem("role") === "ADMIN";
  data.forEach(a => {
    tb.innerHTML += `<tr>
      <td>${a.id}</td>
      ${isAdmin ? `<td>${a.user_name}</td>` : ""}
      <td>${a.action}</td>
      <td style="color:green;font-weight:bold;">${a.status}</td>
    </tr>`;
  });
}

// LOAD REPORTS
async function loadReports() {
  const data = await (await fetch(`${API}/reports`)).json();
  const tb   = document.getElementById("rep-table");
  const cnt  = document.getElementById("cnt-rep");
  if (cnt) cnt.textContent = data.length;
  tb.innerHTML = "";
  data.forEach(r => {
    tb.innerHTML += `<tr><td>${r.id}</td><td>${r.report_title}</td><td>${r.generated_by}</td></tr>`;
  });
}

// GENERATE REPORT
async function generateReport() {
  const title = document.getElementById("rep-title").value;
  if (!title) { alert("Enter title!"); return; }
  await fetch(`${API}/reports`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title, by: user() })
  });
  document.getElementById("rep-title").value = "";
  loadReports();
}

// TABS
function showTab(name, el) {
  document.querySelectorAll(".section").forEach(s => s.style.display = "none");
  document.querySelectorAll(".tab").forEach(t => t.classList.remove("active"));
  document.getElementById(name).style.display = "block";
  el.classList.add("active");
}

// LOGOUT
function logout() {
  localStorage.clear();
  location.href = "login.html";
}