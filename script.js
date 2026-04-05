// ===== LOCATION HANDLER =====
let userLat, userLng;

const diseaseData = [
  {
    name: "Alzheimer's Disease",
    symptoms: "Memory impairment, cognitive decline, confusion, behavioral changes, difficulty with daily activities.",
    cure: "No cure. Managed with medications (e.g., cholinesterase inhibitors), lifestyle changes, therapy, and supportive care."
  },
  {
    name: "Asthma",
    symptoms: "Wheezing, shortness of breath, chest tightness, coughing, especially at night or early morning.",
    cure: "No cure. Controlled with inhalers (bronchodilators, corticosteroids), avoiding triggers, and asthma action plans."
  },
  {
    name: "Cancer",
    symptoms: "Vary by type; may include lumps, unexplained weight loss, fatigue, pain, changes in skin.",
    cure: "Depends on type and stage; treatments include surgery, chemotherapy, radiation, immunotherapy, targeted therapy."
  },
  {
    name: "Diabetes",
    symptoms: "Frequent urination, excessive thirst, fatigue, blurred vision, slow-healing sores.",
    cure: "No cure. Managed with insulin injections, oral medications, diet, exercise, and blood sugar monitoring."
  },
  {
    name: "Heart Disease",
    symptoms: "Chest pain, shortness of breath, fatigue, irregular heartbeat, dizziness.",
    cure: "No cure for some types. Managed with medications, lifestyle changes, surgery (e.g., bypass), and prevention."
  },
  {
    name: "Hypertension",
    symptoms: "Often asymptomatic; may include headaches, dizziness, nosebleeds, vision changes.",
    cure: "No cure. Controlled with medications (e.g., ACE inhibitors), diet (low salt), exercise, and weight management."
  },
  {
    name: "Depression",
    symptoms: "Persistent sadness, loss of interest in activities, changes in sleep/appetite, low energy, suicidal thoughts.",
    cure: "Treatable with therapy (e.g., CBT), antidepressants, lifestyle changes, and support."
  },
  {
    name: "Anxiety Disorders",
    symptoms: "Excessive worry, restlessness, rapid heartbeat, sweating, trembling, avoidance of situations.",
    cure: "Managed with therapy (e.g., CBT), medications (e.g., SSRIs), relaxation techniques, and lifestyle changes."
  },
  {
    name: "Influenza (Flu)",
    symptoms: "High fever, chills, body aches, fatigue, cough, sometimes sore throat.",
    cure: "Supportive care: rest, fluids, pain relievers. Antiviral medications (e.g., oseltamivir) can shorten duration."
  },
  {
    name: "COVID-19",
    symptoms: "Fever, cough, shortness of breath, loss of taste/smell, fatigue, body aches.",
    cure: "Supportive care, antiviral drugs (e.g., Paxlovid), oxygen if needed. Vaccination prevents severe illness."
  },
  {
    name: "Common Cold",
    symptoms: "Runny nose, sore throat, cough, sneezing, mild fever, congestion.",
    cure: "No cure. Managed with rest, fluids, over-the-counter medications for symptoms."
  },
  {
    name: "Arthritis",
    symptoms: "Joint pain, stiffness, swelling, reduced range of motion.",
    cure: "No cure. Managed with medications (NSAIDs, DMARDs), physical therapy, exercise, and lifestyle changes."
  },
  {
    name: "Hepatitis B",
    symptoms: "Fatigue, jaundice, abdominal pain, dark urine, nausea.",
    cure: "Chronic cases managed with antivirals; acute cases often resolve on their own. Vaccination prevents infection."
  },
  {
    name: "HIV/AIDS",
    symptoms: "Early: flu-like symptoms. Later: weight loss, opportunistic infections, fatigue.",
    cure: "No cure. Managed with antiretroviral therapy (ART) to suppress virus and prevent progression."
  },
  {
    name: "Tuberculosis (TB)",
    symptoms: "Cough (often with blood), fever, night sweats, weight loss, fatigue.",
    cure: "Treated with antibiotics (e.g., isoniazid, rifampin) for 6-9 months."
  }
];

function findDiseaseMatch(query) {
  const text = query.toLowerCase();
  return diseaseData.find(disease => {
    const name = disease.name.toLowerCase();
    if (text.includes(name)) return true;
    return name.replace(/[^a-z0-9]+/g, ' ').split(' ').some(part => part && text.includes(part));
  });
}

function initLocation() {
  const saved = localStorage.getItem("vitalcure_location");
  
  if (saved) {
    try {
      const location = JSON.parse(saved);
      userLat = location.lat;
      userLng = location.lng;
    } catch (e) {
      localStorage.removeItem("vitalcure_location");
    }
  }
}

// ===== DARK MODE =====
function toggleDark() {
  document.body.classList.toggle("dark");
  localStorage.setItem("dark_mode", document.body.classList.contains("dark"));
}

window.addEventListener("DOMContentLoaded", () => {
  initLocation();
  if (localStorage.getItem("dark_mode") === "true") {
    document.body.classList.add("dark");
  }
});

// ===== SERVICES WITH GOOGLE MAPS =====
function loadServices() {
  let container = document.getElementById("services");
  if (!container) return;

  // Try to get location from localStorage first
  const saved = localStorage.getItem("vitalcure_location");
  let lat, lng;

  if (saved) {
    try {
      const location = JSON.parse(saved);
      lat = location.lat;
      lng = location.lng;
    } catch (e) {
      console.log("Invalid saved location");
    }
  }

  // If no saved location, request it
  if (!lat || !lng) {
    if (navigator.geolocation) {
      container.innerHTML = `<div style="text-align: center; padding: 40px; color: var(--text-gray);">
        <p>📍 Requesting your location...</p>
        <p style="font-size: 14px; margin-top: 12px;">Please allow location access when prompted.</p>
      </div>`;

      navigator.geolocation.getCurrentPosition(
        pos => {
          lat = pos.coords.latitude;
          lng = pos.coords.longitude;
          localStorage.setItem("vitalcure_location", JSON.stringify({ lat, lng }));
          userLat = lat;
          userLng = lng;
          renderServices(container, lat, lng);
        },
        err => {
          container.innerHTML = `<div style="text-align: center; padding: 40px; color: #ef4444;">
            <h3>📍 Location Required</h3>
            <p>We need your location to show nearby services.</p>
            <button class="btn btn-primary" onclick="loadServices()" style="margin-top: 16px;">Try Again</button>
          </div>`;
        },
        { enableHighAccuracy: true, timeout: 10000 }
      );
    } else {
      container.innerHTML = `<div style="text-align: center; padding: 40px; color: #ef4444;">
        Geolocation is not supported by your browser.
      </div>`;
    }
    return;
  }

  // If we have location, render immediately
  renderServices(container, lat, lng);
}

function renderServices(container, lat, lng) {
  container.innerHTML = "";

  const categories = [
    { name: "Hospitals", query: "hospital" },
    { name: "Clinics", query: "clinic" },
    { name: "Pharmacies", query: "pharmacy" },
    { name: "Labs", query: "diagnostic lab" },
    { name: "Blood Banks", query: "blood bank" },
    { name: "Ambulance", query: "ambulance service" }
  ];

  categories.forEach((cat, idx) => {
    let section = document.createElement("section");
    section.className = "category-section";
    section.style.marginBottom = "48px";

    let heading = document.createElement("h2");
    heading.textContent = `Nearest ${cat.name}`;
    heading.style.marginBottom = "24px";
    heading.style.paddingLeft = "32px";
    section.appendChild(heading);

    let cardsDiv = document.createElement("div");
    cardsDiv.className = "grid";
    cardsDiv.style.paddingTop = "0";
    cardsDiv.style.paddingBottom = "0";

    // Build Google Maps URL with location
    let query = encodeURIComponent(`${cat.query} near ${lat},${lng}`);
    let mapsUrl = `https://www.google.com/maps/search/${query}/@${lat},${lng},15z`;

    let card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
      <h3>${cat.name} Near You</h3>
      <p class="rating">★ 4.5</p>
      <p>📍 View on Google Maps</p>
    `;
    card.onclick = () => window.open(mapsUrl, "_blank");
    card.style.cursor = "pointer";
    cardsDiv.appendChild(card);

    section.appendChild(cardsDiv);
    container.appendChild(section);
  });
}

// ===== BMI CALCULATOR =====
function calculateBMI() {
  const height = parseFloat(document.getElementById("height").value);
  const weight = parseFloat(document.getElementById("weight").value);
  const resultDiv = document.getElementById("bmi-result");

  if (!height || !weight || height <= 0 || weight <= 0) {
    resultDiv.innerHTML = "<p>Please enter valid height and weight</p>";
    return;
  }

  const heightInMeters = height / 100;
  const bmi = weight / (heightInMeters * heightInMeters);
  let status, color;

  if (bmi < 18.5) {
    status = "Underweight";
    color = "#3b82f6";
  } else if (bmi < 25) {
    status = "Normal weight";
    color = "#10b981";
  } else if (bmi < 30) {
    status = "Overweight";
    color = "#f59e0b";
  } else {
    status = "Obese";
    color = "#ef4444";
  }

  resultDiv.innerHTML = `
    <div style="
      background: ${color}20;
      border: 2px solid ${color};
      border-radius: 12px;
      padding: 20px;
      margin-top: 16px;
      text-align: center;
    ">
      <h3 style="color: ${color}; margin-bottom: 8px;">BMI: ${bmi.toFixed(1)}</h3>
      <p style="color: ${color}; font-weight: 600;">${status}</p>
    </div>
  `;
}

function calculateCalories() {
  const age = parseInt(document.getElementById("age").value, 10);
  const gender = document.getElementById("gender").value;
  const weight = parseFloat(document.getElementById("weight").value);
  const height = parseFloat(document.getElementById("height").value);
  const activity = parseFloat(document.getElementById("activity").value);
  const goal = document.getElementById("goal").value;
  const output = document.getElementById("calorieOutput");
  const breakdown = document.getElementById("calorieBreakdown");
  const resultBox = document.getElementById("calorieResult");

  if (!age || !gender || !weight || !height || !activity || !goal) {
    resultBox.style.display = "block";
    output.innerText = "";
    breakdown.innerHTML = "Please fill in all fields with valid values.";
    return;
  }

  const bmr = gender === "male"
    ? 10 * weight + 6.25 * height - 5 * age + 5
    : 10 * weight + 6.25 * height - 5 * age - 161;

  let tdee = Math.round(bmr * activity);
  let advice = "Maintain your current intake to keep weight stable.";

  if (goal === "lose") {
    tdee = Math.max(1200, tdee - 500);
    advice = "Reduce calories moderately to support healthy weight loss.";
  } else if (goal === "gain") {
    tdee += 500;
    advice = "Increase calories moderately to support healthy weight gain.";
  }

  resultBox.style.display = "block";
  output.innerText = `${tdee} kcal/day`;
  breakdown.innerHTML = `
    <p><strong>BMR:</strong> ${Math.round(bmr)} kcal/day</p>
    <p><strong>TDEE:</strong> ${tdee} kcal/day</p>
    <p>${advice}</p>
    <p style="margin-top: 12px;">Aim for a balanced plate: 40% carbs, 30% protein, 30% healthy fats.</p>
  `;
}

// ===== PROFILE MANAGER =====
function saveProfile() {
  const name = document.getElementById("name").value;
  const age = document.getElementById("age").value;
  const phone = document.getElementById("phone").value;

  if (!name || !age || !phone) {
    alert("Please fill all fields");
    return;
  }

  const profile = {
    name,
    age,
    phone,
    timestamp: new Date().toLocaleString()
  };

  const profiles = JSON.parse(localStorage.getItem("vitalcure_profiles") || "[]");
  profiles.unshift(profile);
  localStorage.setItem("vitalcure_profiles", JSON.stringify(profiles));

  document.getElementById("status").innerHTML = "<strong style='color: #10b981;'>✓ Profile saved successfully</strong>";
  displayProfile();
}

function displayProfile() {
  const profiles = JSON.parse(localStorage.getItem("vitalcure_profiles") || "[]");
  const displayDiv = document.getElementById("profile-display");

  if (!displayDiv) return;

  if (profiles.length === 0) {
    displayDiv.innerHTML = "<p style='color: var(--text-gray);'>No profiles saved yet. Add one using the form above.</p>";
    return;
  }

  displayDiv.innerHTML = profiles.map((profile, index) => `
    <div class="card" style="margin-top: 24px;">
      <h3>Profile ${profiles.length - index}</h3>
      <p><strong>Name:</strong> ${profile.name}</p>
      <p><strong>Age:</strong> ${profile.age}</p>
      <p><strong>Phone:</strong> ${profile.phone}</p>
      <p style="font-size: 12px; color: var(--text-gray); margin-top: 12px;">
        <strong>Saved:</strong> ${profile.timestamp}
      </p>
    </div>
  `).join('');
}

// ===== AI SYMPTOM CHECKER =====
function checkSymptoms() {
  const symptoms = document.getElementById("symptoms").value.toLowerCase();
  const resultDiv = document.getElementById("result");

  if (!symptoms) {
    resultDiv.innerHTML = "<p>Please describe your symptoms or type a disease name.</p>";
    return;
  }

  const matchedDisease = diseaseData.find(disease => {
    const name = disease.name.toLowerCase();
    if (symptoms.includes(name)) return true;
    return name.replace(/[^a-z0-9]+/g, ' ').split(' ').some(part => part && symptoms.includes(part));
  });

  if (matchedDisease) {
    resultDiv.innerHTML = `
      <div class="card" style="border-left: 4px solid var(--primary); margin-top: 16px;">
        <h3>${matchedDisease.name}</h3>
        <p><strong>Symptoms:</strong> ${matchedDisease.symptoms}</p>
        <p><strong>Treatment/Cure:</strong> ${matchedDisease.cure}</p>
      </div>
    `;
    return;
  }

  let advice = "Unable to determine. Please consult a healthcare professional.";

  if (symptoms.includes("fever")) {
    advice = "🌡️ <strong>Possible Infection</strong><br>• Drink plenty of fluids<br>• Rest well<br>• Monitor temperature<br>• Consult doctor if it persists";
  } else if (symptoms.includes("cough")) {
    advice = "🤧 <strong>Cold or Respiratory Issue</strong><br>• Stay warm<br>• Use honey or lozenges<br>• Stay hydrated<br>• See doctor if worsens";
  } else if (symptoms.includes("headache")) {
    advice = "🤕 <strong>Possible Stress/Dehydration</strong><br>• Drink water<br>• Get rest<br>• Take pain relief if needed<br>• Avoid screens";
  } else if (symptoms.includes("fatigue")) {
    advice = "😴 <strong>Exhaustion</strong><br>• Get 7-9 hours of sleep<br>• Exercise regularly<br>• Eat balanced meals<br>• See a doctor if chronic";
  }

  resultDiv.innerHTML = `<div class="card" style="border-left: 4px solid var(--primary); margin-top: 16px;">${advice}</div>`;
}

// ===== DIET PLANNER =====
function generateDiet() {
  const diet = `
    <div class="card">
      <h3>🥗 Recommended Diet Plan</h3>
      <h4 style="margin-top: 16px;">Breakfast:</h4>
      <p>Oatmeal, fresh fruits, Greek yogurt, eggs</p>
      <h4 style="margin-top: 12px;">Lunch:</h4>
      <p>Grilled chicken, brown rice, vegetables, olive oil</p>
      <h4 style="margin-top: 12px;">Dinner:</h4>
      <p>Fish, sweet potato, leafy greens, beans</p>
      <h4 style="margin-top: 12px;">Snacks:</h4>
      <p>Nuts, berries, whole grain crackers</p>
    </div>
  `;
  document.getElementById("dietResult").innerHTML = diet;
}

// ===== SOS ALERT =====
function sendSOS() {
  if (userLat && userLng) {
    const mapsUrl = `https://maps.google.com/?q=${userLat},${userLng}`;
    window.open(mapsUrl, "_blank");
    alert("SOS triggered! Your location has been shared.");
  } else {
    alert("Please enable location for SOS to work");
  }
}

// ===== DONOR MANAGEMENT =====
function addDonor() {
  const blood = document.getElementById("blood").value;
  const name = document.getElementById("donor-name").value;

  if (!blood || !name) {
    alert("Please fill all fields");
    return;
  }

  let donors = JSON.parse(localStorage.getItem("donors") || "[]");
  donors.push({ name, blood, added: new Date().toLocaleDateString() });
  localStorage.setItem("donors", JSON.stringify(donors));

  document.getElementById("blood").value = "";
  document.getElementById("donor-name").value = "";
  displayDonors();
}

function displayDonors() {
  const list = document.getElementById("donorList");
  if (!list) return;

  const donors = JSON.parse(localStorage.getItem("donors") || "[]");
  list.innerHTML = "";

  if (donors.length === 0) {
    list.innerHTML = "<p style='color: var(--text-gray);'>No donors registered yet</p>";
    return;
  }

  donors.forEach(donor => {
    const li = document.createElement("li");
    li.style.cssText = "padding: 12px; margin: 8px 0; background: rgba(14, 165, 165, 0.1); border-radius: 8px; border-left: 4px solid var(--primary);";
    li.innerHTML = `<strong>${donor.name}</strong> - ${donor.blood} (Added: ${donor.added})`;
    list.appendChild(li);
  });
}

// ===== HEALTH RECORDS =====
function saveRecord() {
  const rec = document.getElementById("record").value;

  if (!rec) {
    alert("Please enter a record");
    return;
  }

  let records = JSON.parse(localStorage.getItem("records") || "[]");
  records.push({
    text: rec,
    date: new Date().toLocaleString()
  });
  localStorage.setItem("records", JSON.stringify(records));

  document.getElementById("record").value = "";
  displayRecords();
}

function displayRecords() {
  const div = document.getElementById("records");
  if (!div) return;

  const records = JSON.parse(localStorage.getItem("records") || "[]");
  div.innerHTML = "";

  if (records.length === 0) {
    div.innerHTML = "<p style='color: var(--text-gray);'>No records yet</p>";
    return;
  }

  records.forEach(record => {
    const item = document.createElement("div");
    item.className = "card";
    item.style.marginBottom = "12px";
    item.innerHTML = `
      <p>${record.text}</p>
      <p style="font-size: 12px; color: var(--text-gray); margin-top: 8px;">${record.date}</p>
    `;
    div.appendChild(item);
  });
}

// Initialize on page load
window.addEventListener("DOMContentLoaded", () => {
  displayProfile();
  displayDonors();
  displayRecords();
});
