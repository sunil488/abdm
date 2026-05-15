// const md5 = require('md5');
const https = require('https');
const http=require('http')
const path=require('path');
const moment = require('moment');
const { v4: uuidv4 } = require('uuid');
const {writelogfile}=require('../../writelogfile')

module.exports.hip_on_notify=async (abdm_accessToken, consentId, requestId)=>{
	let timestamp=moment.utc().format("YYYY-MM-DDTHH:mm:ss.SSSSSS")
          let postdata={
                "acknowledgement": {
                    "status": "OK",
                    "consentId": consentId
                  },
                  "response": {
                    "requestId": requestId
                  }
              }
	writelogfile('hip_on_notify_new', postdata)
		let postoption={
            host:'dev.abdm.gov.in',
            method: 'POST',
            path:'/api/hiecm/consent/v3/request/hip/on-notify',
            headers: {
                'Content-Type':'application/json',
                'X-CM-ID':'sbx',
                'Authorization':'Bearer '+abdm_accessToken,
                'REQUEST-ID': uuidv4(),
                'TIMESTAMP': new Date().toISOString(),
		        'Content-Length': Buffer.byteLength(JSON.stringify(postdata)),
                // 'X-HIP-ID':'UHID111'
            }}

              console.log('ddmdkdm',JSON.stringify(postdata), JSON.stringify(postoption))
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

