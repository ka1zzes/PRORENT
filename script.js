// ========== ГЛОБАЛЬНЫЕ ПЕРЕМЕННЫЕ ==========
let clients = [];
let equipment = [];
let rentals = [];
let chart = null;

// ========== АВТОРИЗАЦИЯ ==========
function doLogin() {
    let login = document.getElementById('loginName').value;
    let pass = document.getElementById('loginPass').value;
    if (login === 'admin' && pass === 'admin123') {
        sessionStorage.setItem('auth', '1');
        document.getElementById('authModal').style.display = 'none';
        document.getElementById('mainApp').style.display = 'block';
        loadData();
        renderAll();
    } else {
        alert('Неверный логин или пароль!\n\nИспользуйте: admin / admin123');
    }
}

function logout() {
    sessionStorage.removeItem('auth');
    location.reload();
}

// ========== ЗАГРУЗКА ДАННЫХ ==========
function loadData() {
    let savedClients = localStorage.getItem('prorent_clients');
    if (savedClients) {
        clients = JSON.parse(savedClients);
    } else {
        clients = [
            { id: 1, name: 'Иванов Иван Иванович', phone: '+7-999-111-2233', email: 'ivanov@mail.ru' },
            { id: 2, name: 'Петрова Анна Сергеевна', phone: '+7-999-222-3344', email: 'petrova@mail.ru' },
            { id: 3, name: 'Сидоров Петр Алексеевич', phone: '+7-999-333-4455', email: 'sidorov@mail.ru' },
            { id: 4, name: 'Козлова Елена Дмитриевна', phone: '+7-999-444-5566', email: 'kozlov@mail.ru' },
            { id: 5, name: 'Морозов Алексей Викторович', phone: '+7-999-555-6677', email: 'morozov@mail.ru' }
        ];
        saveClients();
    }

    let savedEquipment = localStorage.getItem('prorent_equipment');
    if (savedEquipment) {
        equipment = JSON.parse(savedEquipment);
    } else {
        equipment = [
            { id: 1, name: 'Перфоратор Bosch', rate: 650, category: 'Строительная' },
            { id: 2, name: 'Бетономешалка', rate: 900, category: 'Строительная' },
            { id: 3, name: 'Газонокосилка Makita', rate: 550, category: 'Садовая' },
            { id: 4, name: 'Бензопила Stihl', rate: 700, category: 'Садовая' },
            { id: 5, name: 'Триммер', rate: 350, category: 'Садовая' },
            { id: 6, name: 'Шлифмашина', rate: 400, category: 'Строительная' },
            { id: 7, name: 'Отбойный молоток', rate: 1200, category: 'Строительная' },
            { id: 8, name: 'Ноутбук Lenovo', rate: 800, category: 'Электроника' },
            { id: 9, name: 'Проектор Epson', rate: 1000, category: 'Электроника' },
            { id: 10, name: 'Мини-экскаватор', rate: 5000, category: 'Спецтехника' }
        ];
        saveEquipment();
    }

    let savedRentals = localStorage.getItem('prorent_rentals');
    if (savedRentals) {
        rentals = JSON.parse(savedRentals);
    } else {
        rentals = [];
        saveRentals();
    }
}

function saveClients() { localStorage.setItem('prorent_clients', JSON.stringify(clients)); }
function saveEquipment() { localStorage.setItem('prorent_equipment', JSON.stringify(equipment)); }
function saveRentals() { localStorage.setItem('prorent_rentals', JSON.stringify(rentals)); }

// ========== РАСЧЁТНЫЕ ФУНКЦИИ ==========
function calcCost(rate, startDate, endDate) {
    let start = new Date(startDate);
    let end = new Date(endDate);
    let days = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
    return days * rate;
}

function calcPenalty(rate, dueDate, returnDate) {
    let due = new Date(dueDate);
    let ret = new Date(returnDate);
    if (ret <= due) return 0;
    let days = Math.ceil((ret - due) / (1000 * 60 * 60 * 24));
    return days * rate * 1.5;
}

// ========== ОТРИСОВКА ==========
function renderAll() {
    renderStats();
    renderClients();
    renderEquipment();
    renderRentals();
    fillSelectors();
    updateChart();
}

function renderStats() {
    let activeCount = rentals.filter(r => r.status === 'active').length;
    let totalRevenue = rentals.reduce((sum, r) => sum + (r.cost || 0) + (r.penalty || 0), 0);
    
    document.getElementById('statsBlock').innerHTML = `
        <div class="stat-card"><div class="stat-number">${clients.length}</div><div>Клиентов</div></div>
        <div class="stat-card"><div class="stat-number">${equipment.length}</div><div>Единиц техники</div></div>
        <div class="stat-card"><div class="stat-number">${activeCount}</div><div>Активных аренд</div></div>
        <div class="stat-card"><div class="stat-number">${totalRevenue.toLocaleString()} ₽</div><div>Общая выручка</div></div>
    `;
}

function renderClients() {
    let html = '';
    for (let c of clients) {
        html += `
            <tr>
                <td>${c.id}</td>
                <td><strong>${c.name}</strong></td>
                <td>${c.phone || '-'}</td>
                <td>${c.email || '-'}</td>
                <td>
                    <button class="btn-edit" onclick="editClient(${c.id})">✏️</button>
                    <button class="btn-danger" onclick="deleteClient(${c.id})">🗑</button>
                </td>
            </tr>
        `;
    }
    document.getElementById('clientsList').innerHTML = html;
}

function renderEquipment() {
    let html = '';
    for (let e of equipment) {
        let isRented = rentals.some(r => r.equipId === e.id && r.status === 'active');
        html += `
            <tr>
                <td>${e.id}</td>
                <td><strong>${e.name}</strong></td>
                <td>${e.rate} ₽</td>
                <td>${e.category}</td>
                <td><span class="status-badge ${isRented ? 'status-rented' : 'status-available'}">${isRented ? 'В аренде' : 'Доступна'}</span></td>
                <td>
                    <button class="btn-edit" onclick="editEquipment(${e.id})">✏️</button>
                    <button class="btn-danger" onclick="deleteEquipment(${e.id})">🗑</button>
                </td>
            </tr>
        `;
    }
    document.getElementById('equipmentList').innerHTML = html;
}

function renderRentals() {
    let activeHtml = '';
    let historyHtml = '';
    
    for (let r of rentals) {
        let client = clients.find(c => c.id === r.clientId);
        let eq = equipment.find(e => e.id === r.equipId);
        let period = `${r.start} - ${r.end}`;
        
        if (r.status === 'active') {
            activeHtml += `
                <tr>
                    <td>${client?.name || '—'}</td>
                    <td>${eq?.name || '—'}</td>
                    <td>${period}</td>
                    <td>${r.cost} ₽</td>
                    <td><button class="btn-success" onclick="returnRental(${r.id})">Вернуть</button></td>
                </tr>
            `;
        } else {
            let total = r.cost + (r.penalty || 0);
            historyHtml += `
                <td>
                    <td>${client?.name || '—'}</td>
                    <td>${eq?.name || '—'}</td>
                    <td>${period}</td>
                    <td>${r.cost} ₽</td>
                    <td>${r.penalty || 0} ₽</td>
                    <td><strong>${total.toLocaleString()} ₽</strong></td>
                </tr>
            `;
        }
    }
    
    document.getElementById('activeRentalsList').innerHTML = activeHtml || '<tr><td colspan="5">Нет активных аренд</td></tr>';
    document.getElementById('historyRentalsList').innerHTML = historyHtml || '<tr><td colspan="6">Нет истории</td></tr>';
}

function fillSelectors() {
    let clientSelect = document.getElementById('rentalClient');
    let equipSelect = document.getElementById('rentalEquipment');
    
    clientSelect.innerHTML = '<option value="">Выберите клиента</option>';
    for (let c of clients) {
        clientSelect.innerHTML += `<option value="${c.id}">${c.name}</option>`;
    }
    
    let availableEquipment = equipment.filter(e => !rentals.some(r => r.equipId === e.id && r.status === 'active'));
    equipSelect.innerHTML = '<option value="">Выберите технику</option>';
    for (let e of availableEquipment) {
        equipSelect.innerHTML += `<option value="${e.id}">${e.name} (${e.rate} ₽/день)</option>`;
    }
}

// ========== УПРАВЛЕНИЕ АРЕНДОЙ ==========
function createRental() {
    let clientId = parseInt(document.getElementById('rentalClient').value);
    let equipId = parseInt(document.getElementById('rentalEquipment').value);
    let start = document.getElementById('rentalStart').value;
    let end = document.getElementById('rentalEnd').value;
    
    if (!clientId || !equipId || !start || !end) {
        alert('Заполните все поля!');
        return;
    }
    
    let eq = equipment.find(e => e.id === equipId);
    let cost = calcCost(eq.rate, start, end);
    let newId = rentals.length ? Math.max(...rentals.map(r => r.id)) + 1 : 1;
    
    rentals.push({
        id: newId,
        clientId: clientId,
        equipId: equipId,
        start: start,
        end: end,
        cost: cost,
        penalty: 0,
        status: 'active'
    });
    
    saveRentals();
    renderAll();
    alert(`Аренда оформлена! Стоимость: ${cost} ₽`);
    
    document.getElementById('rentalStart').value = '';
    document.getElementById('rentalEnd').value = '';
}

function returnRental(id) {
    let rental = rentals.find(r => r.id === id);
    let eq = equipment.find(e => e.id === rental.equipId);
    let today = new Date().toISOString().slice(0, 10);
    let penalty = calcPenalty(eq.rate, rental.end, today);
    let total = rental.cost + penalty;
    
    if (confirm(`Вернуть технику?\n\nСтоимость аренды: ${rental.cost} ₽\nШтраф за просрочку: ${penalty} ₽\nИТОГО К ОПЛАТЕ: ${total} ₽`)) {
        rental.status = 'completed';
        rental.penalty = penalty;
        saveRentals();
        renderAll();
        alert('Возврат оформлен!');
    }
}

function clearHistory() {
    if (confirm('Очистить всю историю аренд? Это действие необратимо.')) {
        rentals = rentals.filter(r => r.status === 'active');
        saveRentals();
        renderAll();
        alert('История очищена');
    }
}

// ========== ГРАФИК ==========
function updateChart() {
    let canvas = document.getElementById('revenueChart');
    if (!canvas) return;
    
    let stats = {};
    for (let r of rentals) {
        let eq = equipment.find(e => e.id === r.equipId);
        if (eq && r.status === 'completed') {
            let amount = r.cost + (r.penalty || 0);
            stats[eq.category] = (stats[eq.category] || 0) + amount;
        }
    }
    
    let labels = Object.keys(stats);
    let data = Object.values(stats);
    
    if (labels.length === 0) {
        labels = ['Нет данных'];
        data = [1];
    }
    
    let ctx = canvas.getContext('2d');
    if (chart) chart.destroy();
    
    chart = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: labels,
            datasets: [{
                data: data,
                backgroundColor: ['#ffd966', '#28a745', '#17a2b8', '#dc3545', '#fd7e14']
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: { position: 'bottom', labels: { color: '#e0e4f0' } }
            }
        }
    });
}

// ========== КЛИЕНТЫ ==========
function openClientModal(id = null) {
    let modal = document.getElementById('clientModal');
    let title = document.getElementById('clientModalTitle');
    let idField = document.getElementById('clientId');
    let nameField = document.getElementById('clientName');
    let phoneField = document.getElementById('clientPhone');
    let emailField = document.getElementById('clientEmail');
    
    modal.style.display = 'flex';
    
    if (id) {
        let client = clients.find(c => c.id === id);
        title.innerHTML = '✏️ Редактировать клиента';
        idField.value = client.id;
        nameField.value = client.name;
        phoneField.value = client.phone || '';
        emailField.value = client.email || '';
    } else {
        title.innerHTML = '➕ Добавить клиента';
        idField.value = '';
        nameField.value = '';
        phoneField.value = '';
        emailField.value = '';
    }
}

function closeClientModal() {
    document.getElementById('clientModal').style.display = 'none';
}

function saveClient() {
    let id = document.getElementById('clientId').value;
    let name = document.getElementById('clientName').value.trim();
    let phone = document.getElementById('clientPhone').value;
    let email = document.getElementById('clientEmail').value;
    
    if (!name) {
        alert('Введите ФИО!');
        return;
    }
    
    if (id) {
        let index = clients.findIndex(c => c.id == id);
        clients[index] = { ...clients[index], name, phone, email };
    } else {
        let newId = clients.length ? Math.max(...clients.map(c => c.id)) + 1 : 1;
        clients.push({ id: newId, name, phone, email });
    }
    
    saveClients();
    renderAll();
    closeClientModal();
}

function editClient(id) {
    openClientModal(id);
}

function deleteClient(id) {
    let hasActive = rentals.some(r => r.clientId === id && r.status === 'active');
    if (hasActive) {
        alert('Нельзя удалить клиента с активной арендой!');
        return;
    }
    if (confirm('Удалить клиента?')) {
        clients = clients.filter(c => c.id !== id);
        saveClients();
        renderAll();
    }
}

// ========== ТЕХНИКА ==========
function openEquipmentModal(id = null) {
    let modal = document.getElementById('equipmentModal');
    let title = document.getElementById('equipmentModalTitle');
    let idField = document.getElementById('equipId');
    let nameField = document.getElementById('equipName');
    let rateField = document.getElementById('equipRate');
    let categoryField = document.getElementById('equipCategory');
    
    modal.style.display = 'flex';
    
    if (id) {
        let eq = equipment.find(e => e.id === id);
        title.innerHTML = '✏️ Редактировать технику';
        idField.value = eq.id;
        nameField.value = eq.name;
        rateField.value = eq.rate;
        categoryField.value = eq.category;
    } else {
        title.innerHTML = '➕ Добавить технику';
        idField.value = '';
        nameField.value = '';
        rateField.value = '';
        categoryField.value = 'Строительная';
    }
}

function closeEquipmentModal() {
    document.getElementById('equipmentModal').style.display = 'none';
}

function saveEquipment() {
    let id = document.getElementById('equipId').value;
    let name = document.getElementById('equipName').value.trim();
    let rate = parseInt(document.getElementById('equipRate').value);
    let category = document.getElementById('equipCategory').value;
    
    if (!name || !rate) {
        alert('Заполните название и ставку!');
        return;
    }
    
    if (id) {
        let index = equipment.findIndex(e => e.id == id);
        equipment[index] = { ...equipment[index], name, rate, category };
    } else {
        let newId = equipment.length ? Math.max(...equipment.map(e => e.id)) + 1 : 1;
        equipment.push({ id: newId, name, rate, category });
    }
    
    saveEquipment();
    renderAll();
    closeEquipmentModal();
}

function editEquipment(id) {
    openEquipmentModal(id);
}

function deleteEquipment(id) {
    let isRented = rentals.some(r => r.equipId === id && r.status === 'active');
    if (isRented) {
        alert('Нельзя удалить технику, которая сейчас в аренде!');
        return;
    }
    if (confirm('Удалить технику?')) {
        equipment = equipment.filter(e => e.id !== id);
        saveEquipment();
        renderAll();
    }
}

// ========== ПЕРЕКЛЮЧЕНИЕ ВКЛАДОК ==========
function showSection(section) {
    let sections = ['dashboard', 'clients', 'equipment', 'rentals', 'analytics', 'about'];
    for (let s of sections) {
        let el = document.getElementById(`section-${s}`);
        if (el) el.style.display = 'none';
    }
    document.getElementById(`section-${section}`).style.display = 'block';
    
    let navItems = document.querySelectorAll('.nav-item');
    for (let item of navItems) item.classList.remove('active');
    event.target.closest('.nav-item').classList.add('active');
    
    if (section === 'analytics') setTimeout(() => updateChart(), 100);
}

// ========== ЗАПУСК ==========
document.addEventListener('DOMContentLoaded', function() {
    if (sessionStorage.getItem('auth') === '1') {
        document.getElementById('authModal').style.display = 'none';
        document.getElementById('mainApp').style.display = 'block';
        loadData();
        renderAll();
    }
});