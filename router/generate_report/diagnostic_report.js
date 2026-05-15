const path=require('path')
const axios = require('axios');
const fs=require('fs');
console.log(path.resolve(__dirname, '/Fhir_file_send_to_abdm_main'))
function postDiagnosticReport(data) {
  return axios.post('http://176.9.137.25:8085/v1/bundle/diagnostic-report', data, {
    headers: {
      'Content-Type': 'application/json'
    }
  })
  .then(response => response.data)
  .catch(error => {
    throw new Error('API request failed: ' + error.message);
  });
}
module.exports=(app, pool)=>{

    app.post('/diagnostic_report.html', (req, res)=>{

        res.render(path.resolve(__dirname, '../../client/add_data/get_details_patient/diagnostic_report.html'), req.body)

    })

    app.post('/save-diagnostic-report', (req, res) => {
      console.log(req.body)
        const { abha_id, health_id, diagnosticData } = req.body;
        postDiagnosticReport(diagnosticData).then(async data=>{
          const json = JSON.stringify(data, null, 2);
          // fs.writeFileSync(path.resolve(__dirname, '../../Fhir_file_send_to_abdm_main/diagnostic_report.json'), json);
          // console.log('filegenerated')

        try {
          const result = await pool.query(
            `INSERT INTO diagnostic_reports (abha_id, health_id, data)
             VALUES ($1, $2, $3)
             ON CONFLICT (abha_id)
             DO UPDATE SET health_id = EXCLUDED.health_id, data = EXCLUDED.data
             RETURNING *`,
            [abha_id, health_id, json]
          );
          res.status(201).json({ message: 'Saved successfully' });
        } catch (err) {
          console.error('Error inserting diagnostic report:', err);
          res.status(500).json({ error: 'Internal server error' });
        }

        }).catch(err=>{
          console.error('Error:', err.message)
        })
      
        
      });
}
