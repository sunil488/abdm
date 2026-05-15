// const md5 = require('md5');
const https = require('https');
const http=require('http')
const path=require('path');
const moment = require('moment');
const { v4: uuidv4 } = require('uuid');
const fs=require('fs')
const {writelogfile}=require('../../../writelogfile')
module.exports.generate_auth_init=async (abdm_accessToken, swasthyaId, auth_mode)=>{    
	let timestamp=moment.utc().format("YYYY-MM-DDTHH:mm:ss.SSSSSS")
	let postdata={
                "requestId": uuidv4(),
                "timestamp":timestamp,
                "query": {
                    "id": swasthyaId,
                    "purpose": "KYC_AND_LINK",
                    "authMode": auth_mode,
                    "requester": {
                      "type": "HIP",
                      "id": "UHID111"
                    }
                  }
                }
                writelogfile('generate_auth_init', postdata)
		let postoption={
            host:'dev.abdm.gov.in',
            method: 'POST',
            path:'/gateway/v0.5/users/auth/init',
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

