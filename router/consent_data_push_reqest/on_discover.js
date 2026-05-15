const https = require('https');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');

const characters ='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
function generateString(length) {
    let result = '';
    const charactersLength = characters.length;
    for ( let i = 0; i < length; i++ ) {
        result += characters.charAt(Math.floor(Math.random() * charactersLength));
    }

    return result;
}

const checkingwhich_hi_exist_queary = `
  SELECT 'wellnessrecord'       AS table_name FROM wellnessrecord       WHERE abha_id = $1
  UNION ALL
  SELECT 'prescription'         FROM prescription         WHERE abha_id = $1
  UNION ALL
  SELECT 'opconsultation'       FROM opconsultation       WHERE abha_id = $1
  UNION ALL
  SELECT 'immunization'         FROM immunization         WHERE abha_id = $1
  UNION ALL
  SELECT 'dischargesummary'     FROM dischargesummary     WHERE abha_id = $1
  UNION ALL
  SELECT 'diagnostic_reports'   FROM diagnostic_reports   WHERE abha_id = $1
  UNION ALL
  SELECT 'invoicesrecord'       FROM invoicesrecord       WHERE abha_id = $1
  UNION ALL
  SELECT 'healthdocument'       FROM healthdocument       WHERE abha_id = $1;
`;
const carecontext_form_db = `
    SELECT visit
    FROM abdm_user_details
    WHERE EXISTS (
      SELECT 1
      FROM jsonb_array_elements(data->'ABHAProfile'->'phrAddress') AS addr(value)
      WHERE trim(BOTH '"' FROM addr.value::text) = $1
    );
  `;

// [
//   'wellnessrecord',
//   'prescription',
//   'opconsultation',
//   'immunization',
//   'dischargesummary',
//   'diagnostic_reports',
//   'healthdocument'
// ]
// Prescription,DiagnosticReport,OPConsultation,DischargeSummary,ImmunizationRecord,HealthDocumentRecord,WellnessRecord,Invoice"

module.exports.on_discover = async (abdm_accessToken, transactionId, requestId, patientid, pool) => {
  let array_to_push=[]
  try {
    const result_care = await pool.query(carecontext_form_db, [patientid]);
    console.log(result_care.rows[0].visit, 'care')
    const res = await pool.query(checkingwhich_hi_exist_queary, [patientid]);
    const tables = res.rows.map(row => row.table_name);
    console.log(tables, 'tables')
    tables.forEach(element => {
      if(element=='wellnessrecord'){
        array_to_push.push({
          referenceNumber: patientid,
          display: 'Paras_HIP_' + uuidv4(),
          careContexts: [{
            referenceNumber:result_care.rows[0].visit+'_'+uuidv4(),
            display:'WellnessRecord'
          }],
          hiType:'WellnessRecord',
          count: 1
        })
      }
      if(element=='prescription'){
        array_to_push.push({
          referenceNumber: patientid,
          display: 'Paras_HIP_' + uuidv4(),
          careContexts: [{
            referenceNumber:result_care.rows[0].visit+'_'+uuidv4(),
            display:'Prescription'
          }],
          hiType:'Prescription',
          count: 1
        })
      }
      if(element=='opconsultation'){
        array_to_push.push({
          referenceNumber: patientid,
          display: 'Paras_HIP_' + uuidv4(),
          careContexts: [{
            referenceNumber:result_care.rows[0].visit+'_'+uuidv4(),
            display:'OPConsultation'
          }],
          hiType:'OPConsultation',
          count: 1
        })
      }
      if(element=='immunization'){
        array_to_push.push({
          referenceNumber: patientid,
          display: 'Paras_HIP_' + uuidv4(),
          careContexts: [{
            referenceNumber:result_care.rows[0].visit+'_'+uuidv4(),
            display:'ImmunizationRecord'
          }],
          hiType:'ImmunizationRecord',
          count: 1
        })
      }
      if(element=='dischargesummary'){
        array_to_push.push({
          referenceNumber: patientid,
          display: 'Paras_HIP_' + uuidv4(),
          careContexts: [{
            referenceNumber:result_care.rows[0].visit+'_'+uuidv4(),
            display:'DischargeSummary'
          }],
          hiType:'DischargeSummary',
          count: 1
        })
      }
      if(element=='diagnostic_reports'){
        array_to_push.push({
          referenceNumber: patientid,
          display: 'Paras_HIP_' + uuidv4(),
          careContexts: [{
            referenceNumber:result_care.rows[0].visit+'_'+uuidv4(),
            display:'DiagnosticReport'
          }],
          hiType:'DiagnosticReport',
          count: 1
        })
      }
      if(element=='healthdocument'){
        array_to_push.push({
          referenceNumber: patientid,
          display: 'Paras_HIP_' + uuidv4(),
          careContexts: [{
            referenceNumber:result_care.rows[0].visit+'_'+uuidv4(),
            display:'HealthDocumentRecord'
          }],
          hiType:'HealthDocumentRecord',
          count: 1
        })
      }

    });
  } catch (err) {
    console.error('Error querying tables:', err);
    throw err;
  }

  try{
    await pool.query(
      `INSERT INTO abdm_care_context_discover (abha_id, data, linkRefNumbers)
       VALUES ($1, $2, $3)
       ON CONFLICT (abha_id)
       DO UPDATE SET data = EXCLUDED.data, linkRefNumbers = EXCLUDED.linkRefNumbers
       RETURNING *`,
      [patientid, {'carecontext':array_to_push}, '']
    );
  }
  catch(err){
    console.log(err, 'abdm_care_context_discover')
  }
  return new Promise( (resolve, reject) => {

    // console.log(JSON.stringify(array_to_push))

   

      const postdata = {
        transactionId,
        patient: array_to_push,
        matchedBy: ['MR'],
        response: {
          requestId:requestId
        }
      };

      const postOptions = {
        host: 'dev.abdm.gov.in',
        method: 'POST',
        path: '/api/hiecm/user-initiated-linking/v3/patient/care-context/on-discover',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + abdm_accessToken,
          'Content-Length': Buffer.byteLength(JSON.stringify(postdata)),
          'REQUEST-ID': uuidv4(),
          'TIMESTAMP': new Date().toISOString(),
          'X-CM-ID': 'sbx',
        }
      };
      console.log('kkkkkkkkk', JSON.stringify(postdata), JSON.stringify(postOptions))
      const post_req = https.request(postOptions, resp => {
        let bufdata = '';
        resp.on('data', chunk => {
          bufdata += chunk;
        });

        resp.on('end', () => {
          try {
            const result = bufdata.toString();
            console.log('on_discover response:', resp.statusCode, result);
            
            resolve(result);
          } catch (err) {
            console.error('Error parsing response:', err.message);
            resolve(null); // Gracefully fail
          }
        });
      });

      post_req.on('error', err => {
        console.error('HTTPS request error:', err.message);
        resolve(null); // Gracefully fail
      });

      post_req.write(JSON.stringify(postdata));
      post_req.end();
  });
};
