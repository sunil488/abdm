// const md5 = require('md5');
const https = require('https');
const http=require('http')
const path=require('path');
let option={
    "clientId": "SBX_001865",
    "clientSecret": "6d2dd4f0-4e99-4671-ae34-4cc520988d15"
}
module.exports.AbdmSession=async ()=>{
    let accessToken=''
        let postoption={
            host:'dev.abdm.gov.in',
            method: 'POST',
           //  port: url().port,
            path:'/gateway/v0.5/sessions',
            headers: {
                'Content-Type': 'application/json',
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
                           resolve(JSON.parse(data).accessToken) 
    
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
                post_req.write(JSON.stringify(option))
                post_req.end() 
            })
}


//req.session.abdm_accessToken
