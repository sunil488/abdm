// const md5 = require('md5');
const https = require('https');
const http=require('http')
const path=require('path');
const moment = require('moment');
const { v4: uuidv4 } = require('uuid');
module.exports.generate_auth_confirm=async (abdm_accessToken, txnId, otpvalue, req_data)=>{
    let timestamp=moment.utc().format("YYYY-MM-DDTHH:mm:ss.SSSSSS")
    let postdata={}
    if(req_data.mode==='DEMOGRAPHICS'){
        postdata={
            "requestId": uuidv4(),
            "timestamp":timestamp,
            "transactionId": txnId,
                "credential": {
                    "demographic": {
                        "name": req_data.demographic_name,
                        "gender": req_data.gender_demographic,
                        "dateOfBirth": req_data.dateOfBirth_demographic,
                        "identifier": {
                            "type": "MOBILE",
                            "value": req_data.mobile_no_demographic
                        }
                    }
                }
            }
    }else{
        postdata={
            "requestId": uuidv4(),
            "timestamp":timestamp,
            "transactionId": txnId,
                "credential": {
                    "authCode": otpvalue
                }
            }
    }
    
	
	 
		let postoption={
            host:'dev.abdm.gov.in',
            method: 'POST',
            path:'/gateway/v0.5/users/auth/confirm',
            headers: {
                'Content-Type':'application/json',
                'X-CM-ID':'sbx',
                'Authorization':'Bearer '+abdm_accessToken,
		'Content-Length': Buffer.byteLength(JSON.stringify(postdata))
            }}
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

