import '@testing-library/jest-dom'

// Fix React 19 + Jest crypto issue
if (typeof global.crypto === 'undefined') {
  const crypto = require('crypto')
  global.crypto = crypto.webcrypto
}

// Ensure crypto.subtle is available
if (!global.crypto.subtle) {
  const crypto = require('crypto')
  global.crypto.subtle = crypto.webcrypto.subtle
}

// Mock fetch globally
if (typeof global.fetch === 'undefined') {
  global.fetch = jest.fn()
}
