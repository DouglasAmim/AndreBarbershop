// app.js — interações gerais, serviços e agendamentos
document.addEventListener('DOMContentLoaded', () => {
  // anos no footer
  const years = document.querySelectorAll('#year, #year2, #year3');
  if (years) years.forEach(el => el.textContent = new Date().getFullYear());

  // nav toggle (mobile)
  const navToggle = document.getElementById('navToggle');
  const mainMenu = document.getElementById('mainMenu');
  if (navToggle && mainMenu) {
    navToggle.addEventListener('click', () => {
      const expanded = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!expanded));
      mainMenu.classList.toggle('show');
    });
  }

  // Carregar serviços via API
  const servicesGrid = document.getElementById('servicesGrid');
  if (servicesGrid) fetchServices();

  // Carregar agendamentos do usuário
  const appointmentsList = document.getElementById('appointmentsList');
  if (appointmentsList) fetchAppointments();

  // accessibility: focus outline for keyboard users
  document.body.addEventListener('keyup', (e) => {
    if (e.key === 'Tab') document.body.classList.add('user-is-tabbing');
  });
});

async function fetchServices() {
  const grid = document.getElementById('servicesGrid');
  grid.innerHTML = '<p>Carregando serviços…</p>';
  try {
    const res = await fetch('/api/services');
    if (!res.ok) throw new Error('Erro ao buscar serviços');
    const services = await res.json();
    grid.innerHTML = services.length ? services.map(svcCard).join('') : '<p>Nenhum serviço disponível</p>';
  } catch (err) {
    console.error(err);
    grid.innerHTML = `<p>Erro ao carregar serviços: ${err.message}</p>`;
  }
}

function svcCard(s) {
  return `
  <article class="service-card" role="article" aria-labelledby="svc-${s.id}">
    <h3 id="svc-${s.id}">${escapeHtml(s.name)}</h3>
    <p>${escapeHtml(s.description || '')}</p>
    <p><strong>R$ ${Number(s.price).toFixed(2)}</strong></p>
    <button class="btn btn-primary" onclick="startBooking(${s.id})">Agendar</button>
  </article>`;
}

function startBooking(serviceId) {
  // exemplo simples: redireciona para página de login se não autenticado
  // Aqui você poderia abrir um modal para escolher data/hora
  alert('Vamos iniciar o agendamento para o serviço ' + serviceId + '. (Funcionalidade a integrar)');
  // ex.: window.location.href = `/booking.html?service=${serviceId}`;
}

async function fetchAppointments() {
  const list = document.getElementById('appointmentsList');
  list.innerHTML = '<p>Carregando seus agendamentos…</p>';
  try {
    const res = await fetch('/api/appointments', { credentials: 'include' });
    if (!res.ok) {
      if (res.status === 401) {
        list.innerHTML = '<p>Você precisa entrar para ver seus agendamentos. <a href="/login.html">Entrar</a></p>';
        return;
      }
      throw new Error('Erro ao buscar agendamentos');
    }
    const appointments = await res.json();
    if (appointments.length === 0) list.innerHTML = '<p>Você não possui agendamentos.</p>';
    else list.innerHTML = appointments.map(apptCard).join('');
  } catch (err) {
    console.error(err);
    list.innerHTML = `<p>Erro ao carregar agendamentos: ${err.message}</p>`;
  }
}

function apptCard(a) {
  const ds = new Date(a.datetime);
  return `
  <article class="card">
    <h3>${escapeHtml(a.service_name)} — ${ds.toLocaleString()}</h3>
    <p>Profissional: ${escapeHtml(a.professional_name || '—')}</p>
    <p>Status: ${escapeHtml(a.status || 'Agendado')}</p>
    <div style="margin-top:.75rem">
      <button class="btn btn-ghost" onclick="cancelAppointment(${a.id})">Cancelar</button>
    </div>
  </article>`;
}

async function cancelAppointment(id) {
  if (!confirm('Deseja cancelar este agendamento?')) return;
  try {
    const res = await fetch(`/api/appointments/${id}/cancel`, { method: 'POST', credentials: 'include' });
    if (!res.ok) throw new Error('Não foi possível cancelar');
    alert('Agendamento cancelado.');
    fetchAppointments();
  } catch (err) {
    alert('Erro: ' + err.message);
  }
}

/* util */
function escapeHtml(s) {
  if (!s && s !== 0) return '';
  return String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}
