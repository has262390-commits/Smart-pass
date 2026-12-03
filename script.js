// Mobile Navigation Toggle
function toggleMenu() {
  document.getElementById('navLinks').classList.toggle('show');
}

// Set minimum date on date inputs to today
document.addEventListener('DOMContentLoaded', () => {
  const today = new Date().toISOString().split('T')[0];
  const dateInputs = document.querySelectorAll('input[type="date"]');
  dateInputs.forEach(input => {
    input.min = today;
    if (!input.value) input.value = today;
  });

  // Load URL parameters if coming from Home or Fleet page
  const params = new URLSearchParams(window.location.search);
  if (params.get('from') && document.getElementById('bookFrom')) {
    document.getElementById('bookFrom').value = params.get('from');
  }
  if (params.get('to') && document.getElementById('bookTo')) {
    document.getElementById('bookTo').value = params.get('to');
  }
  if (params.get('date') && document.getElementById('bookDate')) {
    document.getElementById('bookDate').value = params.get('date');
  }
  if (params.get('class') && document.getElementById('coachClass')) {
    document.getElementById('coachClass').value = params.get('class');
  }

  // Initialize Bus Seat Map if on booking page
  if (document.getElementById('seatGrid')) {
    renderSeats();
    calculateTotal();
  }
});

// Quick Search Redirect from Home Page
function quickSearch(e) {
  e.preventDefault();
  const from = document.getElementById('quickFrom').value;
  const to = document.getElementById('quickTo').value;
  const date = document.getElementById('quickDate').value;

  if (from === to) {
    alert('Departure and destination cities cannot be the same.');
    return;
  }
  window.location.href = `booking.html?from=${from}&to=${to}&date=${date}`;
}

// Interactive Seat Map Logic
let selectedSeats = [];
const occupiedSeats = ['1B', '2A', '3D', '5C', '6A', '7B']; // Pre-booked demo seats

function renderSeats() {
  const grid = document.getElementById('seatGrid');
  grid.innerHTML = '';
  const rows = 8;
  const cols = ['A', 'B', 'AISLE', 'C', 'D'];

  for (let r = 1; r <= rows; r++) {
    cols.forEach(col => {
      const seatDiv = document.createElement('div');
      if (col === 'AISLE') {
        seatDiv.className = 'seat aisle';
      } else {
        const seatId = `${r}${col}`;
        seatDiv.className = 'seat';
        seatDiv.textContent = seatId;

        if (occupiedSeats.includes(seatId)) {
          seatDiv.classList.add('occupied');
        } else {
          seatDiv.onclick = () => toggleSeat(seatId, seatDiv);
        }
      }
      grid.appendChild(seatDiv);
    });
  }
}

function toggleSeat(seatId, element) {
  if (selectedSeats.includes(seatId)) {
    selectedSeats = selectedSeats.filter(s => s !== seatId);
    element.classList.remove('selected');
  } else {
    if (selectedSeats.length >= 5) {
      alert('You can select a maximum of 5 seats per booking.');
      return;
    }
    selectedSeats.push(seatId);
    element.classList.add('selected');
  }
  calculateTotal();
}

// Dynamic Fare Calculation
function calculateTotal() {
  const from = document.getElementById('bookFrom').value;
  const to = document.getElementById('bookTo').value;
  const coachClass = document.getElementById('coachClass').value;

  let baseFare = 1200;
  if ((from === 'Nairobi' && to === 'Mombasa') || (from === 'Mombasa' && to === 'Nairobi')) {
    baseFare = 1800;
  } else if ((from === 'Nairobi' && to === 'Kisumu') || (from === 'Kisumu' && to === 'Nairobi')) {
    baseFare = 1500;
  } else if ((from === 'Nairobi' && to === 'Eldoret') || (from === 'Eldoret' && to === 'Nairobi')) {
    baseFare = 1300;
  }

  let classAddon = 0;
  if (coachClass === 'Business') classAddon = 300;
  if (coachClass === 'VIP') classAddon = 700;

  const total = selectedSeats.length * (baseFare + classAddon);

  document.getElementById('selectedSeatsDisplay').textContent = 
    selectedSeats.length > 0 ? selectedSeats.join(', ') : 'None';
  document.getElementById('totalFareDisplay').textContent = total.toLocaleString();
}

// Generate Digital Boarding Pass
function confirmBooking(e) {
  e.preventDefault();
  const from = document.getElementById('bookFrom').value;
  const to = document.getElementById('bookTo').value;

  if (from === to) {
    alert('Please select different departure and destination cities.');
    return;
  }
  if (selectedSeats.length === 0) {
    alert('Please select at least one seat on the bus map.');
    return;
  }

  const refNum = 'SPS-' + Math.floor(10000 + Math.random() * 90000);
  document.getElementById('ticketRef').textContent = `REF: #${refNum}`;
  document.getElementById('tName').textContent = document.getElementById('passengerName').value;
  document.getElementById('tRoute').textContent = `${from} ➔ ${to}`;
  document.getElementById('tDateTime').textContent = 
    `${document.getElementById('bookDate').value} | ${document.getElementById('bookTime').value}`;
  document.getElementById('tClass').textContent = document.getElementById('coachClass').value;
  document.getElementById('tSeats').textContent = selectedSeats.join(', ');
  document.getElementById('tAmount').textContent = 'KES ' + document.getElementById('totalFareDisplay').textContent;

  document.getElementById('ticketModal').style.display = 'flex';
}

function closeModal() {
  document.getElementById('ticketModal').style.display = 'none';
  window.print();
}

// Contact Form Submission
function submitContact(e) {
  e.preventDefault();
  alert('Thank you for contacting Smart Pass Services! Our support team will respond shortly.');
  e.target.reset();
}