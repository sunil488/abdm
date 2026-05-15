// const md5 = require('md5');
const https = require('https');
const http=require('http')
const path=require('path');
const moment = require('moment');
const { v4: uuidv4 } = require('uuid');
const fs=require('fs')
const {writelogfile}=require('../../../writelogfile')
module.exports.on_share_profile=async (abdm_accessToken, body_data)=>{    
	let timestamp=moment.utc().format("YYYY-MM-DDTHH:mm:ss.SSSSSS")
	let postdata={
                "requestId": uuidv4(),
                "timestamp":timestamp,
                "acknowledgement": {
                    "status": "SUCCESS",
                    "healthId": body_data.profile.patient.healthId,
                    "tokenNumber": body_data.profile.hipCode
                  },
                  "error": null,
                  "resp": {
                    "requestId": body_data.requestId
                  }
                }
                writelogfile('on_share_profile_when_post', postdata)
		let postoption={
            host:'dev.abdm.gov.in',
            method: 'POST',
            path:'/gateway/v1.0/patients/profile/on-share',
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

