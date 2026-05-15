const fs=require('fs')
const path=require('path')
module.exports=(app)=>{
    app.post('/Consult.html', (req, res)=>{
        
        res.render('./add_data/get_details_patient/Consult.html', req.body)
    })
    app.post('/create_Diagnosis', (req, res)=>{
        console.log('create_Diagnosis ', req.body)
        res.end('done')
    })
    app.post('/create_Systemic_Examinations', (req, res)=>{
        console.log('create_Systemic_Examinations ', req.body)

        res.end('create_Systemic_Examinations')
    })
}