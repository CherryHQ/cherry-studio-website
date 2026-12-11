(() => {
  const fields = document.querySelectorAll('[data-legal-field]')

  function applyAgreementFields() {
    // The fragment keeps customer data out of requests to the website.
    const params = new URLSearchParams(window.location.hash.slice(1))
    for (const field of fields) {
      const value = params.get(field.dataset.legalField)?.trim()
      field.textContent = value || field.dataset.placeholder
    }
  }

  applyAgreementFields()
  window.addEventListener('hashchange', applyAgreementFields)
})()
