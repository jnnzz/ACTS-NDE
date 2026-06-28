let patientList = [];

async function loadPatients(search = '') {
  const data = await request('/api/patients?search=' + encodeURIComponent(search));
  if (data) {
    patientList = data;
    showPatients();
  }
}

function showPatients() {
  if (patientList.length === 0) {
    $('patientRows').innerHTML =
      '<tr><td colspan="7">No patients found.</td></tr>';
    return;
  }

  let rows = '';
  patientList.forEach(patient => {
    rows += `
      <tr>
        <td>${patient.patID}</td>
        <td>${safe(patient.patFName)}</td>
        <td>${safe(patient.patLName)}</td>
        <td>${dateOnly(patient.patBDate)}</td>
        <td>${patient.age}</td>
        <td>${safe(patient.patTelNo)}</td>
        <td>
          <button onclick="editPatient(${patient.patID})">Edit</button>
          <button onclick="deletePatient(${patient.patID})">Delete</button>
        </td>
      </tr>
    `;
  });
  $('patientRows').innerHTML = rows;
}

$('patientForm').onsubmit = async event => {
  event.preventDefault();

  const id = $('patientId').value;
  const patient = {
    patFName: $('patFName').value,
    patLName: $('patLName').value,
    patBDate: $('patBDate').value,
    patTelNo: $('patTelNo').value
  };

  const result = await request(
    id ? '/api/patients/' + id : '/api/patients',
    id ? 'PUT' : 'POST',
    patient
  );

  if (result) {
    showMessage(id ? 'Patient updated.' : 'Patient added.');
    clearForm();
    loadPatients();
  }
};

function editPatient(id) {
  const patient = patientList.find(item => item.patID === id);
  $('patientId').value = patient.patID;
  $('patFName').value = patient.patFName;
  $('patLName').value = patient.patLName;
  $('patBDate').value = dateOnly(patient.patBDate);
  $('patTelNo').value = patient.patTelNo;
  $('formTitle').textContent = 'Update Patient';
  $('cancelButton').classList.remove('hidden');
}

async function deletePatient(id) {
  if (!confirm('Delete this patient?')) return;

  const result = await request('/api/patients/' + id, 'DELETE');
  if (result) {
    showMessage('Patient deleted.');
    loadPatients();
  }
}

function clearForm() {
  $('patientForm').reset();
  $('patientId').value = '';
  $('formTitle').textContent = 'Add Patient';
  $('cancelButton').classList.add('hidden');
}

$('cancelButton').onclick = clearForm;
$('searchForm').onsubmit = event => {
  event.preventDefault();
  loadPatients($('search').value);
};
$('clearSearch').onclick = () => {
  $('search').value = '';
  loadPatients();
};

loadPatients();
