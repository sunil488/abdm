// const md5 = require('md5');
const https = require('https');
const http=require('http')
const path=require('path');
const moment = require('moment');
const {writelogfile}=require('../../writelogfile')
const fs=require('fs')
const { v4: uuidv4 } = require('uuid');
module.exports.on_discover=async (abdm_accessToken, transactionId, requestId, patientid)=>{  
let file_path_patient_list=path.resolve(__dirname+'../../../')+'/router/data_abdm/patientList.json'
fs.readFile(file_path_patient_list, (file_path_patient__err, file_path_patient_list_res)=>{
    if(file_path_patient_list_res){
        let file_path_patient_list_data=JSON.parse(file_path_patient_list_res)
        file_path_patient_list_data.forEach(element => {
            if(element.id===patientid){
                let timestamp=moment.utc().format("YYYY-MM-DDTHH:mm:ss.SSSSSS")
                let postdata={
                            "requestId": uuidv4(),
                            "timestamp":timestamp,
                            "transactionId": transactionId,
                            "patient": {
                                "id":patientid,
                                "referenceNumber": element.patient.referenceNumber,
                                "display": element.patient.display,
                                "careContexts": element.patient.careContexts,
                                "matchedBy": [
                                "MOBILE"
                                ]
                            },
                            "error": null,
                            "resp": {
                                "requestId": requestId
                            }
                        }
                    let postoption={
                        host:'dev.abdm.gov.in',
                        method: 'POST',
                        path:'/gateway/v0.5/care-contexts/on-discover',
                        headers: {
                            'Content-Type':'application/json',
                            'X-CM-ID':'sbx',
                            'Authorization':'Bearer '+abdm_accessToken,
                    'Content-Length': Buffer.byteLength(JSON.stringify(postdata))
                        }}
		   // writelogfile('on_discover_response', postdata)
                      return new Promise((resolve, reject)=>{
                            var post_req= https.request(postoption, resp=>{
                                let bufdata=''
                                resp.on('data', (d)=>{
                                    bufdata+=d
                                })
                                 resp.on('end', ()=>{
                                    var buf = Buffer.from(bufdata);
                                    let data=buf.toString()
                                    try{
                                        writelogfile('on_discover_response', data)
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
                        })
            }
        });
    }
})
	
}

