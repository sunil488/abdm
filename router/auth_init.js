// const md5 = require('md5');
const https = require('https');
// const {url}= require('../main_url')
const http=require('http')
const path=require('path')
const {AbdmSession} =require('./LoginWithMobile/sessions')
var request = require('request');
// const {checkUserAuth}=require('./check_auth')
module.exports=(app)=>{
     app.post('/auth_init_patient', ((req, res)=>{ 
        console.log(req.body, 'dsdsksdsdk')   
        AbdmSession().then(respon=>{
            req.session.abdm_accessToken=respon
        
       if(req.body.swasthyaId){
        console.log(req.body)
        if(req.session.abdm_accessToken){
            let option={
                "healthId": req.body.swasthyaId
            }
            let postoption={
                host:'healthidsbx.abdm.gov.in',
                method: 'POST',
             port: 443,
                path:'/api/v1/search/searchByHealthId',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization':'Bearer '+req.session.abdm_accessToken
                }}
                var post_req=https.request(postoption, resp=>{
                    let bufdata=''
                    resp.on('data', (d)=>{
                        bufdata+=d
                    })
                    resp.on('end', ()=>{
                        var buf = Buffer.from(bufdata);
                        let data=buf.toString()
                        console.log('sdkmsdsd', data)
                        try{
                            if(resp.statusCode===200){
                                let option_1={
                                    "authMethod": "AADHAAR_OTP",
                                    "healthid": JSON.parse(data).healthIdNumber
                                  }
                                let postoption_1={
                                    host:'healthidsbx.abdm.gov.in',
                                    method: 'POST',
                                    port: 443,
                                    path:'/api/v1/auth/init',
                                    headers: {
                                        'Content-Type': 'application/json',
                                        'Authorization':'Bearer '+req.session.abdm_accessToken
                                    }}
                                    var post_req_1=https.request(postoption_1, resp_1=>{
                                        let bufdata_1=''
                                        resp_1.on('data', (d_1)=>{
                                            bufdata_1+=d_1
                                        })
                                        resp_1.on('end', ()=>{
                                            var buf_1 = Buffer.from(bufdata_1);
                                            let data_1=buf_1.toString()
                                            try{
                                                res.writeHead(resp_1.statusCode)
                                               res.write(data_1)
                                               
                                               console.log('data===============', data_1)
                                            }
                                            catch(err){
                                                console.log(err)
                                            }
                                            res.end()
                                        })
                                        resp_1.on('error', ()=>{
                                            console.log('err')
                                        })
                                    })
                                    post_req_1.write(JSON.stringify(option_1))
                                    post_req_1.end()
                            }else{
                                res.writeHead(resp.statusCode)

                                res.end(data)
                            }
                           
                        // res.render('validateotp.html', {txnId:JSON.parse(data).txnId})
                        }catch(err){
                            console.log(err)
                        }
                        })
                    resp.on('error', ()=>{
                        console.log('err')
                    })
                    
                })
            post_req.write(JSON.stringify(option))
            post_req.end()
        }else{
            AbdmSession().then(respon=>{
                req.session.abdm_accessToken=respon
                res.redirect(307, '/');
            })
        }
        
       }
    })

    }

))}