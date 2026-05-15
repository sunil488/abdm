const https = require('https');
const { v4: uuidv4 } = require('uuid'); 

const option = {
  clientId: "SBX_001865",
  clientSecret: "6d2dd4f0-4e99-4671-ae34-4cc520988d15",
  grantType: "client_credentials"
};

module.exports.AbdmSession = async () => {
  const postOptions = {
    hostname: 'dev.abdm.gov.in',
    path: '/api/hiecm/gateway/v3/sessions',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-CM-ID': 'sbx', // replace 'sbx' with your actual CM-ID
      'REQUEST-ID': uuidv4(),
      'TIMESTAMP': new Date().toISOString()
    }
  };

  return new Promise((resolve, reject) => {
    const req = https.request(postOptions, (res) => {
      let data = '';

      res.on('data', (chunk) => {
        data += chunk;
      });

      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          console.log('ABDM session response:', json);
          if (json.accessToken) {
            resolve(json.accessToken);
          } else {
            reject(new Error("No access token received."));
          }
        } catch (err) {
          console.error('Error parsing response:', err);
          reject(err);
        }
      });
    });

    req.on('error', (err) => {
      console.error('HTTPS request error:', err);
      reject(err);
    });

    req.write(JSON.stringify(option));
    req.end();
  });
};
