// const md5 = require('md5');
const https = require('https');
// const {url}= require('../main_url')
const http=require('http')
const path=require('path')
const {AbdmSession} =require('./LoginWithMobile/sessions')
// const {checkUserAuth}=require('./check_auth')
module.exports=(app)=>{
    app.get('/createAbhaId.html', (req, res)=>{
        if(req.session.user){
            res.redirect('/profile')
        }else{
            res.render('createAbhaId.html', {'err':{fieldvalue:{}}, msg:'', txnId:'', txnId_aadhar_generate:'', txnId_aadhar_verify:'', txnId_enter_mobile:'', txnId_enter_mobile_verify:''})
        }
    })
    app.get('/createAbhaId', (req, res)=>{
        if(req.session.user){
            res.redirect('/profile')
        }else{
            res.render('createAbhaId.html', {'err':{fieldvalue:{}}, msg:'', txnId:'', txnId_aadhar_generate:'', txnId_aadhar_verify:'', txnId_enter_mobile:'', txnId_enter_mobile_verify:''})
        }
    })
     app.post('/createAbhaId', ((req, res)=>{ 
       
        if(req.session.abdm_accessToken){
            if(req.body.enter_aadhaar){
                let option={
                    "aadhaar": req.body.enter_aadhaar
                }
                let postoption={
                    host:'healthidsbx.abdm.gov.in',
                    method: 'POST',
                //  port: url().port,
                    path:'/api/v1/registration/aadhaar/generateOtp',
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
                            try{
                                if(resp.statusCode===200){
                                     res.render('createAbhaId.html', {'err':{fieldvalue:{}}, msg:'', txnId_aadhar_generate:JSON.parse(data).txnId, txnId_aadhar_verify:'', txnId_enter_mobile:'', txnId_enter_mobile_verify:''})
                                }else{
                                    AbdmSession().then(respon=>{
                                        req.session.abdm_accessToken=respon
                                        res.redirect(307, '/createAbhaId');
                                    })
                                }
                            }catch(err){
                                if (err) throw err;
                            }
                            })
                        resp.on('error', ()=>{
                            console.log('err')
                        })
                    })
                post_req.write(JSON.stringify(option))
                post_req.end()
            }
            if(req.body.enter_otp_aadhaar){
                let option={
                    otp: req.body.enter_otp_aadhaar,
                    txnId:req.body.txnId
                }
                let postoption={
                    host:'healthidsbx.abdm.gov.in',
                    method: 'POST',
                //  port: url().port,
                    path:'/api/v1/registration/aadhaar/verifyOTP',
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
                            try{
                                if(resp.statusCode===200){
                                     res.render('createAbhaId.html', {'err':{fieldvalue:{}}, msg:'', txnId_aadhar_generate:'', txnId_aadhar_verify:JSON.parse(data).txnId, txnId_enter_mobile:'', txnId_enter_mobile_verify:''})
                                    
                                }else{
                                    AbdmSession().then(respon=>{
                                        req.session.abdm_accessToken=respon
                                        res.redirect(307, '/createAbhaId');
                                    })
                                }
                            }catch(err){
                                if (err) throw err;
                            }
                            })
                        resp.on('error', ()=>{
                            console.log('err')
                        })
                    })
                post_req.write(JSON.stringify(option))
                post_req.end()
            }
            if(req.body.enter_mobile){
                let option={
                    mobile: req.body.enter_mobile,
                    txnId:req.body.txnId
                }
                let postoption={
                    host:'healthidsbx.abdm.gov.in',
                    method: 'POST',
                //  port: url().port,
                    path:'/api/v1/registration/aadhaar/generateMobileOTP',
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
                            try{
                                if(resp.statusCode===200){
                                     res.render('createAbhaId.html', {'err':{fieldvalue:{}}, msg:'', txnId_aadhar_generate:'', txnId_aadhar_verify:'', txnId_enter_mobile:JSON.parse(data).txnId, txnId_enter_mobile_verify:''})
                                }else{
                                    AbdmSession().then(respon=>{
                                        req.session.abdm_accessToken=respon
                                        res.redirect(307, '/createAbhaId');
                                    })
                                }
                            }catch(err){
                                if (err) throw err;
                            }
                            })
                        resp.on('error', ()=>{
                            console.log('err')
                        })
                    })
                post_req.write(JSON.stringify(option))
                post_req.end()
            }
            if(req.body.enter_mobile_otp){
                let option={
                    otp: req.body.enter_mobile_otp,
                    txnId:req.body.txnId
                }
                let postoption={
                    host:'healthidsbx.abdm.gov.in',
                    method: 'POST',
                //  port: url().port,
                    path:'/api/v1/registration/aadhaar/verifyMobileOTP',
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
                            try{
                                if(resp.statusCode===200){
                                    res.render('createAbhaId.html', {'err':{fieldvalue:{}}, msg:'', txnId_aadhar_generate:'', txnId_aadhar_verify:'', txnId_enter_mobile:'', txnId_enter_mobile_verify:JSON.parse(data).txnId})
                                }else{
                                    AbdmSession().then(respon=>{
                                        req.session.abdm_accessToken=respon
                                        res.redirect(307, '/createAbhaId');
                                    })
                                }
                            }catch(err){
                                if (err) throw err;
                            }
                            })
                        resp.on('error', ()=>{
                            console.log('err')
                        })
                    })
                post_req.write(JSON.stringify(option))
                post_req.end()
            }
            if(req.body.Create_Abha_ID){
                let option={
                    "email": req.body.email,
                    "firstName": req.body.fname,
                    "healthId": req.body.healthId,
                    "lastName": req.body.lname,
                    "middleName": req.body.mname,
                    "password": req.body.password,
                    "profilePhoto": "",
                    "txnId": req.body.txnId
                  }
                let postoption={
                    host:'healthidsbx.abdm.gov.in',
                    method: 'POST',
                    path:'/api/v1/registration/aadhaar/createHealthIdWithPreVerified',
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
                            console.log(data)
                            try{
                                if(resp.statusCode===200){
                                    res.render('createaabhaprofile.html', {data:JSON.parse(data)})
                                    // res.end()
                                }
                                if(resp.statusCode===401){

                                    AbdmSession().then(respon=>{
                                        req.session.abdm_accessToken=respon
                                        res.redirect(307, '/createAbhaId');
                                    })
                                }
                            if(resp.statusCode!==200&&resp.statusCode!==401){
                                    let errdata=JSON.parse(data)
                                    errdata.fieldvalue=req.body
                                    res.render('createAbhaId.html', {err:errdata, txnId_aadhar_generate:'', txnId_aadhar_verify:'', txnId_enter_mobile:'', txnId_enter_mobile_verify:req.body.txnId})
                                }
                            }catch(err){
                                if (err) throw err;
                            }
                            })
                        resp.on('error', ()=>{
                            console.log('err')
                        })
                    })
                post_req.write(JSON.stringify(option))
                post_req.end()
            }
        }else{
            AbdmSession().then(respon=>{
                req.session.abdm_accessToken=respon
                res.redirect(307, '/createAbhaId');
            })
        }
    }

))}