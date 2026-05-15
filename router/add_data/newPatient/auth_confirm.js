// const md5 = require('md5');
const https = require('https');
// const {url}= require('../main_url')
const http=require('http')
const path=require('path')
const {AbdmSession} =require('../../LoginWithMobile/sessions')
const {generate_auth_confirm} =require('./generate_auth_confirm');
const fs=require('fs')
const {writelogfile}=require('../../../writelogfile')
const moment=require('moment')

// const {checkUserAuth}=require('./check_auth')
// AbdmSession().then(respon=>{
//     req.session.abdm_accessToken=respon
//     res.redirect(307, '/profile');
// })
let auth_on_confirm_obj={}
console.log(path.resolve(__dirname+'../../../../'+'router/data_abdm/patientList.json'), 'amit')
module.exports=(app)=>{
 app.post('/auth_confirm',(req, res)=>{
    writelogfile('auth_confirm', req.body)
        AbdmSession().then(accessToken=>{

            generate_auth_confirm(accessToken,req.body.txnId, req.body.otpvalue, req.body).then((generate_auth)=>{
                
                let interval=setInterval(()=>{
                    if(Object.keys(auth_on_confirm_obj).length!==0){
                        clearInterval(interval)
                        writelogfile('generate_auth', auth_on_confirm_obj)
                        let file_path=path.resolve(__dirname+'../../../../'+'router/data_abdm/patientList.json')
                        fs.readFile(file_path, ((err, result)=>{
                            let data=JSON.parse(result)
                            let push_arr=true
                            data.forEach(element => {
                               if(element.id===auth_on_confirm_obj.auth.patient.id){
                                    push_arr=false
                               } 
                            });
                        writelogfile('push_arr', push_arr)

                        if(push_arr===true){
                            try{
                                writelogfile('start', 'done')

                                writelogfile('istart', auth_on_confirm_obj)
                                writelogfile('istartd', data)
                                auth_on_confirm_obj.auth.patient.visit_date=moment().format("YYYY-MM-DD")
                                data.push(auth_on_confirm_obj.auth.patient)
                                writelogfile('Estart', auth_on_confirm_obj.auth.patient)
                                writelogfile('Estartd', data)
                                fs.truncate(file_path, 0, ()=>{
                                    fs.writeFile(file_path, JSON.stringify(data), ((err, write_res)=>{
                                        console.log('done')
                        writelogfile('push_arr_write', 'done')
                        res.end(JSON.stringify(auth_on_confirm_obj))
                        auth_on_confirm_obj={}

                                    }))
                                })
                            }
                            catch(err){
                                writelogfile('push_arr_err', err)

                            }
                       
                            }else{
                                res.end(JSON.stringify(auth_on_confirm_obj))
                                auth_on_confirm_obj={}
                            }
                        }))
                       
                    } 
                }, 0)
            })
        })
      
    })
}
module.exports.auth_on_confirmHandlerData=(ev)=> {
    return new Promise((resolve, reject) => {
         if(Object.keys(ev).length!==0){
            auth_on_confirm_obj=ev
            resolve('sucess')
         }else{
            reject('null')
         }
    });
}