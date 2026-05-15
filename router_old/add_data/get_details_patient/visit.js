const fs=require('fs')
const path=require('path')
module.exports=(app)=>{
    app.post('/visit.html', (req, res)=>{
        
        res.render('./add_data/get_details_patient/visit.html', req.body)
    })
    app.post('/saveVisit', (req, res)=>{
        console.log(req.body)
        res.end('done')
    })
}