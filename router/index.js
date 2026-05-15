// const md5 = require('md5');
const https = require('https');
// const {url}= require('../main_url')
const http=require('http')
const path=require('path')
const {AbdmSession} =require('./LoginWithMobile/sessions')
var request = require('request');
const bcrypt = require('bcrypt');

async function generateHash(password) {
  const hash = await bcrypt.hash(password, 10);
  return hash
//   console.log(`Hashed password: ${hash}`);
}

// const {checkUserAuth}=require('./check_auth')
module.exports= (app, pool)=>{
    app.post('/create_Login', async (req, res)=>{
        // let user=[
        //     {username:'doctor1', password:'abc@123'},
        //     {username:'doctor2', password:'abc@123'}
        // ]
        // let username=req.body.username
        // let password=req.body.password
        // console.log(username, password)
        // let obj={}
        // user.forEach((key)=>{
        //     if((key.username===username)&&(key.password===password)){
        //         console.log('true', key)
        //         obj=key
        //     }
        // })
        // if(Object.keys(obj).length!==0){
        //     req.session.login_details=obj
        //     res.redirect('/add_data')
        // }else{
        //     res.render('create_login.html', {err:'Please enter valid details'})
        // }
        try {
            const result = await pool.query(
              'SELECT * FROM users WHERE username = $1',
              [req.body.username]
            );
        
            if (result.rows.length === 0) {
                res.render('create_login.html', {err:'User not found'})

            }
        
            const user = result.rows[0];
            const isMatch = await bcrypt.compare(req.body.password, user.password_hash);
        
            if (!isMatch) {
                res.render('create_login.html', {err:'Incorrect Password'})
            }
            req.session.login_details=user
            res.redirect('/add_data')
            //res.json({ message: 'Login successful', username: user.username });
        
          } catch (err) {
            console.error('Login error:', err);
            res.render('create_login.html', {err:'Internal server err'})
          }
    })
    app.get('/create_login', (req, res)=>{
        // if(req.session.user){
        //     res.redirect('/profile')
        // }else{

        //     res.render('index.html', {'err':'', msg:'', txnId:''})
        // }
        if(req.session.login_details){
            res.redirect('/add_data')
        }else{
            res.render('create_login.html', {err:''})
        }
    })
    app.get('/index.html', (req, res)=>{
        // if(req.session.user){
        //     res.redirect('/profile')
        // }else{

        //     res.render('index.html', {'err':'', msg:'', txnId:''})
        // }
        if(req.session.login_details){
            res.redirect('/add_data')
        }else{
            res.render('create_login.html', {err:''})
        }
    })
    app.get('/', (req, res)=>{
        // if(req.session.user){
        //     res.redirect('/profile')
        // }else{

        //     res.render('index.html', {'err':'', msg:'', txnId:''})
        // }
        if(req.session.login_details){
            res.redirect('/add_data')
        }else{
            res.render('create_login.html', {err:''})
        }
    })
     app.post('/', ((req, res)=>{    
        AbdmSession().then(respon=>{
            req.session.abdm_accessToken=respon
           
       if(req.body.mobile_with_mobile){
            if(req.session.abdm_accessToken){
                let option={
                    "mobile": req.body.mobile_number
                }
                let postoption={
                    host:'healthidsbx.abdm.gov.in',
                    method: 'POST',
                    // port: 443,
                    path:'/api/v2/registration/mobile/login/generateOtp',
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
                            console.log(req.session.abdm_accessToken)
                            try{
                                if(resp.statusCode===200){
                                    res.render('validateotp.html', {txnId:JSON.parse(data).txnId, login_with:'mobile_no'})
                                }
                                if(resp.statusCode===401){
                                    AbdmSession().then(respon=>{
                                        req.session.abdm_accessToken=respon
                                        res.redirect(307, '/');
                                    })
                                }
                                if(resp.statusCode!==200&&resp.statusCode!==401){
                                    res.render('index.html', {'err':JSON.parse(data).message+','+JSON.parse(data).details[0].message, msg:'', txnId:''})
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
                post_req.on('timeout', ()=>{
                    post_req.destroy()
                })
                post_req.on('error', (err)=>{
                    console.log('err', err)
                    post_req.destroy()
                })
                post_req.end() 
            }else{
                AbdmSession().then(respon=>{
                    req.session.abdm_accessToken=respon
                    res.redirect(307, '/');
                })
            }
       }
       if(req.body.mobile_with_aadhaar){
        console.log(req.body)
        if(req.session.abdm_accessToken){
            let option={
                "healthId": req.body.mobile_aadhaar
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
                                                console.log(option_1)
                                                if(resp_1.statusCode===200){
                                                    res.render('validateotp.html', {txnId:JSON.parse(data_1).txnId, login_with:'aadhaar'})
                                                }
                                                if(resp.statusCode===401){
                                                    AbdmSession().then(respon=>{
                                                        req.session.abdm_accessToken=respon
                                                        res.redirect(307, '/');
                                                    })
                                                }
                                                if(resp.statusCode!==200&&resp.statusCode!==401){
                                                      res.render('index.html', {'err':JSON.parse(data_1).message+','+JSON.parse(data_1).details[0].message, msg:'', txnId:''})
                                                }
                                            }
                                            catch(err){
                                                console.log(err)
                                            }
                                        })
                                        resp_1.on('error', ()=>{
                                            console.log('err')
                                        })
                                    })
                                    post_req_1.write(JSON.stringify(option_1))
                                    post_req_1.end()
                            }
                            if(resp.statusCode===401){
                                AbdmSession().then(respon=>{
                                    req.session.abdm_accessToken=respon
                                    res.redirect(307, '/');
                                })
                            }
                            if(resp.statusCode!==200&&resp.statusCode!==401){
                                 res.render('index.html', {'err':JSON.parse(data).message+','+JSON.parse(data).details[0].message, msg:'', txnId:''})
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