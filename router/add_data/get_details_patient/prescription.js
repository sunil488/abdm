const fs=require('fs')
const path=require('path')
module.exports=(app)=>{
    app.post('/prescription.html', (req, res)=>{
        
        res.render('./add_data/get_details_patient/prescription.html', req.body)
    })
    app.post('/saveMedicationOrder', (req, res)=>{
        console.log('saveMedicationOrder=',path.join(__dirname, '../../../'))
        fs.readFile(path.join(__dirname, '../../../')+'router/data_abdm/write_precription.json', (err, result)=>{
            if(result){
                let pfile=JSON.parse(result)
                pfile.push(req.body)
                fs.truncate(path.join(__dirname, '../../../')+'router/data_abdm/write_precription.json', 0, function(){
                    fs.writeFile(path.join(__dirname, '../../../')+'router/data_abdm/write_precription.json', JSON.stringify(pfile), function(){
                        console.log('done')
                        res.end('sucess')
                    })
                })
            }
        })
    })
    app.post('/getsaveMedicationOrder', (req, res)=>{
        fs.readFile(path.join(__dirname, '../../../')+'router/data_abdm/write_precription.json', (err, result)=>{
            if(result){
                res.end(result)
            }
        })
    })
}