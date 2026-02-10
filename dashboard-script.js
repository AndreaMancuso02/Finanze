import { auth, db } from './firebase-config.js';
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { 
    collection, addDoc, query, where, onSnapshot, deleteDoc, doc, getDoc 
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

const categories = {
    income: ["Stipendio", "Extra", "Altro"],
    expense: ["Casa", "Bollette", "Alimentari", "Pranzi/Cene", "Trasporti", "Servizi", "Svago", "Shopping", "Hobby", "Altro", "Risparmi"]
};

const categoryColors = {
    "Casa": "#64ffda", "Bollette": "#ff4d4d", "Alimentari": "#ff9f43", "Pranzi/Cene": "#2ab40e", "Trasporti": "#00d2ff",
    "Servizi": "#7928ca", "Svago": "#f50057", "Shopping": "#ffcd56", "Hobby": "#4bc0c0",
    "Altro": "#8892b0", "Risparmi": "#ffc107" 
};

let transactions = [];
let savingsGoal = 1000;
let myChart = null;
let idToDelete = null;
let currentUser = null;

onAuthStateChanged(auth, (user) => {
    if (user) {
        currentUser = user;
        document.querySelector('.user-info strong').textContent = user.displayName || user.email.split('@')[0];
        initData();
    } else {
        window.location.href = "index.html";
    }
});

const initData = async () => {
    const goalDoc = await getDoc(doc(db, "goals", currentUser.uid));
    if (goalDoc.exists()) savingsGoal = goalDoc.data().value;

    const q = query(collection(db, "transactions"), where("uid", "==", currentUser.uid));
    onSnapshot(q, (snapshot) => {
        transactions = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
        renderUI();
    });
};

const renderUI = () => {
    const m = document.getElementById('month-filter').value;
    const y = document.getElementById('year-filter').value;

    const filtered = transactions.filter(t => {
        const d = new Date(t.date);
        return (m ? (d.getMonth() + 1) == m : true) && (y ? d.getFullYear() == y : true);
    });

    const incList = document.getElementById('income-list');
    const expList = document.getElementById('expense-list');
    incList.innerHTML = ''; expList.innerHTML = '';

    let totInc = 0; let totExp = 0;
    const catTotals = {};

    filtered.forEach(t => {
        const li = document.createElement('div');
        li.className = 'list-item';
        li.innerHTML = `
            <div class="item-info">
                <span class="item-desc">${t.description}</span>
                <small class="item-category">${t.date} - ${t.category}</small>
            </div>
            <div style="display:flex; align-items:center; gap:10px;">
                <strong class="${t.type === 'income' ? 'text-green' : 'text-red'}">
                    ${t.type === 'income' ? '+' : '-'} € ${t.amount.toFixed(2)}
                </strong>
                <button onclick="window.prepDelete('${t.id}')" class="btn-delete">✕</button>
            </div>
        `;

        if(t.type === 'income') {
            totInc += t.amount;
            incList.appendChild(li);
        } else {
            totExp += t.amount;
            expList.appendChild(li);
            catTotals[t.category] = (catTotals[t.category] || 0) + t.amount;
        }
    });

    document.getElementById('total-income').textContent = `€ ${totInc.toFixed(2)}`;
    document.getElementById('total-expense').textContent = `€ ${totExp.toFixed(2)}`;
    document.getElementById('total-balance').textContent = `€ ${(totInc - totExp).toFixed(2)}`;

    updateChart(catTotals);
    updateSavingsUI(totInc - totExp);
};

function updateChart(data) {
    const ctx = document.getElementById('myChart').getContext('2d');
    if (myChart) myChart.destroy();
    if (Object.keys(data).length === 0) return;
    myChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: Object.keys(data),
            datasets: [{ 
                data: Object.values(data), 
                backgroundColor: Object.keys(data).map(l => categoryColors[l] || "#8892b0"),
                borderWidth: 0 
            }]
        },
        options: { plugins: { legend: { position: 'bottom', labels: { color: '#8892b0' } } } }
    });
}

function updateSavingsUI(balance) {
    const progress = Math.min((balance / savingsGoal) * 100, 100);
    document.getElementById('progress-bar').style.width = (progress < 0 ? 0 : progress) + '%';
    document.getElementById('savings-text').textContent = `Risparmiato: € ${balance.toFixed(2)} / € ${savingsGoal}`;
}

document.getElementById('transaction-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const newTx = {
        uid: currentUser.uid,
        description: document.getElementById('description').value,
        amount: parseFloat(document.getElementById('amount').value),
        date: document.getElementById('date').value,
        type: document.getElementById('type').value,
        category: document.getElementById('category').value,
        createdAt: new Date().toISOString()
    };
    await addDoc(collection(db, "transactions"), newTx);
    e.target.reset();
});

const updateCategoryOptions = () => {
    const type = document.getElementById('type').value;
    document.getElementById('category').innerHTML = categories[type].map(c => `<option value="${c}">${c}</option>`).join('');
};
document.getElementById('type').addEventListener('change', updateCategoryOptions);
updateCategoryOptions();

window.prepDelete = (id) => {
    idToDelete = id;
    document.getElementById('delete-modal').style.display = 'flex';
};

document.getElementById('confirm-delete').addEventListener('click', async () => {
    if (idToDelete) {
        await deleteDoc(doc(db, "transactions", idToDelete));
        document.getElementById('delete-modal').style.display = 'none';
        idToDelete = null;
    }
});

document.getElementById('cancel-delete').addEventListener('click', () => {
    document.getElementById('delete-modal').style.display = 'none';
});

document.getElementById('confirm-logout').addEventListener('click', () => {
    signOut(auth).then(() => window.location.href = "index.html");
});

document.getElementById('btn-logout').addEventListener('click', () => document.getElementById('logout-modal').style.display = 'flex');
document.getElementById('btn-logout-mobile').addEventListener('click', () => document.getElementById('logout-modal').style.display = 'flex');
document.getElementById('cancel-logout').addEventListener('click', () => document.getElementById('logout-modal').style.display = 'none');

document.getElementById('month-filter').addEventListener('change', renderUI);
document.getElementById('year-filter').addEventListener('change', renderUI);