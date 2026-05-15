// const md5 = require('md5');
const https = require('https');
// const {url}= require('../main_url')
const { v4: uuidv4 } = require('uuid'); 

const http=require('http')
const path=require('path')
const {AbdmSession} =require('./LoginWithMobile/sessions')
const main_url=require('./main_url')
const {encryptWithPublicKey} =require('./confidential_encryptio')
const fs = require('fs');

const public_key_encryption = fs.readFileSync('router/publickey.text', 'utf-8');

// const {checkUserAuth}=require('./check_auth')

let file_path_patient_list=path.resolve(__dirname+'../../')+'/router/data_abdm/patientList.json'


const characters ='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
function generateString(length) {
    let result = '';
    const charactersLength = characters.length;
    for ( let i = 0; i < length; i++ ) {
        result += characters.charAt(Math.floor(Math.random() * charactersLength));
    }

    return result;
}

module.exports=(app, pool)=>{
    
    app.post('/resendotp', async (req, res) => {
        try {
            const abdmTokenResponse = await AbdmSession();
            const enter_aadhaar = await encryptWithPublicKey(public_key_encryption, req.body.enter_aadhaar);
    
            const option = {
                txnId: "", // You'll need to update this if you're tracking txnId
                scope: ["abha-enrol"],
                loginHint: "aadhaar",
                loginId: enter_aadhaar,
                otpSystem: "aadhaar"
            };
    
            const postOptions = {
                hostname: main_url.default.aabha_url,
                method: 'POST',
                path: '/abha/api/v3/enrollment/request/otp',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CM-ID': 'sbx',
                    'Authorization': 'Bearer ' + abdmTokenResponse,
                    'REQUEST-ID': uuidv4(),
                    'TIMESTAMP': new Date().toISOString()
                }
            };
    
            const postReq = https.request(postOptions, resp => {
                let bufdata = '';
                resp.on('data', chunk => {
                    bufdata += chunk;
                });
                resp.on('end', () => {
                    try {
                        const jsonResponse = JSON.parse(bufdata); // Ensure response is valid JSON
                        res.json(jsonResponse);
                    } catch (err) {
                        console.error("Failed to parse response:", bufdata);
                        res.status(500).json({ error: "Invalid response from ABDM server" });
                    }
                });
            });
    
            postReq.on('error', err => {
                console.error("HTTPS request error:", err);
                res.status(500).json({ error: "Failed to send request to ABDM" });
            });
    
            postReq.write(JSON.stringify(option));
            postReq.end();
        } catch (err) {
            console.error("Server error:", err);
            res.status(500).json({ error: "Internal server error" });
        }
    });


    app.get('/createAbhaId.html', async (req, res)=>{
        if(req.session.user){
            res.redirect('/profile')
        }else{
            res.render('createAbhaId.html', {'err':{fieldvalue:{}}, msg:'', txnId:'', txnId_aadhar_generate:'', txnId_aadhar_verify:'', txnId_enter_mobile:'', txnId_enter_mobile_verify:'', txnid_verify_email:'', xtoken:'', aadhar_no:''})
        }
    })
    app.get('/createAbhaId', (req, res)=>{
        if(req.session.user){
            res.redirect('/profile')
        }else{
            res.render('createAbhaId.html', {'err':{fieldvalue:{}}, msg:'', txnId:'', txnId_aadhar_generate:'', txnId_aadhar_verify:'', txnId_enter_mobile:'', txnId_enter_mobile_verify:'', txnid_verify_email:'', xtoken:'', aadhar_no:''})
        }
    })
     app.post('/createAbhaId', (async (req, res)=>{ 
       
        if(req.session.abdm_accessToken){

            if(req.body.enter_aadhaar){
               let enter_aadhaar= await encryptWithPublicKey(public_key_encryption, req.body.enter_aadhaar)
                let option={
                    "txnId": "",
                    "scope": [
                        "abha-enrol"
                    ],
                    "loginHint": "aadhaar",
                    "loginId": enter_aadhaar,
                    "otpSystem": "aadhaar"
                }
                console.log(enter_aadhaar)
                let postoption={
                    hostname:main_url.default.aabha_url,
                    method: 'POST',
                    path:'/abha/api/v3/enrollment/request/otp',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-CM-ID': 'sbx',
                        'Authorization':'Bearer '+req.session.abdm_accessToken,
                        'REQUEST-ID': uuidv4(),
                        'TIMESTAMP': new Date().toISOString()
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
                                     res.render('createAbhaId.html', {'err':{fieldvalue:{}}, msg:'', txnId_aadhar_generate:JSON.parse(data).txnId, txnId_aadhar_verify:'', txnId_enter_mobile:'', txnId_enter_mobile_verify:'', txnid_verify_email:'', xtoken:'', aadhar_no:req.body.enter_aadhaar})
                                }else if(resp.statusCode===401){
                                    console.log(resp.statusMessage, resp.statusCode)
                                    AbdmSession().then(respon=>{
                                        req.session.abdm_accessToken=respon
                                        res.redirect(307, '/createAbhaId');
                                    })
                                }else{
                                    console.log('err', data)
                                    res.render('createAbhaId.html', {'err':JSON.parse(data), msg:'', txnId_aadhar_generate:JSON.parse(data).txnId, txnId_aadhar_verify:'', txnId_enter_mobile:'', txnId_enter_mobile_verify:'', txnid_verify_email:'', xtoken:''})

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
               let enter_otp_aadhaar= await encryptWithPublicKey(public_key_encryption, req.body.enter_otp_aadhaar)

                let option={
                    "authData": {
                        "authMethods": [
                            "otp"
                        ],
                        "otp": {
                           
                            "txnId": req.body.txnId,
                            "otpValue": enter_otp_aadhaar,
                            "mobile": req.body.mobile_for_abha_communication
                        }
                    },
                    "consent": {
                        "code": "abha-enrollment",
                        "version": "1.4"
                    }
                }
                // {
                //     otp: req.body.enter_otp_aadhaar,
                //     txnId:req.body.txnId
                // }
                let postoption={
                    host: main_url.default.aabha_url,
                    method: 'POST',
                //  port: url().port,
                    path:'/abha/api/v3/enrollment/enrol/byAadhaar',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization':'Bearer '+req.session.abdm_accessToken,
                        'REQUEST-ID': uuidv4(),
                        'TIMESTAMP': new Date().toISOString()
                    }}
                    var post_req=https.request(postoption, resp=>{
                        let bufdata=''
                        resp.on('data', (d)=>{
                            bufdata+=d
                        })
                        resp.on('end', async ()=>{
                            var buf = Buffer.from(bufdata);
                            let data=buf.toString()
                            try{
                                if(resp.statusCode===200){
                                    console.log(JSON.parse(data).isNew, 'after_verify_aadhar')
                                    if(JSON.parse(data).isNew){
                                        res.render('createAbhaId.html', {'err':{fieldvalue:{}}, msg:'',xtoken:JSON.parse(data).tokens.token, txnId_aadhar_generate:'', txnId_aadhar_verify:JSON.parse(data).txnId, txnId_enter_mobile:'', txnId_enter_mobile_verify:'', txnid_verify_email:''})
                                    }else{
                                        try{
                                                const parsedData = JSON.parse(data);
                                                const visit = "PARAS_" + Math.floor((Math.random() * 1000) + 100);

                                                const result = await pool.query(
                                                `INSERT INTO abdm_user_details (visit, data)
                                                VALUES ($1, $2)
                                                ON CONFLICT ((data->'ABHAProfile'->>'ABHANumber'))
                                                DO UPDATE SET visit = EXCLUDED.visit, data = EXCLUDED.data
                                                RETURNING *`,
                                                [visit, parsedData]
                                                );

                                              if(result.rows.length>0){
                                                res.render('createaabhaprofile.html', {data:JSON.parse(data).ABHAProfile, xtoken:JSON.parse(data).tokens.token})
                                              }
                                        }
                                        catch(Errs){
                                    res.render('createAbhaId.html', {'err':{
                                        error:{
                                            message:'This Patient already registerd'
                                        }
                                    }, msg:'',xtoken:'', txnId_aadhar_generate:req.body.txnId, txnId_aadhar_verify:'', txnId_enter_mobile:'', txnId_enter_mobile_verify:'', txnid_verify_email:''})

                                            console.error('Error inserting abha details report:', Errs);
                                        }

                                        // fs.readFile(file_path_patient_list, 'utf-8', (err_file_path_patient_list, data_file_path_patient_list)=>{
                                        //     if (err_file_path_patient_list) {
                                        //         console.error('Error reading patient list:', err_file_path_patient_list.message);
                                        //         return;
                                        //       }
                                            
                                        //       try {
                                        //         let data_to_push=JSON.parse(data)
                                        //         const patientList = JSON.parse(data_file_path_patient_list);
                                        //         let patient_generate_carecontext={
                                        //             "referenceNumber": 'p_'+generateString(5),
                                        //             "display": "ak_"+Math.floor((Math.random() * 1000) + 100),
                                        //             "careContexts": [
                                        //               {
                                        //                 "referenceNumber": 'PARAS_'+generateString(6),
                                        //                 "display": "PARAS_"+Math.floor((Math.random() * 1000) + 100)
                                        //               }
                                        //             ]
                                        //           }
                                        //         data_to_push['patient']=patient_generate_carecontext
                                        //         if(patientList.length===0){
                                        //             patientList.push(data_to_push)
                                        //                 fs.truncate(file_path_patient_list, 0, function(){
                                        //                     fs.writeFile(file_path_patient_list, JSON.stringify(patientList), function(){
                                        //                         console.log('done')
                                        //                         res.render('createaabhaprofile.html', {data:JSON.parse(data).ABHAProfile, xtoken:JSON.parse(data).tokens.token})
        
                                        //                     })
                                        //                 })
                                        //         }
                                        //         patientList.forEach(element => {
                                        //             if(element.ABHAProfile.ABHANumber!==data_to_push.ABHAProfile.ABHANumber){
                                        //                 patientList.push(data_to_push)
                                        //                 fs.truncate(file_path_patient_list, 0, function(){
                                        //                     fs.writeFile(file_path_patient_list, JSON.stringify(patientList), function(){
                                        //                         console.log('done')
                                        //                         res.render('createaabhaprofile.html', {data:JSON.parse(data).ABHAProfile, xtoken:JSON.parse(data).tokens.token})
        
                                        //                     })
                                        //                 })
                                        //             }
                                                    
                                        //         });
                                           
                                        //         // You can now work with patientList, for example:
                                        //         // patientList.forEach(patient => console.log(patient.name));
                                            
                                        //       } catch (parseError) {
                                        //         console.error('Error parsing patient list JSON:', parseError.message);
                                        //       }
                                        // })
                                    }
                                    
                                }else if(resp.statusCode===401){
                                    AbdmSession().then(respon=>{
                                        req.session.abdm_accessToken=respon
                                        res.redirect(307, '/createAbhaId');
                                    })
                                }else{
                                    console.log(JSON.parse(data), 'err')
                                    res.render('createAbhaId.html', {'err':JSON.parse(data), msg:'',xtoken:'', txnId_aadhar_generate:req.body.txnId, txnId_aadhar_verify:'', txnId_enter_mobile:'', txnId_enter_mobile_verify:'', txnid_verify_email:''})

                                }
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
            }
            if(req.body.enter_mobile){
               let enter_mobile= await encryptWithPublicKey(public_key_encryption, req.body.enter_mobile)

                let option={
                    "txnId": req.body.txnId,
                    "scope": [
                        "abha-enrol",
                        "mobile-verify"
                    ],
                    "loginHint": "mobile",
                    "loginId": enter_mobile,
                    "otpSystem": "abdm"
                }
                
                
                let postoption={
                    hostname:main_url.default.aabha_url,
                    method: 'POST',
                //  port: url().port,
                    path:'/abha/api/v3/enrollment/request/otp',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization':'Bearer '+req.session.abdm_accessToken,
                        'REQUEST-ID': uuidv4(),
                        'TIMESTAMP': new Date().toISOString()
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
                                     res.render('createAbhaId.html', {'err':{fieldvalue:{}}, msg:'', txnId_aadhar_generate:'',xtoken:req.body.xtoken, txnId_aadhar_verify:'', txnId_enter_mobile:JSON.parse(data).txnId, txnId_enter_mobile_verify:'', txnid_verify_email:''})
                                }else if(resp.statusCode===401){
                                    AbdmSession().then(respon=>{
                                        req.session.abdm_accessToken=respon
                                        res.redirect(307, '/createAbhaId');
                                    })
                                }else{
                                     res.render('createAbhaId.html', {'err':JSON.parse(data), msg:'', txnId_aadhar_generate:'',xtoken:req.body.xtoken, txnId_aadhar_verify:'', txnId_enter_mobile:'', txnId_enter_mobile_verify:'', txnid_verify_email:''})

                                }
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
            }
            if(req.body.enter_mobile_otp){
               let enter_mobile_otp= await encryptWithPublicKey(public_key_encryption, req.body.enter_mobile_otp)

                let option={
                    "scope": [
                        "abha-enrol",
                        "mobile-verify"
                    ],
                    "authData": {
                        "authMethods": [
                            "otp"
                        ],
                        "otp": {
                            "timeStamp": new Date().toISOString(),
                            "txnId": req.body.txnId,
                            "otpValue": enter_mobile_otp
                        }
                    }
                }
                
                let postoption={
                    hostname:main_url.default.aabha_url,
                    method: 'POST',
                //  port: url().port,
                    path:'/abha/api/v3/enrollment/auth/byAbdm',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization':'Bearer '+req.session.abdm_accessToken,
                        'REQUEST-ID': uuidv4(),
                        'TIMESTAMP': new Date().toISOString()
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
                                    console.log('mobile_otp_verift', data)
                                    res.render('createAbhaId.html', {'err':{fieldvalue:{}}, msg:'', txnId_aadhar_generate:'',xtoken:req.body.xtoken, txnId_aadhar_verify:'', txnId_enter_mobile:'', txnId_enter_mobile_verify:JSON.parse(data).txnId, txnid_verify_email:''})
                                }else if(resp.statusCode===401){
                                    AbdmSession().then(respon=>{
                                        req.session.abdm_accessToken=respon
                                        res.redirect(307, '/createAbhaId');
                                    })
                                }else{
                                    res.render('createAbhaId.html', {'err':JSON.parse(data), msg:'', txnId_aadhar_generate:'',xtoken:req.body.xtoken, txnId_aadhar_verify:'', txnId_enter_mobile:'', txnId_enter_mobile_verify:'', txnid_verify_email:''})

                                }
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
            }
            if(req.body.email){
                let enc_email=await encryptWithPublicKey(public_key_encryption, req.body.email)
                let option={
                    "scope": [
                        "abha-profile",
                        "email-link-verify"
                    ],
                    "loginHint": "email",
                    "loginId": enc_email,
                    "otpSystem": "abdm"
                }
                let postoption={
                    hostname:main_url.default.aabha_url,
                    method: 'POST',
                //  port: url().port,
                    path:'/abha/api/v3/profile/account/request/emailVerificationLink',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization':'Bearer '+req.session.abdm_accessToken,
                        'REQUEST-ID': uuidv4(),
                        'TIMESTAMP': new Date().toISOString(),
                        'X-token':'Bearer '+req.body.xtoken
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
                                let post_option={
                                    hostname:main_url.default.aabha_url,
                                    method: 'GET',
                                //  port: url().port,
                                    path:'/abha/api/v3/enrollment/enrol/suggestion',
                                    headers: {
                                        'Content-Type': 'application/json',
                                        'Authorization':'Bearer '+req.session.abdm_accessToken,
                                        'REQUEST-ID': uuidv4(),
                                        'TIMESTAMP': new Date().toISOString(),
                                        'Transaction_Id':req.body.txnId
                                    }}
                                    console.log('post_option', post_option)
                                let get_req=https.request(post_option, resu=>{
                                    let out_data=''
                                    resu.on('data', dp=>{
                                        out_data+=dp
                                    })
                                    resu.on('end', ()=>{
                                        let suggetion_buffer=Buffer.from(out_data)
                                        let suggestion_data=suggetion_buffer.toString()
                                        if(resu.statusCode===200){
                                            res.render('createAbhaId.html', {'err':{fieldvalue:{}}, msg:'', txnId_aadhar_generate:'',xtoken:req.body.xtoken, txnId_aadhar_verify:'', txnId_enter_mobile:'', txnId_enter_mobile_verify:'', txnid_verify_email:JSON.parse(suggestion_data).txnId, aabha_address_list:JSON.parse(suggestion_data).abhaAddressList})
                                        }else if(resp.statusCode===401){
                                            AbdmSession().then(respon=>{
                                                req.session.abdm_accessToken=respon
                                                res.redirect(307, '/createAbhaId');
                                            })
                                        }else{
                                            res.render('createAbhaId.html', {'err':JSON.parse(suggestion_data), msg:'', txnId_aadhar_generate:'',xtoken:req.body.xtoken, txnId_aadhar_verify:'', txnId_enter_mobile:'', txnId_enter_mobile_verify:'', txnid_verify_email:'', aabha_address_list:[]})

                                        }
                                    })
                                    resu.on('error', ()=>{
                                        console.log('err')
                                    })
                                })
                                get_req.end()

                            }else if(resp.statusCode===401){
                                AbdmSession().then(respon=>{
                                    req.session.abdm_accessToken=respon
                                    res.redirect(307, '/createAbhaId');
                                })
                            }else{
                                res.render('createAbhaId.html', {'err':JSON.parse(data), msg:'', txnId_aadhar_generate:'',xtoken:req.body.xtoken, txnId_aadhar_verify:'', txnId_enter_mobile:'', txnId_enter_mobile_verify:req.body.txnId, txnid_verify_email:''})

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
                    "txnId":req.body.txnId,
                    "abhaAddress":req.body.aabhaid_suggetion,
                    "preferred":1
                 }
                 console.log('option.........................', req.body)
                let postoption={
                    host:main_url.default.aabha_url,
                    method: 'POST',
                    path:'/abha/api/v3/enrollment/enrol/abha-address',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization':'Bearer '+req.session.abdm_accessToken,
                        'REQUEST-ID': uuidv4(),
                        'TIMESTAMP': new Date().toISOString()
                    }}
                    
                    var post_req=https.request(postoption, resp=>{
                        let bufdata=''
                        resp.on('data', (d)=>{
                            bufdata+=d
                        })
                        resp.on('end', ()=>{
                            var buf = Buffer.from(bufdata);
                            let data=buf.toString()
                            console.log(data, 'ssssss')
                            try{
                                if(resp.statusCode===200){
                                    let get_profile_option= {
                                        hostname:main_url.default.aabha_url,
                                        method: 'GET',
                                    //  port: url().port,
                                        path:'/abha/api/v3/profile/account',
                                        headers: {
                                            'Content-Type': 'application/json',
                                            'Authorization':'Bearer '+req.session.abdm_accessToken,
                                            'REQUEST-ID': uuidv4(),
                                            'TIMESTAMP': new Date().toISOString(),
                                            'X-token':'Bearer '+req.body.xtoken
                                        }}
                                        console.log('get_profile_option', get_profile_option)
                                    let get_profile_request=https.request(get_profile_option, (presp)=>{
                                        let pbuffdata=''
                                        presp.on('data', (p_d)=>{
                                            pbuffdata+=p_d
                                        })
                                        presp.on('end', ()=>{
                                            let profile_data=Buffer.from(pbuffdata)
                                            let profile_string_data=profile_data.toString()
                                            if(presp.statusCode===200){
                                                res.render('createaabhaprofile.html', {data:JSON.parse(profile_string_data), xtoken:req.body.xtoken})
                                            }else if(presp.statusCode===401){
                                                AbdmSession().then(respon=>{
                                                    req.session.abdm_accessToken=respon
                                                    res.redirect(307, '/createAbhaId');
                                                })
                                            }
                                            else{

                                                console.log('profile_status_code', presp.statusCode, data)
                                    res.render('createAbhaId.html', {err:JSON.parse(data), txnId_aadhar_generate:'',aabha_address_list:req.body.aabha_address_list.split(','), txnId_aadhar_verify:'', txnId_enter_mobile:'', txnId_enter_mobile_verify:'', txnid_verify_email:req.body.txnId, xtoken:''})

                                            }
                                        })
                                        presp.on('error', ()=>{
                                            console.log('err')
                                        })
                                    })
                                    get_profile_request.end()
                                    // res.render('createaabhaprofile.html', {data:JSON.parse(data)})
                                    // res.end()
                                }
                                else if(resp.statusCode===401){

                                    AbdmSession().then(respon=>{
                                        req.session.abdm_accessToken=respon
                                        res.redirect(307, '/createAbhaId');
                                    })
                                }
                            else{
                                    
                                    console.log(req.body)
                                    res.render('createAbhaId.html', {err:JSON.parse(data), txnId_aadhar_generate:'',aabha_address_list:req.body.aabha_address_list.split(','), txnId_aadhar_verify:'', txnId_enter_mobile:'', txnId_enter_mobile_verify:'', txnid_verify_email:req.body.txnId, xtoken:''})
                                }
                            }catch(err){
                               console.log('err______', err)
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
    
))
app.get('/abhacard', (req, res) => {
    const xtoken = req.query.xtoken;
  
    if (!xtoken) {
      return res.status(400).send('Missing xtoken');
    }
  
    const options = {
      hostname: 'abhasbx.abdm.gov.in',
      path: '/abha/api/v3/profile/account/abha-card',
      method: 'GET',
      headers: {
        'X-Token': 'Bearer ' + xtoken,
        'Authorization': 'Bearer ' + req.session.abdm_accessToken, // 🔐 Ensure this is set!
        'REQUEST-ID': uuidv4(),
        'TIMESTAMP': new Date().toISOString(),
      },
    };
  
    const abdmReq = https.request(options, (abdmRes) => {
        console.log(abdmRes.statusCode, abdmRes.headers)
      if (abdmRes.statusCode === 202) {
        res.setHeader('Content-Type', 'image/png');
        abdmRes.pipe(res); // ✅ Pipe image directly
      } else {
        let errorData = '';
        abdmRes.on('data', chunk => errorData += chunk);
        abdmRes.on('end', () => {
        //   console.error('🚨 Failed to fetch ABHA card:', errorData);
          res.setHeader('Content-Type', 'application/json');
          res.status(abdmRes.statusCode).send(errorData);
        });
      }
    });
  
    abdmReq.on('error', (err) => {
      console.error('❌ Error making request:', err);
      res.status(500).send('Server Error');
    });
  
    abdmReq.end();
  });
  
}