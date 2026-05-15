// const md5 = require('md5');
const https = require('https');
const http=require('http')
const path=require('path');
const fs=require('fs');
const moment = require('moment');
const { v4: uuidv4 } = require('uuid');

module.exports.consent_init=async (abdm_accessToken, data, pool)=>{
	let timestamp=moment.utc().format("YYYY-MM-DDTHH:mm:ss.SSSSSS")
  let purpose={
    CAREMGT:{title:'Care Management'},
    BTG:{title:'Break the Glass'},
    PUBHLTH:{title:'Public Health'},
    DSRCH:{title:'Disease Specific Healthcare Research'},
    PATRQT:{title:'Self Requested'},
  }

    // return new Promise(async (resolve, reject)=>{
    //   try {
    //     const result = await pool.query(
    //       `SELECT * FROM abdm_user_details WHERE data #>> '{ABHAProfile,phrAddress,0}' = $1`,
    //       [data.patient_identifier]
    //     );
        
    //     const abdm_user = result.rows[0]
    //     console.log(abdm_user, 'users')
    //     } catch (err) {
    //       console.log(err);
    //     }
      
    //   })



  let file_path_patient_list=path.resolve(__dirname+'../../../')+'/router/data_abdm/patientList.json'
      fs.readFile(file_path_patient_list, (file_path_patient__err, file_path_patient_list_res)=>{
        console.log('amit',file_path_patient__err, file_path_patient_list_res, file_path_patient_list)
        if(file_path_patient_list_res){
          let file_path_patient_list_data=JSON.parse(file_path_patient_list_res)
          file_path_patient_list_data.forEach(element => {
            if(element.id===data.patient_identifier){
              let patientReference=element.patient.referenceNumber, careContextReference=element.patient.careContexts[0].referenceNumber;

              let postoption={
                host:'dev.abdm.gov.in',
                method: 'POST',
               //  port: url().port,
                path:'/gateway/v0.5/consent-requests/init',
                headers: {
                    'Content-Type':'application/json',
                    'X-CM-ID':'sbx',
                    'Authorization':'Bearer '+abdm_accessToken
                }}
                let postdata={
                    "requestId": uuidv4(),
                    "timestamp":timestamp,
                    "consent": {
                      "purpose": {
                        "text": purpose[data.purpose_of_req].title,
                        "code": data.purpose_of_req,
                        "refUri": 'https://dghs-abdm.parashmis.in/callback/hiudata'
                      },
                      "patient": {
                        "id": data.patient_identifier
                      },
                      "hip": {
                        "id": "UHID111"
                      },
                      "careContexts": [
                        {
                          "patientReference": patientReference,
                          "careContextReference": careContextReference
                        }
                      ],
                      "hiu": {
                        "id": "Amit1993"
                      },
                      "requester": {
                        "name": "PARAS HSR Clinic",
                        "identifier": {
                          "type": "REGNO",
                          "value": "KR1001",
                          "system": "https://www.srishtisoft.com"
                        }
                      },
                      "hiTypes": data.Health_info_type,
                      "permission": {
                        "accessMode": "VIEW",
                        "dateRange": {
                          "from": new Date(data.Health_info_from).toISOString(),
                          "to": new Date(data.Health_info_to).toISOString()
                        },
                        "dataEraseAt": new Date(data.Consent_Expiry).toISOString(),
                        "frequency": {
                          "unit": "HOUR",
                          "value": 1,
                          "repeats": 0
                        }
                      }
                    }
                  } 
                 
              return new Promise((resolve, reject)=>{
                    var post_req= https.request(postoption, resp=>{
                        let bufdata=''
                        console.log(resp.statusCode)
                        resp.on('data', (d)=>{
                            bufdata+=d
                        })
                         resp.on('end', ()=>{
                            var buf = Buffer.from(bufdata);
                            let data=buf.toString()
                            console.log('buff_da', data)
                            try{
                               resolve(data) 
                            }catch(err){
                                if (err) throw err;
                            }
                            })
                        resp.on('error', (err)=>{
                            console.log('err', err)
                            reject(err)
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

