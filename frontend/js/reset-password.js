function toggleResetPassword() {
  const input = document.getElementById('newPassword');

  if (input.type === 'password') {
    input.type = 'text';
  } else {
    input.type = 'password';
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('resetPasswordForm');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const params = new URLSearchParams(window.location.search);
    const token = params.get('token');

    const newPassword = document.getElementById('newPassword').value;

    try {
      const response = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          token,
          newPassword
        })
      });

      const result = await response.json();

      alert(result.message);

      if (result.success) {
        window.location.href = '/index.html';
      }

    } catch (error) {
      alert('Password reset failed');
    }
  });
});