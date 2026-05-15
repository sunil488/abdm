// const md5 = require('md5');
const https = require('https');
const http=require('http')
const path=require('path');
const moment = require('moment');
const { v4: uuidv4 } = require('uuid');

module.exports.consents_fetch_status=async (abdm_accessToken, consentId)=>{
	let timestamp=moment.utc().format("YYYY-MM-DDTHH:mm:ss.SSSSSS")  
      let postoption={
            host:'dev.abdm.gov.in',
            method: 'POST',
           //  port: url().port,
            path:'/api/hiecm/consent/v3/fetch',
            headers: {
                'Content-Type':'application/json',
                'X-CM-ID':'sbx',
                'X-HIU-ID':'Amit1993',
                'Authorization':'Bearer '+abdm_accessToken,
                "REQUEST-ID": uuidv4(),
                "TIMESTAMP":new Date().toISOString(),
            }}
            let postdata={
                "consentId": consentId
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

