// const md5 = require('md5');
const https = require('https');
// const {url}= require('../main_url')
const http=require('http')
const path=require('path')
const {AbdmSession} =require('../../LoginWithMobile/sessions')
const {generate_auth_init} =require('./generate_auth_init');
const fs=require('fs')
// const {checkUserAuth}=require('./check_auth')
// AbdmSession().then(respon=>{
//     req.session.abdm_accessToken=respon
//     res.redirect(307, '/profile');
// })
let auth_on_init_obj={}
module.exports=(app)=>{
 app.post('/auth_init',(req, res)=>{
        AbdmSession().then(accessToken=>{
            generate_auth_init(accessToken, req.body.swasthyaId, req.body.auth_mode).then((generate_auth)=>{
                let interval=setInterval(()=>{
                    if(Object.keys(auth_on_init_obj).length!==0){
                        clearInterval(interval)
                        res.end(JSON.stringify(auth_on_init_obj))
                        auth_on_init_obj={}
                    } 
                }, 0)
            })
        })
      
    })
}
module.exports.auth_on_initHandlerData=(ev)=> {
    return new Promise((resolve, reject) => {
         if(Object.keys(ev).length!==0){
            auth_on_init_obj=ev
            resolve('sucess')
         }else{
            reject('null')
         }
    });
}