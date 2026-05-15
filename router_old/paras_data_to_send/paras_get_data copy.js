const https = require('https');
const fs=require('fs')
const path=require('path')

module.exports.paras_get_data=async ()=>{
    return new Promise((resolve, reject)=>{

    fs.readFile(path.join(__dirname, '../')+'paras_data_to_send/file_to_send.json', ((err, result)=>{
        let parsedata=JSON.parse(result)
        console.log('hiu', parsedata[0])
        let hitypes={
            "DiagnosticReport":{api_path:"abdm_diagnostic"},
            "Prescription":{api_path:"abdm_prescription"},
            "ImmunizationRecord":{api_path:"abdm_immunisaction"},
            "DischargeSummary":{api_path:"abdm_discharge_summary"},
            "OPConsultation":{api_path:"abdm_consultation"},
            "HealthDocumentRecord":{api_path:"abdm_healath_doc"},
            "WellnessRecord":{api_path:"abdm_wellness"}
        }
        parsedata.forEach(element => {
            let path=hitypes[element].api_path

      let postoption={
            host:'paras-demoin-erps-live.parashmis.in',
            method: 'POST',
           //  port: url().port,
            path:'/api_abdm/'+path,
            headers: {
                'Content-Type':'application/json',
            }}
            let postdata={}
                var post_req= https.request(postoption, resp=>{
                    let bufdata=''
                    resp.on('data', (d)=>{
                        bufdata+=d
                    })
                     resp.on('end', ()=>{
                        var buf = Buffer.from(bufdata);
                        let data=buf.toString()
                        try{
                           resolve(data) 
                        }catch(err){
                            if (err) throw err;
                            // console.log(err)
                        }
                        })
                    resp.on('error', (err)=>{
                        reject(err)
                        console.log('err')
                    })
                })
                post_req.write(JSON.stringify(postdata))
                post_req.end() 
        });
        
    }))

            })
}


