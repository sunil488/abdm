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
  return new Promise(async (resolve, reject)=>{
    try {
      // const result = await pool.query(
      //   `SELECT * FROM abdm_user_details WHERE data #>> '{ABHAProfile,phrAddress,0}' = $1`,
      //   [data.patient_identifier]
      // );
      
      // const abdm_user = result.rows[0]
      // console.log(abdm_user, 'users')

      let postoption={
        host:'dev.abdm.gov.in',
        method: 'POST',
       //  port: url().port,
        path:'/api/hiecm/consent/v3/request/init',
        headers: {
            'Content-Type':'application/json',
            'X-CM-ID':'sbx',
            'Authorization':'Bearer '+abdm_accessToken,
            'REQUEST-ID': uuidv4(),
            'TIMESTAMP': new Date().toISOString(),
        }}

        let postdata={
          "consent": {
            "purpose": {
              "text": purpose[data.purpose_of_req].title,
              "code": data.purpose_of_req,
              "refUri": 'https://dghs-abdm.parashmis.in/callback/hiudata'
            },
            "patient": {
              "id": data.patient_identifier
            },
            "hiu": {
              "id": "Amit1993"
            },
            "hip": null,
            "careContexts": null,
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
                "value": 0,
                "repeats": 0
              }
            }
          }
        }
        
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
      } catch (err) {
        console.log(err);
      }
    
    })

  }

