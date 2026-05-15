const crypto = require('crypto');

/**
 * Encrypt data using a public RSA key with OAEP + SHA-1
 * @param {string} publicKeyPem - PEM-encoded RSA public key
 * @param {string} data - Data to encrypt
 * @returns {string} - Base64-encoded encrypted output
 */
function encryptWithPublicKey(publicKeyPem, data) {
  const encryptedBuffer = crypto.publicEncrypt(
    {
      key: publicKeyPem,
      padding: crypto.constants.RSA_PKCS1_OAEP_PADDING,
      oaepHash: 'sha1' // matches OAEPWithSHA-1AndMGF1Padding
    },
    Buffer.from(data)
  );

  return encryptedBuffer.toString('base64');
}

module.exports = {
  encryptWithPublicKey
};
