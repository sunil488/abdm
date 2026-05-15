// const md5 = require('md5');
const https = require('https');
const http=require('http')
const path=require('path');

module.exports.auth_cert=async (abdm_accessToken)=>{
        let postoption={
            host:'healthidsbx.abdm.gov.in',
            method: 'GET',
           //  port: url().port,
            path:'/api/v1/auth/cert',
            headers: {
                'Authorization':'Bearer '+abdm_accessToken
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
                post_req.end() 
            })
}

