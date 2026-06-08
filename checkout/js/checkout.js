
(function () {
  'use strict';

  /* 1. State */
  const state = {
    currentStep: 1,
    data: {
      firstName: '', lastName: '', email: '', phone: '', company: '',
      addressLine1: '', addressLine2: '', city: '', state: '', postalCode: '', country: '', sameBilling: true,
      cardholderName: '', cardNumber: '', expiry: '', cvv: '', cardType: 'credit',
      acceptTerms: false,
    },
    promo: {
      applied: false,
      code: '',
      discount: 0,
    },
    totals: {
      subtotal: 595.00,
      tax_rate: 0.08,
      shipping: 0,
    },
  };

  /* 2. DOM references  */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

  const panels = {
    1: $('#step-1'),
    2: $('#step-2'),
    3: $('#step-3'),
    4: $('#step-4'),
    loading: $('#step-loading'),
    success: $('#step-success'),
    failure: $('#step-failure'),
  };

  /* 3. Step navigation  */
  function goToStep(step) {

    Object.values(panels).forEach(p => {
      if (p) { p.hidden = true; p.classList.remove('active'); }
    });

    // Show target
    const target = panels[step];
    if (!target) return;
    target.hidden = false;
    target.classList.add('active');
    target.focus && target.setAttribute('tabindex', '-1');

    // Update nav items
    $$('.step-item').forEach(item => {
      const n = parseInt(item.dataset.step, 10);
      item.classList.remove('active', 'done');
      if (isNaN(n)) return;
      if (n === step) item.classList.add('active');
      if (n < step) item.classList.add('done');
    });

    state.currentStep = step;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* 4. Validation helpers  */
  function setError(inputId, message) {
    const input = $(`#${inputId}`);
    const error = $(`#${inputId}-error`);
    if (!input || !error) return;
    input.classList.add('error');
    input.classList.remove('valid');
    input.setAttribute('aria-invalid', 'true');
    input.setAttribute('aria-describedby', `${inputId}-error`);
    error.textContent = message;
  }

  function clearError(inputId) {
    const input = $(`#${inputId}`);
    const error = $(`#${inputId}-error`);
    if (!input || !error) return;
    input.classList.remove('error');
    input.classList.add('valid');
    input.setAttribute('aria-invalid', 'false');
    error.textContent = '';
  }

  function clearAllErrors(formId) {
    const form = $(`#${formId}`);
    if (!form) return;
    $$('.field-input', form).forEach(i => {
      i.classList.remove('error', 'valid');
      i.removeAttribute('aria-invalid');
    });
    $$('.field-error', form).forEach(e => { e.textContent = ''; });
  }

  const validators = {
    notEmpty: v => v.trim().length > 0,
    minLength: n => v => v.trim().length >= n,
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()),
    phone: v => /^[\d\s\-+().]{7,20}$/.test(v.trim()),
    cardNumber: v => luhn(v.replace(/\s/g, '')) && v.replace(/\s/g, '').length >= 13,
    expiry: v => {
      const clean = v.replace(/\s/g, '');
      const m = clean.match(/^(\d{2})\/(\d{2})$/);
      if (!m) return false;
      const mon = parseInt(m[1], 10);
      const yr = parseInt('20' + m[2], 10);
      if (mon < 1 || mon > 12) return false;
      const now = new Date();
      const expDate = new Date(yr, mon - 1, 1);
      return expDate >= new Date(now.getFullYear(), now.getMonth(), 1);
    },
    cvv: v => /^\d{3,4}$/.test(v.trim()),
  };

  function luhn(num) {
    let sum = 0, alt = false;
    for (let i = num.length - 1; i >= 0; i--) {
      let n = parseInt(num[i], 10);
      if (alt) { n *= 2; if (n > 9) n -= 9; }
      sum += n;
      alt = !alt;
    }
    return sum % 10 === 0;
  }

  function shakeField(inputId) {
    const input = $(`#${inputId}`);
    if (!input) return;
    input.classList.remove('shake');
    void input.offsetWidth;
    input.classList.add('shake');
    input.addEventListener('animationend', () => input.classList.remove('shake'), { once: true });
  }


  function addLiveValidation(inputId, validate, message) {
    const input = $(`#${inputId}`);
    if (!input) return;
    input.addEventListener('blur', () => {
      if (input.value.trim() === '') return; 
      if (!validate(input.value)) setError(inputId, message);
      else clearError(inputId);
    });
    input.addEventListener('input', () => {
      if (input.classList.contains('error')) {
        if (validate(input.value)) clearError(inputId);
      }
    });
  }

  /* 5. Form validators */
  function validateStep1() {
    let valid = true;
    const checks = [
      ['first-name', v => validators.minLength(2)(v), 'Please enter your first name.'],
      ['last-name',  v => validators.minLength(2)(v), 'Please enter your last name.'],
      ['email',      validators.email,                  'Please enter a valid email address.'],
      ['phone',      validators.phone,                  'Please enter a valid phone number.'],
    ];

    checks.forEach(([id, fn, msg]) => {
      const input = $(`#${id}`);
      if (!input) return;
      if (!input.value.trim()) {
        setError(id, 'This field is required.');
        shakeField(id);
        valid = false;
      } else if (!fn(input.value)) {
        setError(id, msg);
        shakeField(id);
        valid = false;
      } else {
        clearError(id);
      }
    });

    if (valid) {
      state.data.firstName = $('#first-name').value.trim();
      state.data.lastName  = $('#last-name').value.trim();
      state.data.email     = $('#email').value.trim();
      state.data.phone     = $('#phone').value.trim();
      state.data.company   = $('#company').value.trim();
    }

    return valid;
  }

  function validateStep2() {
    let valid = true;
    const checks = [
      ['address-line1', v => validators.minLength(4)(v), 'Please enter a valid street address.'],
      ['city',          v => validators.minLength(2)(v), 'Please enter your city.'],
      ['state',         v => validators.minLength(2)(v), 'Please enter your state or province.'],
      ['postal-code',   v => validators.minLength(3)(v), 'Please enter a valid postal code.'],
      ['country',       v => v.trim() !== '',            'Please select a country.'],
    ];

    checks.forEach(([id, fn, msg]) => {
      const input = $(`#${id}`);
      if (!input) return;
      if (!input.value.trim()) {
        setError(id, 'This field is required.');
        shakeField(id);
        valid = false;
      } else if (!fn(input.value)) {
        setError(id, msg);
        shakeField(id);
        valid = false;
      } else {
        clearError(id);
      }
    });

    if (valid) {
      state.data.addressLine1 = $('#address-line1').value.trim();
      state.data.addressLine2 = $('#address-line2').value.trim();
      state.data.city         = $('#city').value.trim();
      state.data.state        = $('#state').value.trim();
      state.data.postalCode   = $('#postal-code').value.trim();
      state.data.country      = $('#country').value.trim();
      state.data.sameBilling  = $('#same-billing').checked;
    }

    return valid;
  }

  function validateStep3() {
    let valid = true;
    const checks = [
      ['cardholder-name', v => validators.minLength(3)(v), 'Please enter the name on your card.'],
      ['card-number',     validators.cardNumber,            'Please enter a valid card number.'],
      ['expiry',          validators.expiry,                'Please enter a valid expiry date (MM/YY).'],
      ['cvv',             validators.cvv,                   'Please enter a valid CVV.'],
    ];

    checks.forEach(([id, fn, msg]) => {
      const input = $(`#${id}`);
      if (!input) return;
      if (!input.value.trim()) {
        setError(id, 'This field is required.');
        shakeField(id);
        valid = false;
      } else if (!fn(input.value)) {
        setError(id, msg);
        shakeField(id);
        valid = false;
      } else {
        clearError(id);
      }
    });

    if (valid) {
      state.data.cardholderName = $('#cardholder-name').value.trim();
      state.data.cardNumber     = $('#card-number').value.trim();
      state.data.expiry         = $('#expiry').value.trim();
      state.data.cvv            = $('#cvv').value.trim();
    }

    return valid;
  }

  /*  6. Card formatting & live preview  */
  function formatCardNumber(value) {
    const cleaned = value.replace(/\D/g, '').slice(0, 16);
    return cleaned.replace(/(.{4})/g, '$1  ').trim();
  }

  function formatExpiry(value) {
    const cleaned = value.replace(/\D/g, '').slice(0, 4);
    if (cleaned.length >= 3) return cleaned.slice(0, 2) + ' / ' + cleaned.slice(2);
    return cleaned;
  }

  function detectCardBrand(number) {
    const n = number.replace(/\s/g, '');
    if (/^4/.test(n)) return 'visa';
    if (/^5[1-5]/.test(n) || /^2[2-7]/.test(n)) return 'mc';
    if (/^3[47]/.test(n)) return 'amex';
    return null;
  }

  function updateCardBrandUI(brand) {
    $$('.card-icon').forEach(ic => ic.classList.remove('active'));
    if (brand === 'visa')  { $('#card-icon-visa').classList.add('active'); }
    if (brand === 'mc')    { $('#card-icon-mc').classList.add('active'); }
    if (brand === 'amex')  { $('#card-icon-amex').classList.add('active'); }
  }

  function updateCardPreview() {
    const num  = $('#card-number')?.value   || '';
    const name = $('#cardholder-name')?.value || '';
    const exp  = $('#expiry')?.value        || '';

    const previewNum  = num  || '0000  0000  0000  0000';
    const previewName = name.toUpperCase() || 'YOUR NAME';
    const previewExp  = exp  || 'MM / YY';

    const pNum  = $('#preview-number');
    const pName = $('#preview-name');
    const pExp  = $('#preview-expiry');
    const pType = $('#preview-type');

    if (pNum)  pNum.textContent  = previewNum;
    if (pName) pName.textContent = previewName;
    if (pExp)  pExp.textContent  = previewExp;
    if (pType) pType.textContent = state.data.cardType.toUpperCase();
  }

  function initCardFormatters() {
    const cardNumberInput = $('#card-number');
    if (cardNumberInput) {
      cardNumberInput.addEventListener('input', e => {
        const pos = e.target.selectionStart;
        const raw = e.target.value.replace(/\D/g, '').slice(0, 16);
        const formatted = raw.replace(/(.{4})/g, '$1  ').trim();
        e.target.value = formatted;
        const brand = detectCardBrand(raw);
        updateCardBrandUI(brand);
        updateCardPreview();
      });
    }

    const expiryInput = $('#expiry');
    if (expiryInput) {
      expiryInput.addEventListener('input', e => {
        const raw = e.target.value.replace(/\D/g, '').slice(0, 4);
        if (raw.length >= 3) {
          e.target.value = raw.slice(0, 2) + ' / ' + raw.slice(2);
        } else {
          e.target.value = raw;
        }
        updateCardPreview();
      });
    }

    const cvvInput = $('#cvv');
    if (cvvInput) {
      cvvInput.addEventListener('input', e => {
        e.target.value = e.target.value.replace(/\D/g, '').slice(0, 4);
      });
    }

    const nameInput = $('#cardholder-name');
    if (nameInput) {
      nameInput.addEventListener('input', () => updateCardPreview());
    }
  }

  /*  7. Promo code */
  const PROMO_CODES = {
    'MAISON10':  { pct: 0.10, label: '10% off' },
    'WELCOME20': { pct: 0.20, label: '20% off' },
    'SAVE15':    { pct: 0.15, label: '15% off' },
  };

  function computeTotals() {
    const { subtotal, tax_rate } = state.totals;
    const discount = state.promo.applied ? Math.round(subtotal * state.promo.discount * 100) / 100 : 0;
    const afterDiscount = subtotal - discount;
    const tax = Math.round(afterDiscount * tax_rate * 100) / 100;
    const total = afterDiscount + tax;
    return { subtotal, discount, tax, total };
  }

  function renderTotals() {
    const { discount, tax, total } = computeTotals();

    const taxEl    = $('#tax-value');
    const totalEl  = $('#grand-total');
    const discRow  = $('#discount-row');
    const discVal  = $('#discount-value');
    const discCode = $('#promo-code-display');

    if (taxEl)   taxEl.textContent   = `$${tax.toFixed(2)}`;
    if (totalEl) totalEl.textContent = `$${total.toFixed(2)}`;

    if (discRow) {
      if (state.promo.applied && discount > 0) {
        discRow.classList.add('visible');
        discRow.hidden = false;
        if (discVal)  discVal.textContent  = `-$${discount.toFixed(2)}`;
        if (discCode) discCode.textContent = `(${state.promo.code})`;
      } else {
        discRow.classList.remove('visible');
        discRow.hidden = true;
      }
    }
  }

  function initPromo() {
    const applyBtn = $('#apply-promo');
    const input    = $('#promo-code');
    const msg      = $('#promo-message');

    if (!applyBtn || !input || !msg) return;

    applyBtn.addEventListener('click', () => {
      const code = input.value.trim().toUpperCase();
      if (!code) {
        msg.textContent = 'Please enter a promo code.';
        msg.className   = 'promo-message error';
        return;
      }

      if (state.promo.applied) {
        msg.textContent = `Code "${state.promo.code}" already applied.`;
        msg.className   = 'promo-message error';
        return;
      }

      const promo = PROMO_CODES[code];
      if (!promo) {
        msg.textContent = 'Invalid promo code. Please try again.';
        msg.className   = 'promo-message error';
        return;
      }

      state.promo.applied  = true;
      state.promo.code     = code;
      state.promo.discount = promo.pct;

      msg.textContent = `✓ ${promo.label} applied!`;
      msg.className   = 'promo-message success';
      input.disabled  = true;
      applyBtn.disabled = true;
      applyBtn.textContent = 'Applied';

      renderTotals();
    });
  }

  /*  8. rendering */
  function renderReview() {
    const d = state.data;
    const { discount, tax, total } = computeTotals();

    // Contact
    const contactEl = $('#review-contact');
    if (contactEl) {
      contactEl.innerHTML = `
        <strong>${d.firstName} ${d.lastName}</strong><br>
        ${d.email}<br>
        ${d.phone}
        ${d.company ? `<br>${d.company}` : ''}
      `;
    }

    // Address
    const addrEl = $('#review-address');
    if (addrEl) {
      const countryName = getCountryName(d.country);
      addrEl.innerHTML = `
        ${d.addressLine1}${d.addressLine2 ? ', ' + d.addressLine2 : ''}<br>
        ${d.city}, ${d.state} ${d.postalCode}<br>
        ${countryName}
        ${d.sameBilling ? '<br><em style="color:var(--text-muted);font-size:12px;">Billing address same as shipping</em>' : ''}
      `;
    }

    // Payment
    const paymentEl = $('#review-payment');
    if (paymentEl) {
      const masked = '•••• •••• •••• ' + d.cardNumber.replace(/\s/g, '').slice(-4);
      paymentEl.innerHTML = `
        <strong>${capitalize(d.cardType)} Card</strong><br>
        ${masked}<br>
        Expires ${d.expiry}
      `;
    }
  }

  function getCountryName(code) {
    const map = { US: 'United States', GB: 'United Kingdom', FR: 'France', DE: 'Germany',
      IT: 'Italy', ES: 'Spain', CA: 'Canada', AU: 'Australia', JP: 'Japan',
      SG: 'Singapore', AE: 'UAE', LB: 'Lebanon', OTHER: 'Other' };
    return map[code] || code;
  }

  function capitalize(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  /* 9. Payment submission */
  function simulatePayment() {
    return new Promise((resolve, reject) => {
     
      const delay = 2000 + Math.random() * 1000;

      setTimeout(() => {
   
        const rawNum = state.data.cardNumber.replace(/\s/g, '');
        if (rawNum === '4111111111111111' || rawNum.startsWith('411111')) {
          resolve({ orderId: generateOrderId() });
        } else {
          reject(new Error('Payment declined'));
        }
      }, delay);
    });
  }

  function generateOrderId() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let id = '';
    for (let i = 0; i < 8; i++) id += chars[Math.floor(Math.random() * chars.length)];
    return 'MSN-' + id;
  }

  function handleSubmitOrder() {
    const termsCheck = $('#accept-terms');
    const termsError = $('#terms-error');
    if (!termsCheck?.checked) {
      if (termsError) termsError.textContent = 'You must accept the terms to continue.';
      shakeField('accept-terms');
      return;
    } else {
      if (termsError) termsError.textContent = '';
    }

    goToStep('loading');
    $$('.step-item').forEach(i => i.classList.remove('active', 'done'));

    simulatePayment()
      .then(({ orderId }) => {
        const orderRef = $('#order-ref-number');
        if (orderRef) orderRef.textContent = '#' + orderId;

        const emailDisplay = $('#confirm-email-display');
        if (emailDisplay) emailDisplay.textContent = state.data.email;

        goToStep('success');
      })
      .catch(() => {
        goToStep('failure');
      });
  }

  /* 10. Event  */
  function init() {
    const form1 = $('#form-step-1');
    if (form1) {
      form1.addEventListener('submit', e => {
        e.preventDefault();
        if (validateStep1()) goToStep(2);
      });

    
      addLiveValidation('first-name', v => validators.minLength(2)(v), 'Please enter your first name.');
      addLiveValidation('last-name',  v => validators.minLength(2)(v), 'Please enter your last name.');
      addLiveValidation('email',      validators.email,                 'Please enter a valid email address.');
      addLiveValidation('phone',      validators.phone,                 'Please enter a valid phone number.');
    }


    const form2 = $('#form-step-2');
    if (form2) {
      form2.addEventListener('submit', e => {
        e.preventDefault();
        if (validateStep2()) goToStep(3);
      });

      addLiveValidation('address-line1', v => validators.minLength(4)(v), 'Please enter a valid street address.');
      addLiveValidation('city',          v => validators.minLength(2)(v), 'Please enter your city.');
      addLiveValidation('state',         v => validators.minLength(2)(v), 'Please enter your state or province.');
      addLiveValidation('postal-code',   v => validators.minLength(3)(v), 'Please enter a valid postal code.');

      const backBtn2 = $('#back-step-2');
      if (backBtn2) backBtn2.addEventListener('click', () => goToStep(1));
    }

  
    const form3 = $('#form-step-3');
    if (form3) {
      form3.addEventListener('submit', e => {
        e.preventDefault();
        if (validateStep3()) {
          renderReview();
          goToStep(4);
        }
      });

      addLiveValidation('cardholder-name', v => validators.minLength(3)(v), 'Please enter the name on your card.');
      addLiveValidation('card-number',     validators.cardNumber,            'Please enter a valid card number.');
      addLiveValidation('expiry',          validators.expiry,                'Please enter a valid expiry date.');
      addLiveValidation('cvv',             validators.cvv,                   'Please enter a valid CVV.');

      const backBtn3 = $('#back-step-3');
      if (backBtn3) backBtn3.addEventListener('click', () => goToStep(2));

      // Card type buttons
      $$('.card-type-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          $$('.card-type-btn').forEach(b => { b.classList.remove('active'); b.setAttribute('aria-pressed', 'false'); });
          btn.classList.add('active');
          btn.setAttribute('aria-pressed', 'true');
          state.data.cardType = btn.dataset.cardType;
          updateCardPreview();
        });
      });

  
      const cvvTrigger = $('#cvv-info-trigger');
      const cvvTooltip = $('#cvv-tooltip');
      if (cvvTrigger && cvvTooltip) {
        cvvTrigger.addEventListener('click', e => {
          e.stopPropagation();
          cvvTooltip.hidden = !cvvTooltip.hidden;
        });
        document.addEventListener('click', e => {
          if (!cvvTrigger.contains(e.target)) cvvTooltip.hidden = true;
        });
        cvvTrigger.addEventListener('keydown', e => {
          if (e.key === 'Escape') cvvTooltip.hidden = true;
        });
      }

      initCardFormatters();
      updateCardPreview();
    }


    const backBtn4 = $('#back-step-4');
    if (backBtn4) backBtn4.addEventListener('click', () => goToStep(3));

    const placeOrderBtn = $('#btn-place-order');
    if (placeOrderBtn) placeOrderBtn.addEventListener('click', handleSubmitOrder);


    $$('.review-edit-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const step = parseInt(btn.dataset.goto, 10);
        if (step) goToStep(step);
      });
    });


    const newOrderBtn = $('#btn-new-order');
    if (newOrderBtn) {
      newOrderBtn.addEventListener('click', () => {

        location.reload();
      });
    }


    const retryBtn = $('#btn-retry');
    if (retryBtn) {
      retryBtn.addEventListener('click', () => {
        goToStep(3);
      });
    }


    $$('.step-item[data-step]').forEach(item => {
      item.addEventListener('click', () => {
        const n = parseInt(item.dataset.step, 10);
        if (item.classList.contains('done') && n < state.currentStep) {
          goToStep(n);
        }
      });
      item.style.cursor = 'pointer';
    });

  
    initPromo();
    renderTotals();

    goToStep(1);
  }


  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
