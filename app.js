const form = document.getElementById('signupForm');
const summary = document.getElementById('error-summary');
const companySection = document.getElementById('companyFields');

const fields = {
    name: document.getElementById('name'),
    email: document.getElementById('email'),
    password: document.getElementById('password'),
    phone: document.getElementById('phone'),
    companyToggle: document.getElementById('companyToggle'),
    company: document.getElementById('company'),
    hp: document.getElementById('hp')
};

const errorEls = {
    name: document.getElementById('nameError'),
    email: document.getElementById('emailError'),
    password: document.getElementById('passwordError'),
    phone: document.getElementById('phoneError'),
    company: document.getElementById('companyError')
};

// --- Helpers ---
function setInvalid(el, msgEl) {
    const invalid = !el.checkValidity();
    el.setAttribute('aria-invalid', String(invalid));
    msgEl.textContent = el.validationMessage;
    return !invalid; 
}

// --- Validation Functions ---
const validateName = () => {
    fields.name.setCustomValidity(fields.name.value.trim().length < 2 ? 'Name must be 2+ chars.' : '');
    return setInvalid(fields.name, errorEls.name);
};

const validateEmail = () => setInvalid(fields.email, errorEls.email);

const validatePassword = () => {
    const regex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
    fields.password.setCustomValidity(!regex.test(fields.password.value) ? 'Must be 8+ chars with Upper, Lower, and Number.' : '');
    return setInvalid(fields.password, errorEls.password);
};

// --- Step 4: Autosave Logic ---
function saveDraft() {
    const draft = {
        name: fields.name.value,
        email: fields.email.value,
        phone: fields.phone.value,
        company: fields.company.value,
        isCompany: fields.companyToggle.checked
    };
    localStorage.setItem('formDraft', JSON.stringify(draft));
}

function restoreDraft() {
    const saved = localStorage.getItem('formDraft');
    if (saved) {
        const data = JSON.parse(saved);
        fields.name.value = data.name || '';
        fields.email.value = data.email || '';
        fields.phone.value = data.phone || '';
        fields.company.value = data.company || '';
        fields.companyToggle.checked = data.isCompany || false;
        companySection.hidden = !data.isCompany;
    }
}



// --- Event Listeners ---

// 1. Phone Normalization on Blur
fields.phone.addEventListener('blur', () => {
    let digits = fields.phone.value.replace(/[^0-9+]/g, '');
    if (!digits) return;
    if (digits.startsWith('0')) fields.phone.value = '+358' + digits.slice(1);
    else if (!digits.startsWith('+')) fields.phone.value = '+358' + digits;
    else fields.phone.value = digits;
});

// 2. Save draft as user types
form.addEventListener('input', saveDraft);

// 3. Toggle company section
fields.companyToggle.addEventListener('change', () => {
    companySection.hidden = !fields.companyToggle.checked;
    saveDraft();
});

// 4. Safe Submit with Fetch Demo
form.addEventListener('submit', (e) => {
    e.preventDefault();

    // Honeypot check
    if (fields.hp.value !== "") return;

    const isNameValid = validateName();
    const isEmailValid = validateEmail();
    const isPwdValid = validatePassword();

    if (isNameValid && isEmailValid && isPwdValid) {
        // Fetch Demo (Simulating server send)
        fetch('https://jsonplaceholder.typicode.com/posts', {
            method: 'POST',
            body: JSON.stringify({ name: fields.name.value, email: fields.email.value }),
            headers: { 'Content-type': 'application/json; charset=UTF-8' }
        })
        .then(res => res.json())
        .then(data => {
            alert('Registration Successful! (ID: ' + data.id + ')');
            localStorage.removeItem('formDraft'); 
            form.reset();
            companySection.hidden = true;
            summary.classList.add('visually-hidden');
        });
    } else {
        summary.classList.remove('visually-hidden');
        summary.innerHTML = 'Please correct the errors above.';
        summary.focus();
    }
});

// Run restoration on page load
restoreDraft();



