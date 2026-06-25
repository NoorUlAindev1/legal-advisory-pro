/* ============================================================
   Legal Advisory Pro - Main JavaScript
   Full Stack Management System v2.0
   ============================================================ */

'use strict';

// ============================================================
// APP STATE
// ============================================================
const App = {
    attorneys: [],
    clients: [],
    appointments: [],
    cases: [],
    invoices: [],
    currentEditId: null,
    currentEditType: null,
    currentPage: 'dashboard',
    filters: {
        clients: 'all',
        appointments: 'all',
        cases: 'all',
        invoices: 'all'
    },
    charts: {},
    calendarDate: new Date(),
    deleteCallback: null
};

// ============================================================
// INIT
// ============================================================
document.addEventListener('DOMContentLoaded', async () => {
    setCurrentDate();
    initNavigation();
    initMobileMenu();
    initModals();
    initForms();
    initFilters();
    initSearch();
    await loadAllData();
    renderDashboard();
});

// ============================================================
// UTILITY FUNCTIONS
// ============================================================
function setCurrentDate() {
    const el = document.getElementById('currentDate');
    if (el) {
        el.textContent = new Date().toLocaleDateString('en-US', {
            weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
        });
    }
}

function fmt(date) {
    if (!date) return 'N/A';
    try {
        return new Date(date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
    } catch { return date; }
}

function fmtMoney(n) {
    if (!n && n !== 0) return '$0';
    return '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
}

function getAttorneyName(id) {
    const a = App.attorneys.find(x => x.id === id);
    return a ? a.name : 'Unassigned';
}

function generateInvoiceNumber() {
    const year = new Date().getFullYear();
    const num = String(App.invoices.length + 1).padStart(3, '0');
    return `INV-${year}-${num}`;
}

function showToast(msg, type = 'success') {
    const container = document.getElementById('toastContainer');
    const icons = { success: 'fa-check-circle', error: 'fa-times-circle', warning: 'fa-exclamation-triangle', info: 'fa-info-circle' };
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
        <i class="fas ${icons[type] || icons.info} toast-icon"></i>
        <span class="toast-msg">${msg}</span>
        <button class="toast-close" onclick="this.closest('.toast').remove()"><i class="fas fa-times"></i></button>
    `;
    container.appendChild(toast);
    setTimeout(() => {
        toast.classList.add('removing');
        setTimeout(() => toast.remove(), 300);
    }, 3500);
}

function getStatusClass(status) {
    if (!status) return '';
    return 'status-' + status.replace(/\s+/g, '-');
}

function getPriorityClass(priority) {
    if (!priority) return '';
    return 'priority-' + priority;
}

// ============================================================
// NAVIGATION
// ============================================================
function initNavigation() {
    const menuItems = document.querySelectorAll('.menu-item[data-page]');
    menuItems.forEach(item => {
        item.addEventListener('click', () => {
            navigateTo(item.dataset.page);
            document.querySelector('.sidebar')?.classList.remove('active');
            document.getElementById('sidebarOverlay')?.classList.remove('active');
        });
    });

    // Dashboard "View All" links
    document.querySelectorAll('[data-page]').forEach(el => {
        if (el.classList.contains('btn-link')) {
            el.addEventListener('click', () => navigateTo(el.dataset.page));
        }
    });
}

function navigateTo(page) {
    App.currentPage = page;
    document.querySelectorAll('.menu-item').forEach(m => m.classList.remove('active'));
    document.querySelectorAll('.content-page').forEach(p => p.classList.remove('active'));
    const activeMenu = document.querySelector(`.menu-item[data-page="${page}"]`);
    const activePage = document.getElementById(`${page}-page`);
    if (activeMenu) activeMenu.classList.add('active');
    if (activePage) activePage.classList.add('active');

    // Render on navigate
    if (page === 'dashboard') renderDashboard();
    if (page === 'attorneys') renderAttorneys();
    if (page === 'clients') renderClients();
    if (page === 'appointments') renderAppointments();
    if (page === 'cases') renderCases();
    if (page === 'billing') renderInvoices();
    if (page === 'calendar') renderCalendar();
}

// ============================================================
// MOBILE MENU
// ============================================================
function initMobileMenu() {
    const toggle = document.getElementById('mobileMenuToggle');
    const sidebar = document.querySelector('.sidebar');
    const overlay = document.getElementById('sidebarOverlay');

    toggle?.addEventListener('click', () => {
        sidebar?.classList.toggle('active');
        overlay?.classList.toggle('active');
    });

    overlay?.addEventListener('click', () => {
        sidebar?.classList.remove('active');
        overlay.classList.remove('active');
    });
}

// ============================================================
// MODALS
// ============================================================
function initModals() {
    // Generic close on backdrop click
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeAllModals();
        });
    });

    // Attorney
    document.getElementById('addAttorneyCard')?.addEventListener('click', () => openAttorneyModal());
    document.getElementById('closeModal')?.addEventListener('click', () => closeModal('attorneyModal'));
    document.getElementById('cancelBtn')?.addEventListener('click', () => closeModal('attorneyModal'));

    // Client
    document.getElementById('newClientBtn')?.addEventListener('click', () => openClientModal());
    document.getElementById('closeClientModal')?.addEventListener('click', () => closeModal('clientModal'));
    document.getElementById('cancelClientBtn')?.addEventListener('click', () => closeModal('clientModal'));

    // Appointment
    document.getElementById('newAppointmentBtn')?.addEventListener('click', () => openAppointmentModal());
    document.getElementById('closeAppointmentModal')?.addEventListener('click', () => closeModal('appointmentModal'));
    document.getElementById('cancelAppointmentBtn')?.addEventListener('click', () => closeModal('appointmentModal'));

    // Case
    document.getElementById('newCaseBtn')?.addEventListener('click', () => openCaseModal());
    document.getElementById('closeCaseModal')?.addEventListener('click', () => closeModal('caseModal'));
    document.getElementById('cancelCaseBtn')?.addEventListener('click', () => closeModal('caseModal'));

    // Invoice
    document.getElementById('newInvoiceBtn')?.addEventListener('click', () => openInvoiceModal());
    document.getElementById('closeInvoiceModal')?.addEventListener('click', () => closeModal('invoiceModal'));
    document.getElementById('cancelInvoiceBtn')?.addEventListener('click', () => closeModal('invoiceModal'));

    // View Modal
    document.getElementById('closeViewModal')?.addEventListener('click', () => closeModal('viewModal'));
    document.getElementById('closeViewModalBtn')?.addEventListener('click', () => closeModal('viewModal'));

    // Confirm Modal
    document.getElementById('closeConfirmModal')?.addEventListener('click', () => closeModal('confirmModal'));
    document.getElementById('cancelConfirmBtn')?.addEventListener('click', () => closeModal('confirmModal'));
    document.getElementById('confirmDeleteBtn')?.addEventListener('click', () => {
        if (App.deleteCallback) {
            App.deleteCallback();
            App.deleteCallback = null;
        }
        closeModal('confirmModal');
    });

    // Calendar
    document.getElementById('prevMonth')?.addEventListener('click', () => {
        App.calendarDate.setMonth(App.calendarDate.getMonth() - 1);
        renderCalendar();
    });
    document.getElementById('nextMonth')?.addEventListener('click', () => {
        App.calendarDate.setMonth(App.calendarDate.getMonth() + 1);
        renderCalendar();
    });
}

function openModal(id) {
    const modal = document.getElementById(id);
    if (modal) modal.classList.add('active');
}

function closeModal(id) {
    const modal = document.getElementById(id);
    if (modal) modal.classList.remove('active');
    App.currentEditId = null;
    App.currentEditType = null;
}

function closeAllModals() {
    document.querySelectorAll('.modal.active').forEach(m => m.classList.remove('active'));
    App.currentEditId = null;
}

function confirmDelete(message, callback) {
    document.getElementById('confirmMessage').textContent = message;
    App.deleteCallback = callback;
    openModal('confirmModal');
}

// ============================================================
// ATTORNEY MODAL
// ============================================================
function openAttorneyModal(attorney = null) {
    const form = document.getElementById('attorneyForm');
    form.reset();

    if (attorney) {
        document.getElementById('modalTitle').innerHTML = '<i class="fas fa-user-edit"></i> Edit Attorney';
        document.getElementById('attorneyName').value = attorney.name || '';
        document.getElementById('attorneyTitle').value = attorney.title || '';
        document.getElementById('attorneyEmail').value = attorney.email || '';
        document.getElementById('attorneyPhone').value = attorney.phone || '';
        document.getElementById('attorneyExperience').value = attorney.experience || '';
        document.getElementById('attorneyHourlyRate').value = attorney.hourly_rate || '';
        document.getElementById('attorneyStatus').value = attorney.status || 'Active';
        document.getElementById('attorneyCasesWon').value = attorney.cases_won || '';
        document.getElementById('attorneyBio').value = attorney.bio || '';
        App.currentEditId = attorney.id;
        App.currentEditType = 'attorney';
    } else {
        document.getElementById('modalTitle').innerHTML = '<i class="fas fa-user-plus"></i> Add Attorney';
        App.currentEditId = null;
    }

    openModal('attorneyModal');
}

// ============================================================
// CLIENT MODAL
// ============================================================
function openClientModal(client = null) {
    const form = document.getElementById('clientForm');
    form.reset();

    // Populate attorney dropdown
    const sel = document.getElementById('clientFormAttorney');
    sel.innerHTML = '<option value="">Select attorney...</option>';
    App.attorneys.forEach(a => {
        sel.innerHTML += `<option value="${a.id}">${a.name}</option>`;
    });

    if (client) {
        document.getElementById('clientModalTitle').innerHTML = '<i class="fas fa-user-edit"></i> Edit Client';
        document.getElementById('clientFormName').value = client.name || '';
        document.getElementById('clientFormEmail').value = client.email || '';
        document.getElementById('clientFormPhone').value = client.phone || '';
        document.getElementById('clientFormCity').value = client.city || '';
        document.getElementById('clientFormStatus').value = client.status || 'Active';
        document.getElementById('clientFormAttorney').value = client.attorney_id || '';
        document.getElementById('clientFormAddress').value = client.address || '';
        document.getElementById('clientFormNotes').value = client.notes || '';
        App.currentEditId = client.id;
        App.currentEditType = 'client';
    } else {
        document.getElementById('clientModalTitle').innerHTML = '<i class="fas fa-user-plus"></i> Add Client';
        App.currentEditId = null;
    }

    openModal('clientModal');
}

// ============================================================
// APPOINTMENT MODAL
// ============================================================
function openAppointmentModal(appt = null) {
    const form = document.getElementById('appointmentForm');
    form.reset();

    const sel = document.getElementById('appointmentAttorney');
    sel.innerHTML = '<option value="">Choose an attorney...</option>';
    App.attorneys.forEach(a => {
        sel.innerHTML += `<option value="${a.id}">${a.name}</option>`;
    });

    if (appt) {
        document.getElementById('appointmentModalTitle').innerHTML = '<i class="fas fa-calendar-edit"></i> Edit Appointment';
        document.getElementById('clientName').value = appt.client_name || '';
        document.getElementById('clientEmail').value = appt.client_email || '';
        document.getElementById('clientPhone').value = appt.client_phone || '';
        document.getElementById('appointmentAttorney').value = appt.attorney_id || '';
        document.getElementById('appointmentDate').value = appt.appointment_date || '';
        document.getElementById('appointmentTime').value = appt.appointment_time || '';
        document.getElementById('appointmentType').value = appt.consultation_type || '';
        document.getElementById('appointmentStatus').value = appt.status || 'Scheduled';
        document.getElementById('appointmentFee').value = appt.fee || '';
        document.getElementById('appointmentDuration').value = appt.duration || '';
        document.getElementById('appointmentNotes').value = appt.notes || '';
        App.currentEditId = appt.id;
        App.currentEditType = 'appointment';
    } else {
        document.getElementById('appointmentModalTitle').innerHTML = '<i class="fas fa-calendar-plus"></i> Schedule Appointment';
        App.currentEditId = null;
        document.getElementById('appointmentDate').value = new Date().toISOString().split('T')[0];
    }

    openModal('appointmentModal');
}

// ============================================================
// CASE MODAL
// ============================================================
function openCaseModal(caseItem = null) {
    const form = document.getElementById('caseForm');
    form.reset();

    const sel = document.getElementById('caseAttorney');
    sel.innerHTML = '<option value="">Choose an attorney...</option>';
    App.attorneys.forEach(a => {
        sel.innerHTML += `<option value="${a.id}">${a.name}</option>`;
    });

    if (caseItem) {
        document.getElementById('caseModalTitle').innerHTML = '<i class="fas fa-edit"></i> Edit Case';
        document.getElementById('caseTitle').value = caseItem.title || '';
        document.getElementById('caseClient').value = caseItem.client_name || '';
        document.getElementById('caseAttorney').value = caseItem.attorney_id || '';
        document.getElementById('caseType').value = caseItem.case_type || '';
        document.getElementById('caseStatus').value = caseItem.status || 'Open';
        document.getElementById('casePriority').value = caseItem.priority || 'Medium';
        document.getElementById('caseCourtDate').value = caseItem.court_date || '';
        document.getElementById('caseFilingDate').value = caseItem.filing_date || '';
        document.getElementById('caseEstimatedValue').value = caseItem.estimated_value || '';
        document.getElementById('caseDescription').value = caseItem.description || '';
        App.currentEditId = caseItem.id;
        App.currentEditType = 'case';
    } else {
        document.getElementById('caseModalTitle').innerHTML = '<i class="fas fa-briefcase"></i> New Case';
        App.currentEditId = null;
        document.getElementById('caseFilingDate').value = new Date().toISOString().split('T')[0];
    }

    openModal('caseModal');
}

// ============================================================
// INVOICE MODAL
// ============================================================
function openInvoiceModal(invoice = null) {
    const form = document.getElementById('invoiceForm');
    form.reset();

    const sel = document.getElementById('invoiceAttorney');
    sel.innerHTML = '<option value="">Select attorney...</option>';
    App.attorneys.forEach(a => {
        sel.innerHTML += `<option value="${a.id}">${a.name}</option>`;
    });

    if (invoice) {
        document.getElementById('invoiceModalTitle').innerHTML = '<i class="fas fa-file-invoice"></i> Edit Invoice';
        document.getElementById('invoiceNumber').value = invoice.invoice_number || '';
        document.getElementById('invoiceClient').value = invoice.client_name || '';
        document.getElementById('invoiceCase').value = invoice.case_title || '';
        document.getElementById('invoiceAttorney').value = invoice.attorney_id || '';
        document.getElementById('invoiceHours').value = invoice.hours || '';
        document.getElementById('invoiceHourlyRate').value = invoice.hourly_rate || '';
        document.getElementById('invoiceAmount').value = invoice.amount || '';
        document.getElementById('invoiceTax').value = invoice.tax || '';
        document.getElementById('invoiceIssueDate').value = invoice.issue_date || '';
        document.getElementById('invoiceDueDate').value = invoice.due_date || '';
        document.getElementById('invoiceStatus').value = invoice.status || 'Draft';
        document.getElementById('invoiceDescription').value = invoice.description || '';
        App.currentEditId = invoice.id;
        App.currentEditType = 'invoice';
    } else {
        document.getElementById('invoiceModalTitle').innerHTML = '<i class="fas fa-file-invoice"></i> New Invoice';
        App.currentEditId = null;
        document.getElementById('invoiceNumber').value = generateInvoiceNumber();
        document.getElementById('invoiceIssueDate').value = new Date().toISOString().split('T')[0];
        const dueDate = new Date();
        dueDate.setDate(dueDate.getDate() + 30);
        document.getElementById('invoiceDueDate').value = dueDate.toISOString().split('T')[0];
    }

    openModal('invoiceModal');
}

// Auto-calculate invoice amount from hours * rate
document.getElementById('invoiceHours')?.addEventListener('input', calcInvoiceAmount);
document.getElementById('invoiceHourlyRate')?.addEventListener('input', calcInvoiceAmount);

function calcInvoiceAmount() {
    const hours = parseFloat(document.getElementById('invoiceHours').value) || 0;
    const rate = parseFloat(document.getElementById('invoiceHourlyRate').value) || 0;
    if (hours && rate) {
        document.getElementById('invoiceAmount').value = (hours * rate).toFixed(2);
    }
}

// ============================================================
// FORMS
// ============================================================
function initForms() {
    document.getElementById('attorneyForm')?.addEventListener('submit', handleAttorneySubmit);
    document.getElementById('clientForm')?.addEventListener('submit', handleClientSubmit);
    document.getElementById('appointmentForm')?.addEventListener('submit', handleAppointmentSubmit);
    document.getElementById('caseForm')?.addEventListener('submit', handleCaseSubmit);
    document.getElementById('invoiceForm')?.addEventListener('submit', handleInvoiceSubmit);
}

async function handleAttorneySubmit(e) {
    e.preventDefault();
    const data = {
        name: document.getElementById('attorneyName').value.trim(),
        title: document.getElementById('attorneyTitle').value.trim(),
        email: document.getElementById('attorneyEmail').value.trim(),
        phone: document.getElementById('attorneyPhone').value.trim(),
        experience: parseInt(document.getElementById('attorneyExperience').value) || 0,
        hourly_rate: parseFloat(document.getElementById('attorneyHourlyRate').value) || 0,
        status: document.getElementById('attorneyStatus').value,
        cases_won: parseInt(document.getElementById('attorneyCasesWon').value) || 0,
        bio: document.getElementById('attorneyBio').value.trim()
    };

    const btn = e.target.querySelector('[type=submit]');
    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving...';

    try {
        if (App.currentEditId) {
            await apiPut('attorneys', App.currentEditId, data);
            showToast('Attorney updated successfully!', 'success');
        } else {
            await apiPost('attorneys', data);
            showToast('Attorney added successfully!', 'success');
        }
        closeModal('attorneyModal');
        await loadAttorneys();
        renderAttorneys();
        renderDashboardStats();
    } catch (err) {
        showToast('Failed to save attorney. Try again.', 'error');
    } finally {
        btn.disabled = false;
        btn.innerHTML = '<i class="fas fa-save"></i> Save Attorney';
    }
}

async function handleClientSubmit(e) {
    e.preventDefault();
    const data = {
        name: document.getElementById('clientFormName').value.trim(),
        email: document.getElementById('clientFormEmail').value.trim(),
        phone: document.getElementById('clientFormPhone').value.trim(),
        city: document.getElementById('clientFormCity').value.trim(),
        status: document.getElementById('clientFormStatus').value,
        attorney_id: document.getElementById('clientFormAttorney').value,
        address: document.getElementById('clientFormAddress').value.trim(),
        notes: document.getElementById('clientFormNotes').value.trim(),
        total_cases: 0,
        total_billed: 0
    };

    const btn = e.target.querySelector('[type=submit]');
    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving...';

    try {
        if (App.currentEditId) {
            const existing = App.clients.find(c => c.id === App.currentEditId);
            data.total_cases = existing?.total_cases || 0;
            data.total_billed = existing?.total_billed || 0;
            await apiPut('clients', App.currentEditId, data);
            showToast('Client updated successfully!', 'success');
        } else {
            await apiPost('clients', data);
            showToast('Client added successfully!', 'success');
        }
        closeModal('clientModal');
        await loadClients();
        renderClients();
        renderDashboardStats();
    } catch (err) {
        showToast('Failed to save client. Try again.', 'error');
    } finally {
        btn.disabled = false;
        btn.innerHTML = '<i class="fas fa-save"></i> Save Client';
    }
}

async function handleAppointmentSubmit(e) {
    e.preventDefault();
    const data = {
        client_name: document.getElementById('clientName').value.trim(),
        client_email: document.getElementById('clientEmail').value.trim(),
        client_phone: document.getElementById('clientPhone').value.trim(),
        attorney_id: document.getElementById('appointmentAttorney').value,
        appointment_date: document.getElementById('appointmentDate').value,
        appointment_time: document.getElementById('appointmentTime').value,
        consultation_type: document.getElementById('appointmentType').value,
        status: document.getElementById('appointmentStatus').value,
        fee: parseFloat(document.getElementById('appointmentFee').value) || 0,
        duration: parseInt(document.getElementById('appointmentDuration').value) || 60,
        notes: document.getElementById('appointmentNotes').value.trim()
    };

    const btn = e.target.querySelector('[type=submit]');
    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving...';

    try {
        if (App.currentEditId) {
            await apiPut('appointments', App.currentEditId, data);
            showToast('Appointment updated!', 'success');
        } else {
            await apiPost('appointments', data);
            showToast('Appointment scheduled!', 'success');
        }
        closeModal('appointmentModal');
        await loadAppointments();
        renderAppointments();
        renderDashboardStats();
    } catch (err) {
        showToast('Failed to save appointment.', 'error');
    } finally {
        btn.disabled = false;
        btn.innerHTML = '<i class="fas fa-save"></i> Save Appointment';
    }
}

async function handleCaseSubmit(e) {
    e.preventDefault();
    const data = {
        title: document.getElementById('caseTitle').value.trim(),
        client_name: document.getElementById('caseClient').value.trim(),
        attorney_id: document.getElementById('caseAttorney').value,
        case_type: document.getElementById('caseType').value,
        status: document.getElementById('caseStatus').value,
        priority: document.getElementById('casePriority').value,
        court_date: document.getElementById('caseCourtDate').value,
        filing_date: document.getElementById('caseFilingDate').value,
        estimated_value: parseFloat(document.getElementById('caseEstimatedValue').value) || 0,
        description: document.getElementById('caseDescription').value.trim(),
        hours_logged: 0
    };

    const btn = e.target.querySelector('[type=submit]');
    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving...';

    try {
        if (App.currentEditId) {
            await apiPut('cases', App.currentEditId, data);
            showToast('Case updated!', 'success');
        } else {
            await apiPost('cases', data);
            showToast('Case created!', 'success');
        }
        closeModal('caseModal');
        await loadCases();
        renderCases();
        renderDashboardStats();
        renderCharts();
    } catch (err) {
        showToast('Failed to save case.', 'error');
    } finally {
        btn.disabled = false;
        btn.innerHTML = '<i class="fas fa-save"></i> Create Case';
    }
}

async function handleInvoiceSubmit(e) {
    e.preventDefault();
    const amount = parseFloat(document.getElementById('invoiceAmount').value) || 0;
    const tax = parseFloat(document.getElementById('invoiceTax').value) || 0;
    const total = amount + (amount * tax / 100);

    const data = {
        invoice_number: document.getElementById('invoiceNumber').value.trim(),
        client_name: document.getElementById('invoiceClient').value.trim(),
        case_title: document.getElementById('invoiceCase').value.trim(),
        attorney_id: document.getElementById('invoiceAttorney').value,
        hours: parseFloat(document.getElementById('invoiceHours').value) || 0,
        hourly_rate: parseFloat(document.getElementById('invoiceHourlyRate').value) || 0,
        amount: amount,
        tax: tax,
        total: total,
        issue_date: document.getElementById('invoiceIssueDate').value,
        due_date: document.getElementById('invoiceDueDate').value,
        status: document.getElementById('invoiceStatus').value,
        description: document.getElementById('invoiceDescription').value.trim()
    };

    const btn = e.target.querySelector('[type=submit]');
    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving...';

    try {
        if (App.currentEditId) {
            await apiPut('invoices', App.currentEditId, data);
            showToast('Invoice updated!', 'success');
        } else {
            await apiPost('invoices', data);
            showToast('Invoice created!', 'success');
        }
        closeModal('invoiceModal');
        await loadInvoices();
        renderInvoices();
        renderDashboardStats();
    } catch (err) {
        showToast('Failed to save invoice.', 'error');
    } finally {
        btn.disabled = false;
        btn.innerHTML = '<i class="fas fa-save"></i> Save Invoice';
    }
}

// ============================================================
// FILTERS
// ============================================================
function initFilters() {
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const target = btn.dataset.target;
            const filter = btn.dataset.filter;

            btn.closest('.filter-bar').querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            if (target) {
                App.filters[target] = filter;
                if (target === 'clients') renderClients();
                if (target === 'appointments') renderAppointments();
                if (target === 'cases') renderCases();
                if (target === 'invoices') renderInvoices();
            }
        });
    });
}

// ============================================================
// SEARCH
// ============================================================
function initSearch() {
    const searches = [
        { id: 'searchAttorneys', render: () => renderAttorneys() },
        { id: 'searchClients', render: () => renderClients() },
        { id: 'searchAppointments', render: () => renderAppointments() },
        { id: 'searchCases', render: () => renderCases() },
        { id: 'searchInvoices', render: () => renderInvoices() }
    ];

    searches.forEach(({ id, render }) => {
        document.getElementById(id)?.addEventListener('input', render);
    });
}

function getSearchVal(id) {
    return (document.getElementById(id)?.value || '').toLowerCase().trim();
}

// ============================================================
// API FUNCTIONS
// ============================================================
async function loadAllData() {
    await Promise.allSettled([
        loadAttorneys(),
        loadClients(),
        loadAppointments(),
        loadCases(),
        loadInvoices()
    ]);
}

async function loadAttorneys() {
    try {
        const r = await apiFetch('tables/attorneys?limit=200');
        App.attorneys = r.data || [];
    } catch { App.attorneys = []; }
}

async function loadClients() {
    try {
        const r = await apiFetch('tables/clients?limit=500');
        App.clients = r.data || [];
    } catch { App.clients = []; }
}

async function loadAppointments() {
    try {
        const r = await apiFetch('tables/appointments?limit=500');
        App.appointments = r.data || [];
    } catch { App.appointments = []; }
}

async function loadCases() {
    try {
        const r = await apiFetch('tables/cases?limit=500');
        App.cases = r.data || [];
    } catch { App.cases = []; }
}

async function loadInvoices() {
    try {
        const r = await apiFetch('tables/invoices?limit=500');
        App.invoices = r.data || [];
    } catch { App.invoices = []; }
}

// ============================================================
// DASHBOARD
// ============================================================
function renderDashboard() {
    renderDashboardStats();
    renderCharts();
    renderTodayAppointments();
    renderRecentCases();
    renderRecentInvoices();
}

function renderDashboardStats() {
    // Attorneys
    const activeAtty = App.attorneys.filter(a => a.status === 'Active' || !a.status).length;
    document.getElementById('stat-attorneys').textContent = App.attorneys.length;
    document.getElementById('stat-attorneys-sub').textContent = `${activeAtty} active`;

    // Clients
    const activeClients = App.clients.filter(c => c.status === 'Active').length;
    document.getElementById('stat-clients').textContent = App.clients.length;
    document.getElementById('stat-clients-sub').textContent = `${activeClients} active`;

    // Cases
    const activeCases = App.cases.filter(c => c.status === 'Open' || c.status === 'In Progress').length;
    document.getElementById('stat-cases').textContent = activeCases;
    document.getElementById('stat-cases-sub').textContent = `${App.cases.length} total cases`;

    // Appointments
    const upcoming = App.appointments.filter(a => a.status === 'Scheduled' || a.status === 'Confirmed').length;
    document.getElementById('stat-appointments').textContent = App.appointments.length;
    document.getElementById('stat-appointments-sub').textContent = `${upcoming} upcoming`;

    // Revenue
    const paidInvoices = App.invoices.filter(i => i.status === 'Paid');
    const revenue = paidInvoices.reduce((s, i) => s + (parseFloat(i.total) || 0), 0);
    document.getElementById('stat-revenue').textContent = fmtMoney(revenue);
    document.getElementById('stat-revenue-sub').textContent = `${paidInvoices.length} paid invoices`;

    // Pending invoices
    const pendingInvoices = App.invoices.filter(i => i.status === 'Sent' || i.status === 'Overdue' || i.status === 'Draft');
    const pendingAmt = pendingInvoices.reduce((s, i) => s + (parseFloat(i.total) || 0), 0);
    document.getElementById('stat-pending').textContent = pendingInvoices.length;
    document.getElementById('stat-pending-sub').textContent = `${fmtMoney(pendingAmt)} owed`;
}

function renderCharts() {
    renderCaseTypeChart();
    renderCaseStatusChart();
}

function renderCaseTypeChart() {
    const ctx = document.getElementById('caseTypeChart');
    if (!ctx) return;

    if (App.charts.caseType) App.charts.caseType.destroy();

    const types = {};
    App.cases.forEach(c => {
        types[c.case_type] = (types[c.case_type] || 0) + 1;
    });

    if (Object.keys(types).length === 0) {
        ctx.parentElement.innerHTML = '<div class="no-data-mini" style="padding:40px;"><i class="fas fa-chart-pie" style="font-size:32px;color:#E2E8F0;display:block;margin-bottom:10px;"></i>No cases yet</div>';
        return;
    }

    const colors = ['#B1275D','#2196F3','#4CAF50','#FF9800','#9C27B0','#00BCD4','#E91E63','#607D8B'];

    App.charts.caseType = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: Object.keys(types),
            datasets: [{
                data: Object.values(types),
                backgroundColor: colors.slice(0, Object.keys(types).length),
                borderWidth: 2,
                borderColor: '#fff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { position: 'right', labels: { font: { family: 'Inter', size: 12 }, padding: 12 } }
            }
        }
    });
}

function renderCaseStatusChart() {
    const ctx = document.getElementById('caseStatusChart');
    if (!ctx) return;

    if (App.charts.caseStatus) App.charts.caseStatus.destroy();

    const statuses = ['Open', 'In Progress', 'Pending', 'Closed', 'Won', 'Lost'];
    const counts = statuses.map(s => App.cases.filter(c => c.status === s).length);
    const colors = ['#10B981','#3B82F6','#F59E0B','#6B7280','#8B5CF6','#EF4444'];

    if (App.cases.length === 0) {
        ctx.parentElement.innerHTML = '<div class="no-data-mini" style="padding:40px;"><i class="fas fa-chart-bar" style="font-size:32px;color:#E2E8F0;display:block;margin-bottom:10px;"></i>No cases yet</div>';
        return;
    }

    App.charts.caseStatus = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: statuses,
            datasets: [{
                label: 'Cases',
                data: counts,
                backgroundColor: colors,
                borderRadius: 6,
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: { stepSize: 1, font: { family: 'Inter' } },
                    grid: { color: 'rgba(0,0,0,0.04)' }
                },
                x: {
                    ticks: { font: { family: 'Inter', size: 11 } },
                    grid: { display: false }
                }
            }
        }
    });
}

function renderTodayAppointments() {
    const el = document.getElementById('todayAppointments');
    if (!el) return;
    const today = new Date().toISOString().split('T')[0];
    const todayAppts = App.appointments.filter(a => a.appointment_date === today);

    if (todayAppts.length === 0) {
        el.innerHTML = '<div class="no-data-mini"><i class="fas fa-calendar-times"></i> No appointments today</div>';
        return;
    }

    el.innerHTML = todayAppts.slice(0, 5).map(a => `
        <div class="activity-item">
            <div class="activity-dot" style="background:${a.status === 'Cancelled' ? '#EF4444' : '#B1275D'};"></div>
            <div class="activity-content">
                <div class="activity-title">${a.client_name}</div>
                <div class="activity-sub"><i class="fas fa-clock"></i> ${a.appointment_time || 'TBD'} · ${getAttorneyName(a.attorney_id)}</div>
            </div>
            <span class="status-badge ${getStatusClass(a.status)}" style="font-size:11px;">${a.status}</span>
        </div>
    `).join('');
}

function renderRecentCases() {
    const el = document.getElementById('recentCases');
    if (!el) return;
    if (App.cases.length === 0) {
        el.innerHTML = '<div class="no-data-mini"><i class="fas fa-briefcase"></i> No cases yet</div>';
        return;
    }

    const sorted = [...App.cases].sort((a, b) => (b.created_at || 0) - (a.created_at || 0));
    el.innerHTML = sorted.slice(0, 5).map(c => `
        <div class="activity-item">
            <div class="activity-dot" style="background:#2196F3;"></div>
            <div class="activity-content">
                <div class="activity-title">${c.title}</div>
                <div class="activity-sub">${c.client_name} · ${c.case_type || 'N/A'}</div>
            </div>
            <span class="status-badge ${getStatusClass(c.status)}" style="font-size:11px;">${c.status}</span>
        </div>
    `).join('');
}

function renderRecentInvoices() {
    const el = document.getElementById('recentInvoices');
    if (!el) return;
    if (App.invoices.length === 0) {
        el.innerHTML = '<div class="no-data-mini"><i class="fas fa-file-invoice"></i> No invoices yet</div>';
        return;
    }

    const sorted = [...App.invoices].sort((a, b) => (b.created_at || 0) - (a.created_at || 0));
    el.innerHTML = sorted.slice(0, 5).map(i => `
        <div class="activity-item">
            <div class="activity-dot" style="background:#4CAF50;"></div>
            <div class="activity-content">
                <div class="activity-title">${i.invoice_number || 'Invoice'}</div>
                <div class="activity-sub">${i.client_name} · ${fmtMoney(i.total)}</div>
            </div>
            <span class="status-badge ${getStatusClass(i.status)}" style="font-size:11px;">${i.status}</span>
        </div>
    `).join('');
}

// ============================================================
// ATTORNEYS
// ============================================================
const ATTORNEY_PHOTOS = {
    'Sarah Mitchell': 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&h=200&fit=crop&q=80',
    'Michael Chen': 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop&q=80',
    'Emily Rodriguez': 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=200&h=200&fit=crop&q=80',
    'David Thompson': 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=200&h=200&fit=crop&q=80',
    'Robert Anderson': 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&h=200&fit=crop&q=80'
};

function renderAttorneys() {
    const grid = document.getElementById('attorneysGrid');
    const addCard = document.getElementById('addAttorneyCard');
    const search = getSearchVal('searchAttorneys');

    let attorneys = App.attorneys;
    if (search) {
        attorneys = attorneys.filter(a =>
            a.name?.toLowerCase().includes(search) ||
            a.title?.toLowerCase().includes(search) ||
            a.email?.toLowerCase().includes(search)
        );
    }

    // Clear and re-add add card
    grid.innerHTML = '';
    grid.appendChild(addCard);

    if (attorneys.length === 0 && !search) return;

    if (attorneys.length === 0) {
        const empty = document.createElement('div');
        empty.className = 'empty-state';
        empty.innerHTML = '<i class="fas fa-search"></i><h3>No Results</h3><p>No attorneys match your search.</p>';
        grid.insertBefore(empty, addCard);
        return;
    }

    attorneys.forEach(attorney => {
        const initials = (attorney.name || 'A').split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
        const photoUrl = attorney.photo_url || ATTORNEY_PHOTOS[attorney.name];
        const avatar = photoUrl
            ? `<img src="${photoUrl}" alt="${attorney.name}" onerror="this.style.display='none';this.nextSibling.style.display='flex'"><span style="display:none;font-size:36px;font-weight:700;">${initials}</span>`
            : initials;

        const statusClass = 'badge-' + (attorney.status || 'Active').replace(/\s+/g, '-');
        const casesWon = attorney.cases_won || 0;
        const exp = attorney.experience || 0;

        const card = document.createElement('div');
        card.className = 'attorney-card';
        card.innerHTML = `
            <span class="attorney-status-badge ${statusClass}">${attorney.status || 'Active'}</span>
            <div class="attorney-avatar">${avatar}</div>
            <div class="attorney-info">
                <div class="attorney-name">${attorney.name}</div>
                <div class="attorney-title">${attorney.title}</div>
                <div class="attorney-contact">
                    <div class="contact-item"><i class="fas fa-envelope"></i><span>${attorney.email}</span></div>
                    <div class="contact-item"><i class="fas fa-phone"></i><span>${attorney.phone}</span></div>
                    ${attorney.hourly_rate ? `<div class="contact-item"><i class="fas fa-dollar-sign"></i><span>$${attorney.hourly_rate}/hr</span></div>` : ''}
                </div>
                <div class="attorney-stats">
                    <div class="atty-stat"><div class="atty-stat-val">${exp}</div><div class="atty-stat-label">Yrs Exp</div></div>
                    <div class="atty-stat"><div class="atty-stat-val">${casesWon}</div><div class="atty-stat-label">Won</div></div>
                    <div class="atty-stat"><div class="atty-stat-val">${App.cases.filter(c => c.attorney_id === attorney.id).length}</div><div class="atty-stat-label">Cases</div></div>
                </div>
            </div>
            <div class="attorney-actions">
                <button class="btn btn-secondary" onclick="openAttorneyModal(App.attorneys.find(a=>a.id==='${attorney.id}'))">
                    <i class="fas fa-edit"></i> Edit
                </button>
                <button class="btn btn-danger" onclick="deleteAttorney('${attorney.id}', '${(attorney.name || '').replace(/'/g, "\\'")}')">
                    <i class="fas fa-trash"></i> Delete
                </button>
            </div>
        `;
        grid.insertBefore(card, addCard);
    });
}

async function deleteAttorney(id, name) {
    confirmDelete(`Delete attorney "${name}"? This cannot be undone.`, async () => {
        try {
            await apiDelete('attorneys', id);
            await loadAttorneys();
            renderAttorneys();
            renderDashboardStats();
            showToast('Attorney deleted.', 'info');
        } catch {
            showToast('Failed to delete attorney.', 'error');
        }
    });
}

// ============================================================
// CLIENTS
// ============================================================
function renderClients() {
    const tbody = document.getElementById('clientsTableBody');
    const search = getSearchVal('searchClients');
    const filter = App.filters.clients;

    let clients = App.clients;
    if (filter !== 'all') clients = clients.filter(c => c.status === filter);
    if (search) clients = clients.filter(c =>
        c.name?.toLowerCase().includes(search) ||
        c.email?.toLowerCase().includes(search) ||
        c.city?.toLowerCase().includes(search)
    );

    // Update mini stats
    document.getElementById('clientStatTotal').textContent = App.clients.length;
    document.getElementById('clientStatActive').textContent = App.clients.filter(c => c.status === 'Active').length;
    document.getElementById('clientStatProspect').textContent = App.clients.filter(c => c.status === 'Prospect').length;

    if (!tbody) return;

    if (clients.length === 0) {
        tbody.innerHTML = `<tr><td colspan="8" class="table-loading"><i class="fas fa-users" style="font-size:32px;color:#E2E8F0;display:block;margin-bottom:8px;"></i>${search || filter !== 'all' ? 'No results found' : 'No clients yet. Add your first client!'}</td></tr>`;
        return;
    }

    tbody.innerHTML = clients.map(c => `
        <tr>
            <td>
                <div style="font-weight:600;color:#1A1A2E;">${c.name}</div>
                <div style="font-size:12px;color:#94A3B8;">${c.city || ''}</div>
            </td>
            <td style="font-size:13px;">${c.email}</td>
            <td style="font-size:13px;">${c.phone}</td>
            <td style="font-size:13px;">${c.city || '—'}</td>
            <td><span class="status-badge ${getStatusClass(c.status)}">${c.status || 'Active'}</span></td>
            <td style="text-align:center;">${c.total_cases || 0}</td>
            <td style="font-weight:600;">${fmtMoney(c.total_billed)}</td>
            <td>
                <div class="table-actions">
                    <button class="btn btn-secondary btn-icon" title="View" onclick="viewClient('${c.id}')"><i class="fas fa-eye"></i></button>
                    <button class="btn btn-secondary btn-icon" title="Edit" onclick="openClientModal(App.clients.find(x=>x.id==='${c.id}'))"><i class="fas fa-edit"></i></button>
                    <button class="btn btn-danger btn-icon" title="Delete" onclick="deleteClient('${c.id}','${(c.name || '').replace(/'/g, "\\'")}')"><i class="fas fa-trash"></i></button>
                </div>
            </td>
        </tr>
    `).join('');
}

function viewClient(id) {
    const c = App.clients.find(x => x.id === id);
    if (!c) return;
    const attorney = c.attorney_id ? App.attorneys.find(a => a.id === c.attorney_id) : null;
    const clientCases = App.cases.filter(x => x.client_id === id || x.client_name?.toLowerCase() === c.name?.toLowerCase());

    document.getElementById('viewModalTitle').textContent = `Client: ${c.name}`;
    document.getElementById('viewModalBody').innerHTML = `
        <div class="detail-grid">
            <div class="detail-item"><div class="detail-label">Full Name</div><div class="detail-value fw-bold">${c.name}</div></div>
            <div class="detail-item"><div class="detail-label">Status</div><div class="detail-value"><span class="status-badge ${getStatusClass(c.status)}">${c.status || 'Active'}</span></div></div>
            <div class="detail-item"><div class="detail-label">Email</div><div class="detail-value">${c.email}</div></div>
            <div class="detail-item"><div class="detail-label">Phone</div><div class="detail-value">${c.phone}</div></div>
            <div class="detail-item"><div class="detail-label">City</div><div class="detail-value">${c.city || '—'}</div></div>
            <div class="detail-item"><div class="detail-label">Attorney</div><div class="detail-value">${attorney ? attorney.name : 'Not Assigned'}</div></div>
            <div class="detail-item"><div class="detail-label">Total Cases</div><div class="detail-value large">${clientCases.length}</div></div>
            <div class="detail-item"><div class="detail-label">Total Billed</div><div class="detail-value large text-success">${fmtMoney(c.total_billed)}</div></div>
            ${c.address ? `<div class="detail-item full-span"><div class="detail-label">Address</div><div class="detail-value">${c.address}</div></div>` : ''}
            ${c.notes ? `<div class="detail-item full-span"><div class="detail-label">Notes</div><div class="detail-value">${c.notes}</div></div>` : ''}
        </div>
    `;
    openModal('viewModal');
}

async function deleteClient(id, name) {
    confirmDelete(`Delete client "${name}"?`, async () => {
        try {
            await apiDelete('clients', id);
            await loadClients();
            renderClients();
            renderDashboardStats();
            showToast('Client deleted.', 'info');
        } catch {
            showToast('Failed to delete client.', 'error');
        }
    });
}

// ============================================================
// APPOINTMENTS
// ============================================================
function renderAppointments() {
    const list = document.getElementById('appointmentsList');
    const search = getSearchVal('searchAppointments');
    const filter = App.filters.appointments;

    let appts = App.appointments;
    if (filter !== 'all') appts = appts.filter(a => a.status === filter);
    if (search) appts = appts.filter(a =>
        a.client_name?.toLowerCase().includes(search) ||
        a.consultation_type?.toLowerCase().includes(search) ||
        getAttorneyName(a.attorney_id).toLowerCase().includes(search)
    );

    // Sort by date desc
    appts = [...appts].sort((a, b) => {
        if (a.appointment_date < b.appointment_date) return 1;
        if (a.appointment_date > b.appointment_date) return -1;
        return 0;
    });

    if (!list) return;

    if (appts.length === 0) {
        list.innerHTML = `<div class="empty-state"><i class="fas fa-calendar-times"></i><h3>No Appointments</h3><p>${search || filter !== 'all' ? 'No results match your filters.' : 'Click "New Appointment" to schedule one.'}</p></div>`;
        return;
    }

    list.innerHTML = appts.map(a => {
        const statusColors = { Scheduled: '#3B82F6', Confirmed: '#10B981', Completed: '#6B7280', Cancelled: '#EF4444', 'No-Show': '#F59E0B' };
        const color = statusColors[a.status] || '#3B82F6';

        return `
        <div class="appointment-item" style="border-left: 4px solid ${color};">
            <div class="appointment-icon"><i class="fas fa-calendar-check"></i></div>
            <div class="appointment-details">
                <h3>${a.client_name}</h3>
                <div class="appointment-meta">
                    <span><i class="fas fa-user-tie"></i> ${getAttorneyName(a.attorney_id)}</span>
                    <span><i class="fas fa-calendar"></i> ${fmt(a.appointment_date)}</span>
                    <span><i class="fas fa-clock"></i> ${a.appointment_time || 'TBD'}</span>
                    <span><i class="fas fa-tag"></i> ${a.consultation_type || 'Consultation'}</span>
                    ${a.fee ? `<span><i class="fas fa-dollar-sign"></i> ${fmtMoney(a.fee)}</span>` : ''}
                </div>
            </div>
            <div class="appointment-actions">
                <span class="status-badge ${getStatusClass(a.status)}">${a.status}</span>
                <button class="btn btn-secondary btn-icon" title="Edit" onclick="openAppointmentModal(App.appointments.find(x=>x.id==='${a.id}'))"><i class="fas fa-edit"></i></button>
                <button class="btn btn-danger btn-icon" title="Delete" onclick="deleteAppointment('${a.id}','${(a.client_name || '').replace(/'/g, "\\'")}')"><i class="fas fa-trash"></i></button>
            </div>
        </div>
        `;
    }).join('');
}

async function deleteAppointment(id, name) {
    confirmDelete(`Delete appointment for "${name}"?`, async () => {
        try {
            await apiDelete('appointments', id);
            await loadAppointments();
            renderAppointments();
            renderDashboardStats();
            showToast('Appointment deleted.', 'info');
        } catch {
            showToast('Failed to delete appointment.', 'error');
        }
    });
}

// ============================================================
// CASES
// ============================================================
const CASE_BORDER_COLORS = {
    Open: '#10B981', 'In Progress': '#3B82F6', Pending: '#F59E0B',
    Closed: '#6B7280', Won: '#8B5CF6', Lost: '#EF4444'
};

function renderCases() {
    const grid = document.getElementById('casesGrid');
    const search = getSearchVal('searchCases');
    const filter = App.filters.cases;

    let cases = App.cases;
    if (filter !== 'all') cases = cases.filter(c => c.status === filter);
    if (search) cases = cases.filter(c =>
        c.title?.toLowerCase().includes(search) ||
        c.client_name?.toLowerCase().includes(search) ||
        c.case_type?.toLowerCase().includes(search) ||
        getAttorneyName(c.attorney_id).toLowerCase().includes(search)
    );

    if (!grid) return;

    if (cases.length === 0) {
        grid.innerHTML = `<div class="empty-state"><i class="fas fa-briefcase"></i><h3>No Cases Found</h3><p>${search || filter !== 'all' ? 'No cases match your filters.' : 'Click "New Case" to create one.'}</p></div>`;
        return;
    }

    grid.innerHTML = cases.map(c => {
        const borderColor = CASE_BORDER_COLORS[c.status] || '#B1275D';
        const attorney = c.attorney_id ? App.attorneys.find(a => a.id === c.attorney_id) : null;

        return `
        <div class="case-card" style="border-left-color: ${borderColor};">
            <div class="case-header">
                <div class="case-title">${c.title}</div>
                <span class="case-priority ${getPriorityClass(c.priority || 'Medium')}">${c.priority || 'Medium'}</span>
            </div>
            <div class="case-info">
                <div class="case-info-item"><i class="fas fa-user"></i><span>${c.client_name}</span></div>
                <div class="case-info-item"><i class="fas fa-user-tie"></i><span>${attorney ? attorney.name : 'Unassigned'}</span></div>
                <div class="case-info-item"><i class="fas fa-folder"></i><span>${c.case_type || 'N/A'}</span></div>
                ${c.court_date ? `<div class="case-info-item"><i class="fas fa-gavel"></i><span>Court: ${fmt(c.court_date)}</span></div>` : ''}
                ${c.estimated_value ? `<div class="case-info-item"><i class="fas fa-dollar-sign"></i><span>Value: ${fmtMoney(c.estimated_value)}</span></div>` : ''}
            </div>
            ${c.description ? `<div class="case-description">${c.description}</div>` : ''}
            <div class="case-footer">
                <span class="status-badge ${getStatusClass(c.status)}">${c.status}</span>
                <div class="case-actions">
                    <button class="btn btn-secondary btn-icon" title="View" onclick="viewCase('${c.id}')"><i class="fas fa-eye"></i></button>
                    <button class="btn btn-secondary btn-icon" title="Edit" onclick="openCaseModal(App.cases.find(x=>x.id==='${c.id}'))"><i class="fas fa-edit"></i></button>
                    <button class="btn btn-danger btn-icon" title="Delete" onclick="deleteCase('${c.id}','${(c.title || '').replace(/'/g, "\\'")}')"><i class="fas fa-trash"></i></button>
                </div>
            </div>
        </div>
        `;
    }).join('');
}

function viewCase(id) {
    const c = App.cases.find(x => x.id === id);
    if (!c) return;
    const attorney = c.attorney_id ? App.attorneys.find(a => a.id === c.attorney_id) : null;

    document.getElementById('viewModalTitle').textContent = `Case: ${c.title}`;
    document.getElementById('viewModalBody').innerHTML = `
        <div class="detail-grid">
            <div class="detail-item full-span"><div class="detail-label">Case Title</div><div class="detail-value fw-bold" style="font-size:18px;">${c.title}</div></div>
            <div class="detail-item"><div class="detail-label">Client</div><div class="detail-value">${c.client_name}</div></div>
            <div class="detail-item"><div class="detail-label">Attorney</div><div class="detail-value">${attorney ? attorney.name : 'Unassigned'}</div></div>
            <div class="detail-item"><div class="detail-label">Status</div><div class="detail-value"><span class="status-badge ${getStatusClass(c.status)}">${c.status}</span></div></div>
            <div class="detail-item"><div class="detail-label">Priority</div><div class="detail-value"><span class="case-priority ${getPriorityClass(c.priority)}">${c.priority || 'Medium'}</span></div></div>
            <div class="detail-item"><div class="detail-label">Case Type</div><div class="detail-value">${c.case_type || '—'}</div></div>
            <div class="detail-item"><div class="detail-label">Est. Value</div><div class="detail-value text-success fw-bold">${fmtMoney(c.estimated_value)}</div></div>
            <div class="detail-item"><div class="detail-label">Filing Date</div><div class="detail-value">${fmt(c.filing_date)}</div></div>
            <div class="detail-item"><div class="detail-label">Court Date</div><div class="detail-value">${c.court_date ? fmt(c.court_date) : '—'}</div></div>
            ${c.description ? `<div class="detail-item full-span"><div class="detail-label">Description</div><div class="detail-value">${c.description}</div></div>` : ''}
        </div>
    `;
    openModal('viewModal');
}

async function deleteCase(id, title) {
    confirmDelete(`Delete case "${title}"?`, async () => {
        try {
            await apiDelete('cases', id);
            await loadCases();
            renderCases();
            renderDashboardStats();
            renderCharts();
            showToast('Case deleted.', 'info');
        } catch {
            showToast('Failed to delete case.', 'error');
        }
    });
}

// ============================================================
// BILLING / INVOICES
// ============================================================
function renderInvoices() {
    const tbody = document.getElementById('invoicesTableBody');
    const search = getSearchVal('searchInvoices');
    const filter = App.filters.invoices;

    let invoices = App.invoices;
    if (filter !== 'all') invoices = invoices.filter(i => i.status === filter);
    if (search) invoices = invoices.filter(i =>
        i.invoice_number?.toLowerCase().includes(search) ||
        i.client_name?.toLowerCase().includes(search) ||
        i.case_title?.toLowerCase().includes(search)
    );

    // Billing stats
    const paid = App.invoices.filter(i => i.status === 'Paid').reduce((s, i) => s + (parseFloat(i.total) || 0), 0);
    const pending = App.invoices.filter(i => i.status === 'Sent').reduce((s, i) => s + (parseFloat(i.total) || 0), 0);
    const overdue = App.invoices.filter(i => i.status === 'Overdue').reduce((s, i) => s + (parseFloat(i.total) || 0), 0);
    const total = App.invoices.reduce((s, i) => s + (parseFloat(i.total) || 0), 0);

    document.getElementById('billingPaid').textContent = fmtMoney(paid);
    document.getElementById('billingPending').textContent = fmtMoney(pending);
    document.getElementById('billingOverdue').textContent = fmtMoney(overdue);
    document.getElementById('billingTotal').textContent = fmtMoney(total);

    if (!tbody) return;

    if (invoices.length === 0) {
        tbody.innerHTML = `<tr><td colspan="7" class="table-loading"><i class="fas fa-file-invoice" style="font-size:32px;color:#E2E8F0;display:block;margin-bottom:8px;"></i>${search || filter !== 'all' ? 'No results found' : 'No invoices yet'}</td></tr>`;
        return;
    }

    tbody.innerHTML = invoices.map(i => `
        <tr>
            <td><span style="font-weight:700;color:#B1275D;">${i.invoice_number || '—'}</span></td>
            <td>
                <div style="font-weight:600;">${i.client_name}</div>
                ${i.case_title ? `<div style="font-size:12px;color:#94A3B8;">${i.case_title}</div>` : ''}
            </td>
            <td style="font-size:13px;">${i.case_title || '—'}</td>
            <td style="font-weight:700;">${fmtMoney(i.total)}</td>
            <td><span class="status-badge ${getStatusClass(i.status)}">${i.status}</span></td>
            <td style="font-size:13px;">${fmt(i.due_date)}</td>
            <td>
                <div class="table-actions">
                    <button class="btn btn-secondary btn-icon" title="View" onclick="viewInvoice('${i.id}')"><i class="fas fa-eye"></i></button>
                    <button class="btn btn-secondary btn-icon" title="Edit" onclick="openInvoiceModal(App.invoices.find(x=>x.id==='${i.id}'))"><i class="fas fa-edit"></i></button>
                    ${i.status !== 'Paid' ? `<button class="btn btn-success btn-icon" title="Mark Paid" onclick="markInvoicePaid('${i.id}')"><i class="fas fa-check"></i></button>` : ''}
                    <button class="btn btn-danger btn-icon" title="Delete" onclick="deleteInvoice('${i.id}','${(i.invoice_number || '').replace(/'/g, "\\'")}')"><i class="fas fa-trash"></i></button>
                </div>
            </td>
        </tr>
    `).join('');
}

function viewInvoice(id) {
    const i = App.invoices.find(x => x.id === id);
    if (!i) return;
    const attorney = i.attorney_id ? App.attorneys.find(a => a.id === i.attorney_id) : null;

    document.getElementById('viewModalTitle').textContent = `Invoice: ${i.invoice_number}`;
    document.getElementById('viewModalBody').innerHTML = `
        <div class="detail-grid">
            <div class="detail-item"><div class="detail-label">Invoice #</div><div class="detail-value fw-bold text-primary large">${i.invoice_number}</div></div>
            <div class="detail-item"><div class="detail-label">Status</div><div class="detail-value"><span class="status-badge ${getStatusClass(i.status)}">${i.status}</span></div></div>
            <div class="detail-item"><div class="detail-label">Client</div><div class="detail-value fw-bold">${i.client_name}</div></div>
            <div class="detail-item"><div class="detail-label">Attorney</div><div class="detail-value">${attorney ? attorney.name : '—'}</div></div>
            <div class="detail-item"><div class="detail-label">Case</div><div class="detail-value">${i.case_title || '—'}</div></div>
            <div class="detail-item"><div class="detail-label">Issue Date</div><div class="detail-value">${fmt(i.issue_date)}</div></div>
            <div class="detail-item"><div class="detail-label">Due Date</div><div class="detail-value">${fmt(i.due_date)}</div></div>
            <div class="detail-item"><div class="detail-label">Hours</div><div class="detail-value">${i.hours || 0} hrs @ $${i.hourly_rate || 0}/hr</div></div>
            <div class="detail-item"><div class="detail-label">Base Amount</div><div class="detail-value">${fmtMoney(i.amount)}</div></div>
            <div class="detail-item"><div class="detail-label">Tax (${i.tax || 0}%)</div><div class="detail-value">${fmtMoney((parseFloat(i.amount)||0) * (parseFloat(i.tax)||0) / 100)}</div></div>
            <div class="detail-item full-span"><div class="detail-label">Total Amount</div><div class="detail-value large text-success fw-bold">${fmtMoney(i.total)}</div></div>
            ${i.description ? `<div class="detail-item full-span"><div class="detail-label">Description</div><div class="detail-value">${i.description}</div></div>` : ''}
        </div>
    `;
    openModal('viewModal');
}

async function markInvoicePaid(id) {
    try {
        const invoice = App.invoices.find(i => i.id === id);
        if (!invoice) return;
        await apiPut('invoices', id, { ...invoice, status: 'Paid' });
        await loadInvoices();
        renderInvoices();
        renderDashboardStats();
        showToast('Invoice marked as Paid!', 'success');
    } catch {
        showToast('Failed to update invoice.', 'error');
    }
}

async function deleteInvoice(id, num) {
    confirmDelete(`Delete invoice "${num}"?`, async () => {
        try {
            await apiDelete('invoices', id);
            await loadInvoices();
            renderInvoices();
            renderDashboardStats();
            showToast('Invoice deleted.', 'info');
        } catch {
            showToast('Failed to delete invoice.', 'error');
        }
    });
}

// ============================================================
// CALENDAR
// ============================================================
function renderCalendar() {
    const grid = document.getElementById('calendarGrid');
    const title = document.getElementById('calendarMonthYear');
    if (!grid || !title) return;

    const year = App.calendarDate.getFullYear();
    const month = App.calendarDate.getMonth();

    title.textContent = new Date(year, month, 1).toLocaleDateString('en-US', { year: 'numeric', month: 'long' });

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const today = new Date();

    // Day names header
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    let html = `<div class="calendar-days-header">${dayNames.map(d => `<div class="calendar-day-header">${d}</div>`).join('')}</div>`;
    html += '<div class="calendar-cells">';

    // Previous month days
    const prevMonthDays = new Date(year, month, 0).getDate();
    for (let i = firstDay - 1; i >= 0; i--) {
        html += `<div class="calendar-cell other-month"><div class="cell-date">${prevMonthDays - i}</div></div>`;
    }

    // Current month days
    for (let day = 1; day <= daysInMonth; day++) {
        const isToday = today.getDate() === day && today.getMonth() === month && today.getFullYear() === year;
        const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

        const dayAppts = App.appointments.filter(a => a.appointment_date === dateStr);
        const dayCourtCases = App.cases.filter(c => c.court_date === dateStr);

        let eventsHtml = '';
        dayAppts.slice(0, 2).forEach(a => {
            eventsHtml += `<div class="calendar-event appointment" title="${a.client_name} - ${a.consultation_type}">${a.appointment_time || ''} ${a.client_name}</div>`;
        });
        dayCourtCases.slice(0, 1).forEach(c => {
            eventsHtml += `<div class="calendar-event court-date" title="Court: ${c.title}"><i class="fas fa-gavel"></i> ${c.title}</div>`;
        });
        if (dayAppts.length > 2) eventsHtml += `<div class="calendar-event appointment" style="opacity:0.6;">+${dayAppts.length - 2} more</div>`;

        html += `
            <div class="calendar-cell ${isToday ? 'today' : ''}">
                <div class="cell-date">${day}</div>
                ${eventsHtml}
            </div>
        `;
    }

    // Next month fill
    const totalCells = firstDay + daysInMonth;
    const remaining = totalCells % 7 === 0 ? 0 : 7 - (totalCells % 7);
    for (let i = 1; i <= remaining; i++) {
        html += `<div class="calendar-cell other-month"><div class="cell-date">${i}</div></div>`;
    }

    html += '</div>';
    grid.innerHTML = html;
}
