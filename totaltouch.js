document.getElementById('quoteForm').addEventListener('submit', function (e) {
  e.preventDefault();

  const form = e.target;
  const formData = new URLSearchParams(new FormData(form));

  fetch('/api/contact', {
    method: 'POST',
    body: formData
  })
  .then(response => response.json())
  .then(data => {
    if (data.status === 'success') {
      const popup = document.getElementById('popup');
      popup.innerText = data.message;
      popup.style.display = 'block';

      form.reset();

      setTimeout(() => {
        popup.style.display = 'none';
      }, 3000);
    } else {
      alert(data.message);
    }
  })
  .catch(error => {
    alert('Submission failed. Please try again.');
    console.error(error);
  });
});
