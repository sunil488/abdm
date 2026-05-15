// const md5 = require('md5');
const https = require('https');
const http=require('http')
const path=require('path');
const moment = require('moment');
const { v4: uuidv4 } = require('uuid');
module.exports.on_link_init= async (abdm_accessToken, transactionId, requestId, patient, abhaAddress, pool)=>{
    let linkreferenceNumber=uuidv4()
    try{
        await pool.query(
            `UPDATE abdm_care_context_discover
             SET linkRefNumbers = $1
             WHERE abha_id = $2`,
            [linkreferenceNumber, abhaAddress]
          );
    }catch(err){
        console.log(err)
    }

          let postdata={
                "transactionId":transactionId,
                "link": {
                    "referenceNumber":linkreferenceNumber,
                    "authenticationType": "MEDIATED",
                    "meta": {
                        "communicationMedium": "MOBILE",
                        "communicationHint": "OTP",
                        "communicationExpiry": new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString()
                    }		    
                    },
                  "response": {
                    "requestId": requestId
                  }
              }

		let postoption={
            host:'dev.abdm.gov.in',
            method: 'POST',
            path:'/api/hiecm/user-initiated-linking/v3/link/care-context/on-init',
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

