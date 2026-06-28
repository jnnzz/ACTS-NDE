function $(id) {
  return document.getElementById(id);
}

async function request(url, method = 'GET', data = null) {
  const options = {
    method: method,
    headers: { 'Content-Type': 'application/json' }
  };

  if (data) {
    options.body = JSON.stringify(data);
  }

  try {
    const response = await fetch(url, options);
    const result = await response.json();

    if (!response.ok) {
      showMessage(result.error);
      return null;
    }

    return result;
  } catch (error) {
    showMessage('Cannot connect to the server.');
    return null;
  }
}

function showMessage(message) {
  if ($('status')) {
    $('status').textContent = message;
  }
}

function safe(value) {
  const div = document.createElement('div');
  div.textContent = value ?? '';
  return div.innerHTML;
}

function dateOnly(value) {
  return String(value || '').slice(0, 10);
}

function showDateTime(value) {
  return String(value || '').replace('T', ' ').slice(0, 16);
}

function inputDateTime(value) {
  return String(value || '').replace(' ', 'T').slice(0, 16);
}
