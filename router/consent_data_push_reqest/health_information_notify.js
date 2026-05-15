// const md5 = require('md5');
const https = require('https');
const http=require('http')
const path=require('path');
const moment = require('moment');
const { v4: uuidv4 } = require('uuid');
const {writelogfile}=require('../../writelogfile')

module.exports.health_information_notify=async (abdm_accessToken, consentId, transactionId, careContextReference)=>{
	let timestamp=moment.utc().format("YYYY-MM-DDTHH:mm:ss.SSSSSS")
          let postdata={
                "requestId": uuidv4(),
                "timestamp":timestamp,
                "notification": {
                    "consentId":consentId,
                    "transactionId": transactionId,
                    "doneAt": "2020-10-07T09:52:51.518Z",
                    "notifier": {
                        "type": "HIU",
                        "id": "Amit1993"
                    },
                    "statusNotification": {
                        "sessionStatus": "TRANSFERRED",
                        "hipId": "UHID111",
                        "statusResponses": [
                            {
                                "careContextReference": careContextReference,
                                "hiStatus": "OK",
                                "description": "transferred sucessfully on "+careContextReference
                            }
                        ]
                    }
                }
            }
	writelogfile('health_information_notify', postdata)
		let postoption={
            host:'dev.abdm.gov.in',
            method: 'POST',
            path:'/gateway/v0.5/health-information/notify',
            headers: {
                'Content-Type':'application/json',
                'X-CM-ID':'sbx',
                'Authorization':'Bearer '+abdm_accessToken,
		'Content-Length': Buffer.byteLength(JSON.stringify(postdata))
            }}

          return new Promise((resolve, reject)=>{
                var post_req= https.request(postoption, resp=>{
                    let bufdata=''
                    console.log(resp.statusCode)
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

