// const md5 = require('md5');
const https = require('https');
const http=require('http')
const path=require('path');
const moment = require('moment');
const { v4: uuidv4 } = require('uuid');
module.exports.on_link_init= (abdm_accessToken, transactionId, requestId, referenceNumber)=>{
	let timestamp=moment.utc().format("YYYY-MM-DDTHH:mm:ss.SSSSSS")
          let postdata={
                "requestId": uuidv4(),
                "timestamp":timestamp,
                "transactionId":transactionId,
                "link": {
                    "referenceNumber":'srishti-111-1-2',
                    "authenticationType": "MEDIATED",
                    "meta": {
                        "communicationMedium": "MOBILE"
                    }		    
                        },
                  "error": null,
                  "resp": {
                    "requestId": requestId
                  }
              }

		let postoption={
            host:'dev.abdm.gov.in',
            method: 'POST',
            path:'/gateway/v0.5/links/link/on-init',
            headers: {
                'Content-Type':'application/json',
                'X-CM-ID':'sbx',
                'Authorization':'Bearer '+abdm_accessToken,
		'Content-Length': Buffer.byteLength(JSON.stringify(postdata))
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

