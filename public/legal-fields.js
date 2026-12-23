(() => {
  const fields = document.querySelectorAll('[data-legal-field]')

  function applyAgreementFields() {
    // The fragment keeps customer data out of requests to the website.
    const params = new URLSearchParams(window.location.hash.slice(1))
    // Keep accepting links that use the previous field name.
    const idNumber = params.get('idNumber') ?? params.get('maskedIdNumber')
    for (const field of fields) {
      const { legalField, placeholder } = field.dataset
      const value = legalField === 'idNumber' || legalField === 'maskedIdNumber' ? idNumber : params.get(legalField)
      field.textContent = value?.trim() || placeholder
    }
  }

  applyAgreementFields()
  window.addEventListener('hashchange', applyAgreementFields)
})()
