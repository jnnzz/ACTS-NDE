const links = {
  specialization: '/api/inquiries/doctors-by-specialization',
  age: '/api/inquiries/patients-by-age',
  patient: '/api/inquiries/consultations-by-patient',
  doctor: '/api/inquiries/consultations-by-doctor',
  date: '/api/inquiries/consultations-by-date'
};

async function loadChoices() {
  const patients = await request('/api/patients');
  const doctors = await request('/api/doctors');

  if (patients) {
    patients.forEach(patient => {
      $('patientSelect').innerHTML += `
        <option value="${patient.patID}">
          ${safe(patient.patFName)} ${safe(patient.patLName)}
        </option>
      `;
    });
  }

  if (doctors) {
    doctors.forEach(doctor => {
      $('doctorSelect').innerHTML += `
        <option value="${doctor.docID}">
          ${safe(doctor.docFName)} ${safe(doctor.docLName)}
        </option>
      `;
    });
  }
}

document.querySelectorAll('[data-query]').forEach(form => {
  form.onsubmit = async event => {
    event.preventDefault();

    const values = new URLSearchParams(new FormData(form));
    const data = await request(links[form.dataset.query] + '?' + values);

    if (data) {
      showMessage(data.length + ' record(s) found.');
      showResults(data);
    }
  };
});

function showResults(data) {
  if (data.length === 0) {
    $('results').innerHTML = '<p>No records found.</p>';
    return;
  }

  const columns = Object.keys(data[0]);
  let headings = '';
  let rows = '';

  columns.forEach(column => {
    headings += `<th>${safe(column)}</th>`;
  });

  data.forEach(record => {
    rows += '<tr>';
    columns.forEach(column => {
      rows += `<td>${safe(record[column])}</td>`;
    });
    rows += '</tr>';
  });

  $('results').innerHTML = `
    <table border="1">
      <thead><tr>${headings}</tr></thead>
      <tbody>${rows}</tbody>
    </table>
  `;
}

loadChoices();
