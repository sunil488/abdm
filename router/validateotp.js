// const md5 = require('md5');
const https = require('https');
// const {url}= require('../main_url')
const http=require('http')
const path=require('path')
const crypto =require('crypto')
const {AbdmSession} =require('./LoginWithMobile/sessions')
const {auth_cert} =require('./LoginWithMobile/auth_cert');
// const {checkUserAuth}=require('./check_auth')
module.exports=(app)=>{
    app.get('/validateotp.html', (req, res)=>{
        if(req.session.user){
            res.redirect('/profile')
        }else{

            res.render('validateotp.html', {'err':'', msg:'', txnId:''})
        }
    })
    app.get('/', (req, res)=>{
        if(req.session.user){
            res.redirect('/profile')
        }else{
            res.render('validateotp.html', {'err':'', msg:'', txnId:''})
        }
    })
     app.post('/validateotp', ((req, res)=>{  
        if(req.body.login_with==='mobile_no'){
            if(req.session.abdm_accessToken){
                   // console.log(req.body, req.session.abdm_accessToken)  
                   auth_cert(req.session.abdm_accessToken).then(pubkey=>{
                       const encryptedData = crypto.publicEncrypt(
                           {
                             key: pubkey,
                             padding: crypto.constants.RSA_PKCS1_PADDING,
                           },
                           Buffer.from(req.body.Enter_Otp)
                         );
                         let option={
                             otp: encryptedData.toString('base64'),
                             txnId: req.body.txnId
                           }
                           let postoption={
                               host:'healthidsbx.abdm.gov.in',
                               method: 'POST',
                               path:'/api/v2/registration/mobile/login/verifyOtp',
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
                                       try{
                                        if(resp.statusCode===200){
                                            let responserender=res
                                            let ndata=JSON.parse(data)
                                            let option_userAuthorizedToken={
                                                healthId: ndata.mobileLinkedHid[0].healthIdNumber,
                                                txnId: ndata.txnId
                                              }
                                              let postoption_userAuthorizedToken={
                                                host:'healthidsbx.abdm.gov.in',
                                                method: 'POST',
                                                path:'/api/v2/registration/mobile/login/userAuthorizedToken',
                                                headers: {
                                                    'T-Token': 'Bearer '+ndata.token,
                                                    'Authorization':'Bearer '+req.session.abdm_accessToken,
                                                    'Content-Type':'application/json',
                                                }}
                                             let postreq_userAuthorizedToken=https.request(postoption_userAuthorizedToken, resp_userAuthorizedToken=>{
                                                let buffData_userAuthorizedToken=''
                                                resp_userAuthorizedToken.on('data', (da)=>{
                                                    buffData_userAuthorizedToken+=da
                                                })
                                                resp_userAuthorizedToken.on('end', ()=>{
                                                    let buf_userAuthorizedToken=Buffer.from(buffData_userAuthorizedToken)
                                                    let data_Auth_token=buf_userAuthorizedToken.toString()
                                                    try{
                                                     if(resp_userAuthorizedToken.statusCode===200){
                                                         req.session.user=data_Auth_token
                                                         console.log(req.session.user)
                                                         res.redirect('/profile')
                                                         res.end()
                                                     }
                                                     if(resp_userAuthorizedToken.statusCode===401){
                                                        AbdmSession().then(respon=>{
                                                            req.session.abdm_accessToken=respon
                                                            res.redirect(307, '/validateotp');
                                                        })
                                                     }
                                                     if(resp_userAuthorizedToken.statusCode!==200&&resp_userAuthorizedToken.statusCode!==401){
                                                         console.log(data_Auth_token)
                                                     }
                                                    }
                                                    catch(err){}
                                                })
                                                resp_userAuthorizedToken.on('error', ()=>{
                                                    console.log('err')
                                                })
                                            })
                                            postreq_userAuthorizedToken.write(JSON.stringify(option_userAuthorizedToken))
                                            postreq_userAuthorizedToken.end() 
                                        }
                                        if(resp.statusCode===401){
                                            AbdmSession().then(respon=>{
                                                req.session.abdm_accessToken=respon
                                                res.redirect(307, '/validateotp');
                                            })
                                        }
                                        if(resp.statusCode!==200&&resp.statusCode!==200){
                                            res.render('index.html', {err:JSON.parse(data).message+','+JSON.parse(data).details[0].message})
                                            console.log('data',data)
                                        }
                                           //userAuthorizedToken  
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
                   })
               }else{
                   AbdmSession().then(respon=>{
                       req.session.abdm_accessToken=respon
                       res.redirect(307, '/validateotp');
                   })
               }
        }
        if(req.body.login_with==='aadhaar'){
            console.log(req.body)
            if(req.session.abdm_accessToken){
                let option={
                    otp: req.body.Enter_Otp,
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
                            try{
                                if(resp.statusCode===200){
                                    req.session.user=data
                                    res.redirect('/profile')
                                    res.end()
                                    console.log(JSON.parse(data).token)
                                }
                                if(resp.statusCode===401){
                                    AbdmSession().then(respon=>{
                                        req.session.abdm_accessToken=respon
                                        res.redirect(307, '/validateotp');
                                    })
                                }
                                if(resp.statusCode!==200&&resp.statusCode!==401){
                                    console.log(JSON.parse(data))
                                }
                            }
                            catch(err){
                                console.log(err)
                            }
                        })
                        resp.on('error', ()=>{
                            console.log('err')
                        })
                    })
                    post_req.write(JSON.stringify(option))
                    post_req.end()
            }
            else{
                AbdmSession().then(respon=>{
                    req.session.abdm_accessToken=respon
                    res.redirect(307, '/validateotp');
                })
            }
        }
    }

))}