// const md5 = require('md5');
const https = require('https');
const http=require('http')
const path=require('path');
const moment = require('moment');
const { v4: uuidv4 } = require('uuid');
const {writelogfile}=require('../../writelogfile')

module.exports.on_request_hip=async (abdm_accessToken, transationid, requestId)=>{
	let timestamp=moment.utc().format("YYYY-MM-DDTHH:mm:ss.SSSSSS")
          let postdata={
                "hiRequest": {
                    "transactionId": transationid,
                    "sessionStatus": "ACKNOWLEDGED"
                    },
                "resp": {
                    "requestId": requestId
                  }
              }
	writelogfile('hip_on_notify_new', postdata)
		let postoption={
            host:'dev.abdm.gov.in',
            method: 'POST',
            path:'/api/hiecm/data-flow/v3/health-information/hip/on-request',
            headers: {
                'Content-Type':'application/json',
                'X-CM-ID':'sbx',
                'Authorization':'Bearer '+abdm_accessToken,
		        'Content-Length': Buffer.byteLength(JSON.stringify(postdata)),
                'REQUEST-ID': uuidv4(),
                'TIMESTAMP': new Date().toISOString(),
                
            }}

              console.log('ddmdkdm',JSON.stringify(postdata))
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

