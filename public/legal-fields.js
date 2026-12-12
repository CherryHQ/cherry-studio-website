(() => {
  const fields = document.querySelectorAll('[data-legal-field]')
  // Accept only pre-masked IDs with at most six leading and four trailing characters.
  const maskedIdPattern = /^[a-z0-9]{0,6}\*{2,}[a-z0-9]{0,4}$/i

  function applyAgreementFields() {
    // The fragment keeps customer data out of requests to the website.
    const params = new URLSearchParams(window.location.hash.slice(1))
    for (const field of fields) {
      const { legalField, placeholder } = field.dataset
      const value = params.get(legalField)?.trim() || ''
      const valid = legalField !== 'maskedIdNumber' || maskedIdPattern.test(value)
      field.textContent = value && valid ? value : placeholder
    }
  }

  applyAgreementFields()
  window.addEventListener('hashchange', applyAgreementFields)
})()
