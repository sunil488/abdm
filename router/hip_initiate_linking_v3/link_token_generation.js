// const md5 = require('md5');
const https = require('https');
const http=require('http')
const path=require('path');
const moment = require('moment');
const main_url=require('../main_url')
const { v4: uuidv4 } = require('uuid'); 

const {AbdmSession} =require('../LoginWithMobile/sessions')

module.exports=(app)=>{
    app.post('/generate_token', (req, res)=>{
        AbdmSession().then(respon=>{
            
        console.log(req.body, 'generate_token',req.session.abdm_accessToken)
        let option={
            "abhaNumber": req.body.abhaNumber,
            "abhaAddress": req.body.abhaAddress,
            "name": req.body.name,
            "gender": req.body.gender,
            "yearOfBirth": req.body.yearOfBirth
        }
        let postoption={
            host:main_url.default.hip_url,
            method: 'POST',
           //  port: url().port,
            path:'/api/hiecm/v3/token/generate-token',
            headers: {
                'Content-Type': 'application/json',
                'Authorization':'Bearer '+respon,
                'REQUEST-ID': uuidv4(),
                'TIMESTAMP': new Date().toISOString(),
                'X-HIP-ID':'UHID111',
                'X-CM-ID':'sbx'
            }}
            var post_req=https.request(postoption, resp=>{
                let bufdata=''
                resp.on('data', (d)=>{
                    bufdata+=d
                })
                resp.on('end', ()=>{
                    var buf = Buffer.from(bufdata);
                    let data=buf.toString()
                    console.log('generated_tiket_resp', data)
                    try{
                        res.status(resp.statusCode).send(data);
                    }catch(err){
                        if (err) throw err;
                    }
                    res.end()
                    })
                resp.on('error', ()=>{
                    console.log('err')
                })
            })
        post_req.write(JSON.stringify(option))
        post_req.end() 
        }).catch(Err=>{
            console.log(Err, 'session token err')
        })

    })
}