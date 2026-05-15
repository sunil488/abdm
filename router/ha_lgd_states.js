// const md5 = require('md5');
const https = require('https');
// const {url}= require('../main_url')
const http=require('http')
const path=require('path')
const {AbdmSession} =require('./LoginWithMobile/sessions')
var request = require('request');
// const {checkUserAuth}=require('./check_auth')
module.exports=(app)=>{
     app.get('/ha_lgd_states', ((req, res)=>{ 
        AbdmSession().then(respon=>{
            req.session.abdm_accessToken=respon
        
        if(req.session.abdm_accessToken){
            let postoption={
                host:'healthidsbx.abdm.gov.in',
                method: 'GET',
                path:'/api/v1/ha/lgd/states',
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
                        
                        res.status(200).send(data)
                        // res.end()
                    })
                    resp.on('error', ()=>{
                        console.log('err')
                    })
                    
                })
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