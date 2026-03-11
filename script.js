// We keep all data in JavaScript arrays and save them to localStorage.
// localStorage keeps data even after you refresh the browser.
let services = JSON.parse(localStorage.getItem("services") || "[]");
let barbers = JSON.parse(localStorage.getItem("barbers") || "[]");
let appointments = JSON.parse(localStorage.getItem("appointments") || "[]");

// Get references to HTML elements once, then reuse them.
const serviceForm = document.getElementById("service-form");
const barberForm = document.getElementById("barber-form");
const bookingForm = document.getElementById("booking-form");

const servicesList = document.getElementById("services-list");
const barbersList = document.getElementById("barbers-list");
const appointmentsList = document.getElementById("appointments-list");

const bookingService = document.getElementById("booking-service");
const bookingBarber = document.getElementById("booking-barber");
const bookingDate = document.getElementById("booking-date");
const bookingTime = document.getElementById("booking-time");
const statusMessage = document.getElementById("status-message");

// Use today's date by default.
bookingDate.valueAsDate = new Date();

// Save everything to localStorage in one place.
function saveData() {
  localStorage.setItem("services", JSON.stringify(services));
  localStorage.setItem("barbers", JSON.stringify(barbers));
  localStorage.setItem("appointments", JSON.stringify(appointments));
}

// Show friendly updates on screen for beginners.
function showStatus(message) {
  statusMessage.textContent = message;
}

// Convert "HH:MM" into total minutes. Example: "09:30" -> 570.
function timeToMinutes(timeText) {
  const [h, m] = timeText.split(":").map(Number);
  return h * 60 + m;
}

// Convert minutes back to "HH:MM". Example: 570 -> "09:30".
function minutesToTime(totalMinutes) {
  const h = String(Math.floor(totalMinutes / 60)).padStart(2, "0");
  const m = String(totalMinutes % 60).padStart(2, "0");
  return `${h}:${m}`;
}

// Return available starting times for one barber and one service duration.
function getAvailableSlots(date, barberName, serviceDuration) {
  const open = 9 * 60; // 09:00
  const close = 17 * 60; // 17:00
  const step = 30; // every 30 minutes

  // Find all appointments for this barber on this date.
  const barberAppointments = appointments
    .filter((a) => a.date === date && a.barber === barberName)
    .map((a) => ({
      start: timeToMinutes(a.time),
      end: timeToMinutes(a.time) + a.duration,
    }));

  const slots = [];

  for (let start = open; start + serviceDuration <= close; start += step) {
    const end = start + serviceDuration;

    // Two ranges overlap if start < otherEnd and end > otherStart.
    const hasConflict = barberAppointments.some(
      (appt) => start < appt.end && end > appt.start
    );

    if (!hasConflict) slots.push(minutesToTime(start));
  }

  return slots;
}

function renderServices() {
  servicesList.innerHTML = "";
  bookingService.innerHTML = "";

  if (services.length === 0) {
    servicesList.innerHTML = "<li>No services yet.</li>";
    bookingService.innerHTML = '<option value="">Add a service first</option>';
    return;
  }

  services.forEach((service) => {
    const li = document.createElement("li");
    li.textContent = `${service.name} (${service.duration} min)`;
    servicesList.appendChild(li);

    const option = document.createElement("option");
    option.value = service.name;
    option.textContent = `${service.name} (${service.duration} min)`;
    bookingService.appendChild(option);
  });
}

function renderBarbers() {
  barbersList.innerHTML = "";
  bookingBarber.innerHTML = "";

  if (barbers.length === 0) {
    barbersList.innerHTML = "<li>No barbers yet.</li>";
    bookingBarber.innerHTML = '<option value="">Add a barber first</option>';
    return;
  }

  barbers.forEach((barber) => {
    const li = document.createElement("li");
    li.textContent = barber;
    barbersList.appendChild(li);

    const option = document.createElement("option");
    option.value = barber;
    option.textContent = barber;
    bookingBarber.appendChild(option);
  });
}

function renderAppointments() {
  appointmentsList.innerHTML = "";

  if (appointments.length === 0) {
    appointmentsList.innerHTML = "<li>No appointments yet.</li>";
    return;
  }

  // Sort by date then time for cleaner display.
  const sorted = [...appointments].sort((a, b) => {
    const first = `${a.date} ${a.time}`;
    const second = `${b.date} ${b.time}`;
    return first.localeCompare(second);
  });

  sorted.forEach((appt) => {
    const li = document.createElement("li");
    li.textContent = `${appt.date} at ${appt.time} — ${appt.customer} booked ${appt.service} with ${appt.barber}`;
    appointmentsList.appendChild(li);
  });
}

function renderTimeSlots() {
  bookingTime.innerHTML = "";

  const selectedServiceName = bookingService.value;
  const selectedBarber = bookingBarber.value;
  const selectedDate = bookingDate.value;
  const selectedService = services.find((s) => s.name === selectedServiceName);

  if (!selectedService || !selectedBarber || !selectedDate) {
    bookingTime.innerHTML = '<option value="">Choose service, barber, and date</option>';
    return;
  }

  const slots = getAvailableSlots(selectedDate, selectedBarber, selectedService.duration);

  if (slots.length === 0) {
    bookingTime.innerHTML = '<option value="">No available slots</option>';
    return;
  }

  slots.forEach((slot) => {
    const option = document.createElement("option");
    option.value = slot;
    option.textContent = slot;
    bookingTime.appendChild(option);
  });
}

serviceForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const name = document.getElementById("service-name").value.trim();
  const duration = Number(document.getElementById("service-duration").value);

  if (!name || !duration) return;

  // Avoid duplicate services with the same name.
  const exists = services.some((service) => service.name.toLowerCase() === name.toLowerCase());
  if (exists) {
    showStatus(`Service "${name}" already exists. Please use a different name.`);
    return;
  }

  services.push({ name, duration });
  saveData();
  serviceForm.reset();
  renderServices();
  renderTimeSlots();
  showStatus(`Added service: ${name} (${duration} min).`);
});

barberForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const name = document.getElementById("barber-name").value.trim();
  if (!name) return;

  // Avoid duplicate barber names.
  const exists = barbers.some((barber) => barber.toLowerCase() === name.toLowerCase());
  if (exists) {
    showStatus(`Barber "${name}" already exists. Please use a different name.`);
    return;
  }

  barbers.push(name);
  saveData();
  barberForm.reset();
  renderBarbers();
  renderTimeSlots();
  showStatus(`Added barber: ${name}.`);
});

bookingForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const customer = document.getElementById("customer-name").value.trim();
  const serviceName = bookingService.value;
  const barber = bookingBarber.value;
  const date = bookingDate.value;
  const time = bookingTime.value;

  const service = services.find((s) => s.name === serviceName);
  if (!customer || !service || !barber || !date || !time) return;

  appointments.push({
    customer,
    service: service.name,
    duration: service.duration,
    barber,
    date,
    time,
  });

  saveData();
  bookingForm.reset();
  bookingDate.valueAsDate = new Date();
  renderAppointments();
  renderServices();
  renderBarbers();
  renderTimeSlots();
  showStatus(`Booked ${service.name} for ${customer} with ${barber} on ${date} at ${time}.`);
});

bookingService.addEventListener("change", renderTimeSlots);
bookingBarber.addEventListener("change", renderTimeSlots);
bookingDate.addEventListener("change", renderTimeSlots);

// Draw initial UI when page loads.
renderServices();
renderBarbers();
renderAppointments();
renderTimeSlots();
showStatus("Tip: Start by adding at least one service and one barber.");
