// const md5 = require('md5');
const https = require('https');
// const {url}= require('../main_url')
const http=require('http')
const path=require('path')
const moment=require('moment')
const {AbdmSession} =require('./LoginWithMobile/sessions');
const fs = require('fs');
// const {checkUserAuth}=require('./check_auth')
console.log(moment.utc().format("YYYY-MM-DD"))
module.exports=(app, pool)=>{
    app.get('/add_data', async (req, res)=>{
        if(req.session.login_details){
            let render_sidebar=''
            if(req.session.login_details.username==='doctor1'){
                render_sidebar=`<li class="active">
                <a href="javascript:registerNewPatient()">Register New Patient</a>
            </li>
            <li>
                <a href="javascript:renderListofPatient()">List of Registered Patients</a>
            </li>`
            }else{
                render_sidebar=`<li class="active">
                <a href="javascript:List_of_consent()">List of consent</a>
            </li>`
            }
            try{
                const result = await pool.query('SELECT * FROM abdm_user_details');
                if(result){
                    console.log(result.rows, 'llll')
                    res.render('add_data.html', {patientList:result.rows, render_sidebar:req.session.login_details.username})          
                }
            }catch(err){
                console.error('Error fetching patients:', err);
            }finally{
                // await pool.end()
            }

            // fs.readFile(path.resolve(__dirname, './data_abdm/patientList.json'), 'utf-8', ((err, jdata)=>{
            //     res.render('add_data.html', {patientList:JSON.parse(jdata), render_sidebar:req.session.login_details.username})
            // }))
        }else{
            res.redirect('/')
        }
        
    })
}