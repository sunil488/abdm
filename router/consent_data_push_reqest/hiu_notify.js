// const md5 = require('md5');
const https = require('https');
const http=require('http')
const path=require('path');
const moment = require('moment');
const { v4: uuidv4 } = require('uuid');
const fs = require('fs');
const {writelogfile}=require('../../writelogfile')
module.exports.hiu_on_notify=async (abdm_accessToken, consentartefactid, requestId, request_id)=>{
          let postdata={
                "acknowledgement": [{
                    "status": "OK",
                    "consentId": consentartefactid
                  }],
                  "response": {
                    "requestId": request_id
                  }
              }
            //   writelogfile('hiu_on_notify', postdata)

             console.log('hiu_on_notify_body', postdata)
		let postoption={
            host:'dev.abdm.gov.in',
            method: 'POST',
            path:'/api/hiecm/consent/v3/request/hiu/on-notify',
            headers: {
                'Content-Type':'application/json',
                'X-CM-ID':'sbx',
                'Authorization':'Bearer '+abdm_accessToken,
		        'Content-Length': Buffer.byteLength(JSON.stringify(postdata)),
                'REQUEST-ID':uuidv4(),
                'TIMESTAMP':new Date().toISOString()   //moment.utc().format("YYYY-MM-DDTHH:mm:ss.SSSSSS")
            }}

              console.log(JSON.stringify(postdata))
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
                            console.log('hiu_notify_statusCode', resp.statusCode)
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

