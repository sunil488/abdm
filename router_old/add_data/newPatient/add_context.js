// const md5 = require('md5');
const https = require('https');
const http=require('http')
const path=require('path');
const moment = require('moment');
const {writelogfile}=require('../../../writelogfile');

const { v4: uuidv4 } = require('uuid');
const characters ='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
const fs=require('fs')
function generateString(length) {
    let result = '';
    const charactersLength = characters.length;
    for ( let i = 0; i < length; i++ ) {
        result += characters.charAt(Math.floor(Math.random() * charactersLength));
    }

    return result;
}

module.exports.addContext=async (abdm_accessToken, accessToken, swasthyaId)=>{
	let timestamp=moment.utc().format("YYYY-MM-DDTHH:mm:ss.SSSSSS")
          let postdata={
                "requestId": uuidv4(),
                "timestamp":timestamp,
                "link": {
                    "accessToken": accessToken,
                    "patient": {
                      "referenceNumber": 'p_'+generateString(5),
                      "display": "ak_"+Math.floor((Math.random() * 1000) + 100),
                      "careContexts": [
                        {
                          "referenceNumber": 'PARAS_'+generateString(6),
                          "display": "PARAS_"+Math.floor((Math.random() * 1000) + 100)
                        }
                      ]
                    }
                  }
              }
let file_path=path.resolve(__dirname+'../../../../'+'router/data_abdm/patientList.json')

              fs.readFile(file_path, (err, result)=>{
                if(result){
                    let fdata=JSON.parse(result)
                    fdata.forEach(element => {
                        if(element.id===swasthyaId){
                            element.patient=postdata.link.patient
                        }
                    });
                    fs.truncate(file_path, ()=>{
                        fs.writeFile(file_path, JSON.stringify(fdata), ((err, res)=>{}))
                    })
                }
              })
            
              writelogfile('addContext_data', postdata)
		let postoption={
            host:'dev.abdm.gov.in',
            method: 'POST',
            path:'/gateway/v0.5/links/link/add-contexts',
            headers: {
                'Content-Type':'application/json',
                'X-CM-ID':'sbx',
                'Authorization':'Bearer '+abdm_accessToken,
		'Content-Length': Buffer.byteLength(JSON.stringify(postdata))
            }}

            
              console.log('ddmdkdm',JSON.stringify(postdata))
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
            })
}

