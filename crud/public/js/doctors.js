let doctorList = [];

async function loadDoctors(search = '') {
  const data = await request('/api/doctors?search=' + encodeURIComponent(search));
  if (data) {
    doctorList = data;
    showDoctors();
  }
}

function showDoctors() {
  if (doctorList.length === 0) {
    $('doctorRows').innerHTML =
      '<tr><td colspan="6">No doctors found.</td></tr>';
    return;
  }

  let rows = '';
  doctorList.forEach(doctor => {
    rows += `
      <tr>
        <td>${doctor.docID}</td>
        <td>${safe(doctor.docFName)}</td>
        <td>${safe(doctor.docLName)}</td>
        <td>${safe(doctor.docAddress)}</td>
        <td>${safe(doctor.docSpecial)}</td>
        <td>
          <button onclick="editDoctor(${doctor.docID})">Edit</button>
          <button onclick="deleteDoctor(${doctor.docID})">Delete</button>
        </td>
      </tr>
    `;
  });
  $('doctorRows').innerHTML = rows;
}

$('doctorForm').onsubmit = async event => {
  event.preventDefault();

  const id = $('doctorId').value;
  const doctor = {
    docFName: $('docFName').value,
    docLName: $('docLName').value,
    docAddress: $('docAddress').value,
    docSpecial: $('docSpecial').value
  };

  const result = await request(
    id ? '/api/doctors/' + id : '/api/doctors',
    id ? 'PUT' : 'POST',
    doctor
  );

  if (result) {
    showMessage(id ? 'Doctor updated.' : 'Doctor added.');
    clearForm();
    loadDoctors();
  }
};

function editDoctor(id) {
  const doctor = doctorList.find(item => item.docID === id);
  $('doctorId').value = doctor.docID;
  $('docFName').value = doctor.docFName;
  $('docLName').value = doctor.docLName;
  $('docAddress').value = doctor.docAddress;
  $('docSpecial').value = doctor.docSpecial;
  $('formTitle').textContent = 'Update Doctor';
  $('cancelButton').classList.remove('hidden');
}

async function deleteDoctor(id) {
  if (!confirm('Delete this doctor?')) return;

  const result = await request('/api/doctors/' + id, 'DELETE');
  if (result) {
    showMessage('Doctor deleted.');
    loadDoctors();
  }
}

function clearForm() {
  $('doctorForm').reset();
  $('doctorId').value = '';
  $('formTitle').textContent = 'Add Doctor';
  $('cancelButton').classList.add('hidden');
}

$('cancelButton').onclick = clearForm;
$('searchForm').onsubmit = event => {
  event.preventDefault();
  loadDoctors($('search').value);
};
$('clearSearch').onclick = () => {
  $('search').value = '';
  loadDoctors();
};

loadDoctors();
