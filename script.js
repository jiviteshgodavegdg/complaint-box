import { db } from './firebase.js';
import { collection, addDoc, getDocs, updateDoc, doc, serverTimestamp, query, orderBy } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js';

// Collection name
const COLLECTION_NAME = 'complaints';

// Elements
const requestForm = document.getElementById('requestForm');
const requestsList = document.getElementById('requestsList');
const categoryTabs = document.getElementById('categoryTabs');
const alertCount = document.getElementById('alertCount');
const urgentOnly = document.getElementById('urgentOnly');
const publicOnly = document.getElementById('publicOnly');

let allComplaints = [];
let activeCategory = 'all';

// Wire category tabs
if (categoryTabs) {
    categoryTabs.addEventListener('click', (e) => {
        if (e.target.classList.contains('tab-btn')) {
            document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
            e.target.classList.add('active');
            activeCategory = e.target.dataset.category;
            displayFilteredComplaints();
        }
    });
}

// Urgent-only toggle
if (urgentOnly) urgentOnly.addEventListener('change', () => displayFilteredComplaints());

// Form submission
requestForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const studentName = document.getElementById('studentName').value.trim();
    const department = document.getElementById('department').value.trim();
    const category = document.getElementById('category').value;
    const description = document.getElementById('description').value.trim();
    const severity = document.getElementById('severity') ? document.getElementById('severity').value : 'low';
    const isPublic = document.getElementById('isPublic') ? !!document.getElementById('isPublic').checked : true;

    try {
        await addDoc(collection(db, COLLECTION_NAME), {
            studentName,
            department,
            category,
            description,
            severity,
            isPublic,
            status: 'open',
            createdAt: serverTimestamp()
        });

        requestForm.reset();
        showSuccessMessage('Complaint submitted successfully!');
        loadRequests();
    } catch (err) {
        console.error('Error adding complaint:', err);
        alert('Failed to submit complaint. Please try again.');
    }
});

// Load complaints
async function loadRequests(){
    try {
        const q = query(collection(db, COLLECTION_NAME), orderBy('createdAt','desc'));
        const snap = await getDocs(q);
        allComplaints = [];
        snap.forEach(d => allComplaints.push({ id: d.id, data: d.data() }));
        updateAlertCount();
        displayFilteredComplaints();
    } catch (err) {
        console.error('Error loading complaints:', err);
        requestsList.innerHTML = '<div class="loading">Error loading complaints. Please refresh.</div>';
    }
}

function updateAlertCount(){
    // Count urgent (age >=7 and pending)
    const now = new Date();
    const urgentCount = allComplaints.reduce((acc, c) => {
        const ts = c.data.createdAt && c.data.createdAt.toDate ? c.data.createdAt.toDate() : new Date();
        const days = Math.floor((now - ts)/(1000*60*60*24));
        // treat legacy 'pending' as 'open'
        const status = c.data.status === 'pending' ? 'open' : c.data.status;
        if (status === 'open' && (days >= 7 || c.data.severity === 'high')) return acc+1;
        return acc;
    }, 0);
    if (alertCount) alertCount.textContent = urgentCount;
}

function displayFilteredComplaints(){
    const now = new Date();
    let filtered = allComplaints.slice();
    if (activeCategory !== 'all') filtered = filtered.filter(c => c.data.category === activeCategory);
    // compute UI-only priority and apply urgent-only filter
    filtered = filtered.map(c => {
        const ts = c.data.createdAt && c.data.createdAt.toDate ? c.data.createdAt.toDate() : new Date();
        const days = Math.floor((now - ts)/(1000*60*60*24));
        // severity can bump priority
        let priority = 'low';
        if (c.data.severity === 'high') priority = 'high';
        else if (c.data.severity === 'medium') priority = 'medium';
        else {
            if (days >=7 && (c.data.status === 'open' || c.data.status === 'pending')) priority = 'high';
            else if (days >=3 && (c.data.status === 'open' || c.data.status === 'pending')) priority = 'medium';
        }
        return {...c, uiPriority: priority, ageDays: days, submittedDate: ts.toLocaleDateString()};
    });
    if (urgentOnly && urgentOnly.checked) filtered = filtered.filter(c=>c.uiPriority==='high');
    if (publicOnly && publicOnly.checked) filtered = filtered.filter(c => c.data.isPublic !== false);

    // render
    if (filtered.length === 0) { requestsList.innerHTML = '<div class="loading">No complaints found.</div>'; return; }
    requestsList.innerHTML = '';
    filtered.forEach(item => requestsList.appendChild(makeAlertCard(item)));
}

function makeAlertCard(item){
    const data = item.data;
    const card = document.createElement('div');
    const priClass = item.uiPriority === 'high' ? 'priority-high' : item.uiPriority === 'medium' ? 'priority-medium' : 'priority-low';
    const priLabel = item.uiPriority === 'high' ? 'HIGH' : item.uiPriority === 'medium' ? 'MED' : 'LOW';
    // human-friendly age text
    const ageText = item.ageDays === 0 ? 'Just now' : item.ageDays === 1 ? '1 day' : `${item.ageDays} days`;
    // map legacy statuses
    const status = data.status === 'pending' ? 'open' : data.status;
    const statusLabel = status === 'open' ? 'OPEN' : status === 'in_progress' ? 'IN PROGRESS' : 'RESOLVED';
    const idLabel = item.id;
    // add status as a class on the card for styling (border color / emphasis)
    card.className = `alert-card ${status}`;
    // status + age text part (avoid nested template literals in the HTML template)
    const statusAgePart = (status === 'open' || status === 'in_progress') ? `Open for: ${ageText}` : ageText;

    card.innerHTML = `
        <div class="alert-top">
            <div>
                <div class="alert-title">${escapeHtml(data.department)} — ${escapeHtml(data.category)}</div>
                <div class="alert-meta">${escapeHtml(data.studentName)} • ${item.submittedDate}</div>
            </div>
            <div>
                <div class="priority-badge ${priClass}">${priLabel}</div>
                <div style="height:8px"></div>
                <div class="alert-meta">${statusLabel} • ${statusAgePart}${item.ageDays >= 7 && (status === 'open' || status === 'in_progress') ? ' • <span class="overdue-badge">Overdue</span>' : ''}</div>
                <div class="alert-meta">ID: ${idLabel} ${data.isPublic === false ? '• 🔒 Only admin' : '• Visible to everyone'}</div>
                ${status === 'open' ? '<div class="alert-meta">Expected resolution: 48 hours</div>' : ''}
            </div>
        </div>
        <div class="alert-body">${escapeHtml(data.description)}</div>
        <div class="alert-actions">
            <button class="btn-quiet" data-id="${item.id}">Details</button>
            ${status === 'open' ? `<button class="btn-resolve" data-action="in_progress" data-id="${item.id}">Mark In Progress</button><button class="btn-resolve" data-action="resolved" data-id="${item.id}">Mark Resolved</button>` : status === 'in_progress' ? `<button class="btn-resolve" data-action="resolved" data-id="${item.id}">Mark Resolved</button>` : ''}
        </div>
    `;

    // actions (wire multiple possible resolve buttons)
    const resolveButtons = card.querySelectorAll('.btn-resolve');
    resolveButtons.forEach(btn => btn.addEventListener('click', (e)=>{ const action = e.currentTarget.dataset.action || 'resolved'; updateStatus(item.id, action); }));
    const btnDetails = card.querySelector('.btn-quiet');
    if (btnDetails) btnDetails.addEventListener('click', ()=>{ openComplaintModal(item); });

    return card;
}

async function updateStatus(docId, newStatus){
    try {
        const ref = doc(db, COLLECTION_NAME, docId);
        await updateDoc(ref, { status: newStatus });
        showSuccessMessage(`Status updated to ${newStatus}`);
        loadRequests();
    } catch (err) { console.error('Error updating status:', err); alert('Failed to update status'); }
}

function showSuccessMessage(msg){
    let d = document.querySelector('.success-message');
    if (!d){ d = document.createElement('div'); d.className='success-message'; const panel = document.querySelector('.form-panel'); panel.insertBefore(d, panel.firstChild); }
    d.textContent = msg; d.classList.add('show'); setTimeout(()=>d.classList.remove('show'),3000);
}

// Complaint details modal
function openComplaintModal(item){
    const modal = document.getElementById('detailsModal');
    if (!modal) return;
    const title = modal.querySelector('.modal-title');
    const meta = modal.querySelector('.modal-meta');
    const body = modal.querySelector('.modal-body');
    title.textContent = `${item.data.department} — ${item.data.category} ${item.uiPriority ? '['+item.uiPriority.toUpperCase()+']' : ''}`;
    meta.textContent = `ID: ${item.id} • ${item.submittedDate} • ${item.data.isPublic === false ? 'Private' : 'Public'}`;
    body.textContent = item.data.description || '(No description)';
    modal.classList.add('open'); modal.setAttribute('aria-hidden','false');
    document.body.style.overflow = 'hidden';
}

function closeComplaintModal(){
    const modal = document.getElementById('detailsModal'); if (!modal) return;
    modal.classList.remove('open'); modal.setAttribute('aria-hidden','true'); document.body.style.overflow = ''; 
}

// wire modal close buttons / backdrop
document.addEventListener('click', (e)=>{
    if (e.target && (e.target.dataset && e.target.dataset.close !== undefined)) closeComplaintModal();
    if (e.target && e.target.classList && e.target.classList.contains('modal-backdrop')) closeComplaintModal();
});

function escapeHtml(t){ const div=document.createElement('div'); div.textContent = t; return div.innerHTML; }

loadRequests();
