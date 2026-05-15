// const md5 = require('md5');
const https = require('https');
// const {url}= require('../main_url')
const http=require('http')
const path=require('path')
const {AbdmSession} =require('./LoginWithMobile/sessions')
// const {checkUserAuth}=require('./check_auth')
module.exports=(app)=>{
    app.get('/add_data/newpatient.html', (req, res)=>{
        console.log('newpatient', req.body)
        res.render('add_data/newPatient.html')
    })
}