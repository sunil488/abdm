const https = require('https');
// const {url}= require('../main_url')
const http=require('http')
const path=require('path')
const {AbdmSession} =require('../../LoginWithMobile/sessions')
const fs=require('fs')
const moment = require('moment');
const {addContext}=require('./add_context') 
const {writelogfile}=require('../../../writelogfile');
let on_add_contexts={}
module.exports=(app)=>{
    app.post('/submitPatient',(req, res)=>{
          console.log(req.body)
         
        writelogfile('submitPatient', req.body)

        AbdmSession().then(acesstoken=>{
            addContext(acesstoken, req.body.accessToken, req.body.swasthyaId).then(addContext_res=>{
                console.log('amitttt', addContext_res)
                writelogfile('addContext_res', addContext_res)
            })
        })
        let interval=setInterval(()=>{
            if(Object.keys(on_add_contexts).length!==0){
                clearInterval(interval)
                res.end(JSON.stringify(on_add_contexts))
                on_add_contexts={}
            } 
        }, 0)
       })
   }

   module.exports.on_add_contexts=(ev)=> {
    return new Promise((resolve, reject) => {
         if(Object.keys(ev).length!==0){
            on_add_contexts=ev
            resolve(ev)
         }else{
            reject('null')
         }
    });
}