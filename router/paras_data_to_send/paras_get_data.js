const https = require('https');
const fs=require('fs')
const path=require('path')

module.exports.paras_get_data= (pool, phradd)=>{
    console.log( phradd, 'paras_get_data')
    return new Promise(async (resolve, rejects)=>{
        try{
            const [
                dischargesummary,
                diagnostic_reports,
                healthdocument,
                immunization,
                opconsultation,
                prescription,
                wellnessrecord,
                invoicesrecord
              ] = await Promise.all([
                pool.query(`SELECT * FROM dischargesummary WHERE abha_id = $1`, [phradd]),
                pool.query(`SELECT * FROM diagnostic_reports WHERE abha_id = $1`, [phradd]),
                pool.query(`SELECT * FROM healthdocument WHERE abha_id = $1`, [phradd]),
                pool.query(`SELECT * FROM immunization WHERE abha_id = $1`, [phradd]),
                pool.query(`SELECT * FROM opconsultation WHERE abha_id = $1`, [phradd]),
                pool.query(`SELECT * FROM prescription WHERE abha_id = $1`, [phradd]),
                pool.query(`SELECT * FROM wellnessrecord WHERE abha_id = $1`, [phradd]),
                pool.query(`SELECT * FROM invoicesrecord WHERE abha_id = $1`, [phradd])
              ]);
              console.log(diagnostic_reports.rows[0], 'diagnostic_reports')
              let all_file=[]
              if(diagnostic_reports.rowCount > 0){
                  all_file.push(JSON.stringify(diagnostic_reports.rows[0].data))
              }else{
                all_file.push(JSON.stringify({}))
            }
              if(prescription.rowCount > 0){
                all_file.push(JSON.stringify(prescription.rows[0].data))
            }else{
                all_file.push(JSON.stringify({}))
            }
            if(immunization.rowCount > 0){
                all_file.push(JSON.stringify(immunization.rows[0].data))
            }else{
                all_file.push(JSON.stringify({}))
            }
            if(dischargesummary.rowCount > 0){
                all_file.push(JSON.stringify(dischargesummary.rows[0].data))
            }else{
                all_file.push(JSON.stringify({}))
            }
            if(opconsultation.rowCount > 0){
                all_file.push(JSON.stringify(opconsultation.rows[0].data))
            }else{
                all_file.push(JSON.stringify({}))
            }
            if(healthdocument.rowCount > 0){
                all_file.push(JSON.stringify(healthdocument.rows[0].data))
            }else{
                all_file.push(JSON.stringify({}))
            }
            if(wellnessrecord.rowCount > 0){
                all_file.push(JSON.stringify(wellnessrecord.rows[0].data))
            }else{
                all_file.push(JSON.stringify({}))
            }
            if(invoicesrecord.rowCount > 0){
                all_file.push(JSON.stringify(invoicesrecord.rows[0].data))
            }else{
                all_file.push(JSON.stringify({}))
            }
            console.log(all_file, 'all_file')
            resolve(all_file)
    
            
        }catch(err){
            rejects(err)
        }
        
    });

    // return new Promise((resolve, reject)=>{
    // fs.readFile(path.join(__dirname, '../')+'paras_data_to_send/file_to_send.json', ((err, result)=>{
    //     let parsedata=JSON.parse(result)

    //     console.log('hiu', parsedata)
    //     let hitypes={
    //         "DiagnosticReport":"DiagnosticReportRecord",
    //         "Prescription":"PrescriptionRecord",
    //         "ImmunizationRecord":"ImmunizationRecord",
    //         "DischargeSummary":"DischargeSummaryRecord",
    //         "OPConsultation":"OPConsultRecord",
    //         "HealthDocumentRecord":"HealthDocumentRecord",
    //         "WellnessRecord":"WellnessRecord",
    //         "Invoice":"StructureDefinition-InvoiceRecord"
    //     }
    // let total_file=[]

    //     parsedata.forEach((element, key) => {
    //         let path=hitypes[element]

    //   let postoption={
    //         host:'dghs-abdm.parashmis.in',
    //         method: 'GET',
    //        //  port: url().port,
    //         path:'/fhir/'+path+'.json',
    //         headers: {
    //             'Content-Type':'application/json',
    //         }}
    //         let postdata={}
    //             var post_req= https.request(postoption, resp=>{
    //                 let bufdata=''
    //                 resp.on('data', (d)=>{
    //                     bufdata+=d
    //                 })
    //                  resp.on('end', ()=>{
    //                     var buf = Buffer.from(bufdata);
    //                     let data=buf.toString()
    //                     try{
    //                         total_file.push(data)
    //                        // console.log(key,(parsedata.length-1), 'paras')
    //                         if(key===(parsedata.length-1)){
    //                             resolve(total_file) 
    //                             console.log(total_file, 'amitlllll')
    //                         }
    //                     }catch(err){
    //                         if (err) throw err;
    //                         // console.log(err)
    //                     }
    //                     })
    //                 resp.on('error', (err)=>{
    //                     reject(err)
    //                     console.log('err')
    //                 })
    //             })
    //             post_req.write(JSON.stringify(postdata))
    //             post_req.end() 
    //     });
    // }))

    //         })
}

