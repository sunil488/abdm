// const md5 = require('md5');
const https = require('https');
const http=require('http')
const path=require('path');
const moment = require('moment');
const { v4: uuidv4 } = require('uuid');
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
module.exports.on_care_context_confirm=async (abdm_accessToken, body, requestId, pool)=>{
    let all_care_context=[]
        try{
            const result = await pool.query(
                `SELECT * FROM abdm_care_context_discover WHERE linkRefNumbers = $1`,
                [body.confirmation.linkRefNumber]
              );
              all_care_context=result.rows[0].data.carecontext
        }
        catch(err){
            console.log(err)
        }
        
          let postdata={
                "patient": all_care_context,
                  "response": {
                    "requestId": requestId
                  }
              }

		let postoption={
            host:'dev.abdm.gov.in',
            method: 'POST',
            path:'/api/hiecm/user-initiated-linking/v3/link/care-context/on-confirm',
            headers: {
                'Content-Type':'application/json',
                'X-CM-ID':'sbx',
                'Authorization':'Bearer '+abdm_accessToken,
		        'Content-Length': Buffer.byteLength(JSON.stringify(postdata)),
                'REQUEST-ID': uuidv4(),
                'TIMESTAMP': new Date().toISOString(),
            }}

              console.log(JSON.stringify(postdata), abdm_accessToken)
          return new Promise((resolve, reject)=>{
                var post_req= https.request(postoption, resp=>{
                    let bufdata=''
			console.log('status', resp.statusCode, resp.statusMessage)
                    resp.on('data', (d)=>{
                        bufdata+=d
			console.log('buff_data=',Buffer.from(d).toString())
                    })
                     resp.on('end', ()=>{
                        var buf = Buffer.from(bufdata);
                        let data=buf.toString()
                        try{
                           resolve(data) 
                        }catch(err){
                            if (err) throw err;
                            // console.log(err)
                        }
                        })
                    resp.on('error', (err)=>{
                        reject(err)
                        console.log('err')
                    })
                })
                post_req.write(JSON.stringify(postdata))
                post_req.end() 
            })
}

