// const md5 = require('md5');
const https = require('https');
// const {url}= require('../main_url')
const http=require('http')
const path=require('path')
const {AbdmSession} =require('./LoginWithMobile/sessions')
var request = require('request');
// const {checkUserAuth}=require('./check_auth')
module.exports=(app)=>{
     app.post('/auth_confirm_patient', ((req, res)=>{ 
        console.log(req.body, 'dsdsksdsdk')   
        AbdmSession().then(respon=>{
            req.session.abdm_accessToken=respon
        if(req.session.abdm_accessToken){
            let option={
                otp: req.body.otpvalue,
                txnId: req.body.txnId
              }
              let postoption={
                  host:'healthidsbx.abdm.gov.in',
                  method: 'POST',
                  path:'/api/v1/auth/confirmWithAadhaarOtp',
                  headers: {
                      'Content-Type':'application/json',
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
                        console.log(data, 'ddddddddddd')
                        try{
                            if(resp.statusCode===200){
                                let npostoption={
                                    host:'healthidsbx.abdm.gov.in',
                                    method: 'GET',
                                    path:'/api/v1/account/profile',
                                    headers: {
                                        'Content-Type':'application/json',
                                        'Authorization':'Bearer '+req.session.abdm_accessToken,
                                        'X-Token':'Bearer '+JSON.parse(data).token,
                                    }}
                                    var npost_req=https.request(npostoption, nresp=>{
                                        let bufdata=''
                                        nresp.on('data', (d)=>{
                                            bufdata+=d
                                        })
                                        nresp.on('end', ()=>{
                                            var buf = Buffer.from(bufdata);
                                            let data=buf.toString()
                                            console.log('data_______-', data)
                                            try{
                                                // res.writeHead(nresp.statusCode, {'content-type':'text/html'})
                                                res.write(data)
                                            }catch(err){
                                               console.log('err', err.message)
                                            }
                                            res.end()
                                            })
                                        nresp.on('error', ()=>{
                                            console.log('err')
                                        })
                                    })
                                    npost_req.end()
                            }else{
                                res.writeHead(resp.statusCode)
                                 res.write(data)
                                res.end()

                            }
                        }
                        catch(err){
                            console.log(err)
                        }
                        // res.end()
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
        
       
    })

    }

))}