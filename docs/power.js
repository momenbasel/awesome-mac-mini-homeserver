(() => {
  const panel = document.getElementById('power');
  const watts = document.getElementById('watts');
  const rate = document.getElementById('rate');
  const energy = document.getElementById('energy');
  const cost = document.getElementById('cost');
  const error = document.getElementById('power-error');
  const format = new Intl.NumberFormat(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  function calculate() {
    const kwh = watts.valueAsNumber * 24 * 365 / 1000;
    const total = kwh * rate.valueAsNumber;
    watts.setAttribute('aria-invalid', !watts.validity.valid || !Number.isFinite(kwh));
    rate.setAttribute('aria-invalid', !rate.validity.valid || (Number.isFinite(kwh) && !Number.isFinite(total)));

    if (!watts.validity.valid || !rate.validity.valid || !Number.isFinite(total)) {
      energy.textContent = '';
      cost.textContent = '';
      error.textContent = 'Enter a valid number of zero or more in both fields.';
      return;
    }
    error.textContent = '';
    energy.textContent = format.format(kwh) + ' kWh';
    cost.textContent = format.format(total);
  }

  panel.addEventListener('input', calculate);
  calculate();
  panel.hidden = false;
})();
