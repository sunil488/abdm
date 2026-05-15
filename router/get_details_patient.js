// const md5 = require('md5');
const https = require('https');
// const {url}= require('../main_url')
const http=require('http')
const path=require('path')
const {AbdmSession} =require('./LoginWithMobile/sessions')
// const {checkUserAuth}=require('./check_auth')
module.exports=(app)=>{
    app.post('/add_data/get_details_patient.html', (req, res)=>{
        
        res.render('add_data/get_details_patient.html', {patientDetails:JSON.parse(req.body.ev)})
    })
}