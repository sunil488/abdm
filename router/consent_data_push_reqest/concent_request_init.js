// const md5 = require('md5');
const https = require('https');
const http=require('http')
const path=require('path');
const moment = require('moment');
const { v4: uuidv4 } = require('uuid');

module.exports.concent_request_init=async (abdm_accessToken)=>{
  console.log('amit')
	let timestamp=moment.utc().format("YYYY-MM-DDTHH:mm:ss.SSSSSS")  
      let postoption={
            host:'dev.abdm.gov.in',
            method: 'POST',
           //  port: url().port,
            path:'/gateway/v0.5/consent-requests/init',
            headers: {
                'Content-Type':'application/json',
                'X-CM-ID':'sbx',
                'Authorization':'Bearer '+abdm_accessToken
            }}
            let postdata={
                "requestId": uuidv4(),
                "timestamp":timestamp,
                "consent": {
                  "purpose": {
                    "text": "Care Management",
                    "code": "CAREMGT",
                    "refUri": "test"
                  },
                  "patient": {
                    "id": "amitsharma@sbx"
                  },
                  "hip": {
                    "id": "UHID111"
                  },
                  "careContexts": [
                    {
                      "patientReference": "TEST-002",
                      "careContextReference": "DEMO-26-003"
                    }
                  ],
                  "hiu": {
                    "id": "Amit1993"
                  },
                  "requester": {
                    "name": "Amit Kumar Sharma",
                    "identifier": {
                      "type": "REGNO",
                      "value": "KR1001",
                      "system": "https://www.srishtisoft.com"
                    }
                  },
                  "hiTypes": [
                    "OPConsultation"
                  ],
                  "permission": {
                    "accessMode": "VIEW",
                    "dateRange": {
                      "from": "2022-10-26T15:10:46.834Z",
                      "to": "2022-10-29T15:10:46.834Z"
                    },
                    "dataEraseAt": "2022-11-01T15:10:46.834Z",
                    "frequency": {
                      "unit": "HOUR",
                      "value": 1,
                      "repeats": 0
                    }
                  }
                }
              }
          return new Promise((resolve, reject)=>{
                var post_req= https.request(postoption, resp=>{
                    let bufdata=''
                    resp.on('data', (d)=>{
                        bufdata+=d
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

