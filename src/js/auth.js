// auth.js — validação de formulários de login e cadastro
document.addEventListener('DOMContentLoaded', () => {
  const loginForm = document.getElementById('loginForm');
  const regForm = document.getElementById('registerForm');

  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('email');
      const password = document.getElementById('password');
      clearErrors();
      let valid = true;
      if (!email.value || !/\S+@\S+\.\S+/.test(email.value)) {
        showError('emailError','Insira um email válido');
        valid = false;
      }
      if (!password.value || password.value.length < 6) {
        showError('passError','Senha deve ter ao menos 6 caracteres');
        valid = false;
      }
      if (!valid) return;

      try {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: email.value, password: password.value }),
          credentials: 'include'
        });
        if (!res.ok) {
          const err = await res.json().catch(()=>({message:'Erro no login'}));
          throw new Error(err.message || 'Falha no login');
        }
        // sucesso: redireciona para dashboard ou serviços
        window.location.href = '/myappointments.html';
      } catch (err) {
        showError('emailError', err.message);
      }
    });
  }

  if (regForm) {
    regForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = document.getElementById('name');
      const email = document.getElementById('emailReg');
      const phone = document.getElementById('phone');
      const pass = document.getElementById('passwordReg');
      if (!name.value || name.value.trim().length < 3) { alert('Nome inválido'); return; }
      if (!email.value || !/\S+@\S+\.\S+/.test(email.value)) { alert('Email inválido'); return; }
      if (!pass.value || pass.value.length < 6) { alert('Senha muito curta'); return; }

      const payload = { name: name.value, email: email.value, phone: phone.value, password: pass.value };
      try {
        const res = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (!res.ok) {
          const err = await res.json().catch(()=>({message:'Erro no cadastro'}));
          throw new Error(err.message || 'Falha no cadastro');
        }
        alert('Cadastro realizado com sucesso! Faça login.');
        window.location.href = '/login.html';
      } catch (err) {
        alert('Erro: ' + err.message);
      }
    });
  }

  function showError(id, message) {
    const el = document.getElementById(id);
    if (el) el.textContent = message;
  }
  function clearErrors() {
    showError('emailError','');
    showError('passError','');
  }
});
