// const md5 = require('md5');
const https = require('https');
// const {url}= require('../main_url')
const http=require('http')
const path=require('path')
const {AbdmSession} =require('../LoginWithMobile/sessions');
const fs = require('fs');
let {consent_init} =require('./consent_init');
let {fetch_modes}=require('./fetch_modes');
// const {checkUserAuth}=require('./check_auth')
let consent_request_confirm_obj={}

module.exports=(app, pool)=>{
    app.get('/Consent_request/list_consent.html', (req, res)=>{
        res.render('Consent_request/list_consent.html')
    })
    app.post('/consent-requests/init', (req, res)=>{
        AbdmSession().then(session_token=>{
            consent_init(session_token, req.body, pool).then(consent_out=>{
                let interval=setInterval(()=>{
                    if(Object.keys(consent_request_confirm_obj).length!==0){
                        clearInterval(interval)
                        res.end(JSON.stringify(consent_request_confirm_obj))
                        consent_request_confirm_obj={}
                    } 
                }, 0)
                console.log(consent_out, 'consent_out')
            })
        })
        // console.log(req.body)
        // res.end('done')
    })
    app.post('/fetch_mode', (req, res)=>{
        console.log(req.body)
        AbdmSession().then(token=>{
            fetch_modes(token, req.body.id).then((fetch_modes_res)=>{
                console.log('fetch_modes_res', fetch_modes_res)
                res.end(fetch_modes_res)
            })
        })
    })
}
module.exports.consent_request_confirm=(ev)=> {
    return new Promise((resolve, reject) => {
         if(Object.keys(ev).length!==0){
            consent_request_confirm_obj=ev
            resolve('sucess')
         }else{
            reject('null')
         }
    });
}