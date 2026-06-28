let consultationList = [];

async function startPage() {
  const patients = await request('/api/patients');
  const doctors = await request('/api/doctors');

  if (patients) {
    patients.forEach(patient => {
      $('patID').innerHTML += `
        <option value="${patient.patID}">
          ${safe(patient.patFName)} ${safe(patient.patLName)}
        </option>
      `;
    });
  }

  if (doctors) {
    doctors.forEach(doctor => {
      $('docID').innerHTML += `
        <option value="${doctor.docID}">
          ${safe(doctor.docFName)} ${safe(doctor.docLName)}
        </option>
      `;
    });
  }

  setCurrentDate();
  loadConsultations();
}

async function loadConsultations(search = '') {
  const data = await request(
    '/api/consultations?search=' + encodeURIComponent(search)
  );

  if (data) {
    consultationList = data;
    showConsultations();
  }
}

function showConsultations() {
  if (consultationList.length === 0) {
    $('consultationRows').innerHTML =
      '<tr><td colspan="7">No consultations found.</td></tr>';
    return;
  }

  let rows = '';
  consultationList.forEach(item => {
    rows += `
      <tr>
        <td>${item.consultID}</td>
        <td>${showDateTime(item.consultDate)}</td>
        <td>${safe(item.patientName)}</td>
        <td>${safe(item.doctorName)}</td>
        <td>${safe(item.diagnosis)}</td>
        <td>${safe(item.prescription)}</td>
        <td>
          <button onclick="editConsultation(${item.consultID})">Edit</button>
          <button onclick="deleteConsultation(${item.consultID})">
            Delete
          </button>
        </td>
      </tr>
    `;
  });
  $('consultationRows').innerHTML = rows;
}

$('consultationForm').onsubmit = async event => {
  event.preventDefault();

  const id = $('consultationId').value;
  const consultation = {
    patID: $('patID').value,
    docID: $('docID').value,
    consultDate: $('consultDate').value,
    diagnosis: $('diagnosis').value,
    prescription: $('prescription').value
  };

  const result = await request(
    id ? '/api/consultations/' + id : '/api/consultations',
    id ? 'PUT' : 'POST',
    consultation
  );

  if (result) {
    showMessage(id ? 'Consultation updated.' : 'Consultation added.');
    clearForm();
    loadConsultations();
  }
};

function editConsultation(id) {
  const item = consultationList.find(record => record.consultID === id);
  $('consultationId').value = item.consultID;
  $('patID').value = item.patID;
  $('docID').value = item.docID;
  $('consultDate').value = inputDateTime(item.consultDate);
  $('diagnosis').value = item.diagnosis;
  $('prescription').value = item.prescription;
  $('formTitle').textContent = 'Update Consultation';
  $('cancelButton').classList.remove('hidden');
}

async function deleteConsultation(id) {
  if (!confirm('Delete this consultation?')) return;

  const result = await request('/api/consultations/' + id, 'DELETE');
  if (result) {
    showMessage('Consultation deleted.');
    loadConsultations();
  }
}

function setCurrentDate() {
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  $('consultDate').value = now.toISOString().slice(0, 16);
}

function clearForm() {
  $('consultationForm').reset();
  $('consultationId').value = '';
  $('formTitle').textContent = 'Add Consultation';
  $('cancelButton').classList.add('hidden');
  setCurrentDate();
}

$('cancelButton').onclick = clearForm;
$('searchForm').onsubmit = event => {
  event.preventDefault();
  loadConsultations($('search').value);
};
$('clearSearch').onclick = () => {
  $('search').value = '';
  loadConsultations();
};

startPage();
