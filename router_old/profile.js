// const md5 = require('md5');
const https = require('https');
// const {url}= require('../main_url')
const http=require('http')
const path=require('path')
const {AbdmSession} =require('./LoginWithMobile/sessions')
const fs=require('fs')
const moment=require('moment')

// const {checkUserAuth}=require('./check_auth')
module.exports=(app)=>{
    app.get('/profile', (req, res)=>{
        if(req.session.user){
            console.log(req.session.user)
            if(req.session.abdm_accessToken){
                let session=JSON.parse(req.session.user)
                let postoption={
                    host:'healthidsbx.abdm.gov.in',
                    method: 'GET',
                    path:'/api/v2/account/profile',
                    headers: {
                        'Content-Type':'application/json',
                        'Authorization':'Bearer '+req.session.abdm_accessToken,
                        'X-Token':'Bearer '+session.token,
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
                                    fs.readFile(path.resolve(__dirname, './data_abdm/patientList.json'),'utf-8', function (err, fdata) {
                                        
                                        let ndata=JSON.parse(fdata)
                                        JSON.parse(data).visit_date=moment().format("YYYY-MM-DD")
                                        ndata.push(JSON.parse(data))
                                        console.log(ndata)
                                        fs.writeFile(path.resolve(__dirname, './data_abdm/patientList.json'), JSON.stringify(ndata),function(err, result) {
                                            if(err) console.log('error', err);
                                          });
                                    })
                                    res.render('profile.html', {data:JSON.parse(data)})
                                }
                                if(resp.statusCode===401){
                                    res.end()
                                    AbdmSession().then(respon=>{
                                        req.session.abdm_accessToken=respon
                                        res.redirect(307, '/profile');
                                    })
                                }
                                if(resp.statusCode!==200&&resp.statusCode!==401){
                                    res.redirect('/logout')
                                }
                            }catch(err){
                                if (err) throw err;
                            }
                            })
                        resp.on('error', ()=>{
                            console.log('err')
                        })
                    })
                post_req.end() 
            }else{
                AbdmSession().then(respon=>{
                    req.session.abdm_accessToken=respon
                    res.redirect(307, '/profile');
                })  
            }
        }
        else{
            res.redirect('/')
        }
       
    })
}