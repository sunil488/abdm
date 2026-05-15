const https = require('https');
const http=require('http')
const path=require('path');
const moment = require('moment');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');

module.exports.data_sent=async (abdm_accessToken, transactionId, sendernonce, keywhen_hip_send_data, encryptedData, careContextReference, dataPushUrl)=>{
	let timestamp=moment.utc().format("YYYY-MM-DDTHH:mm:ss.SSSSSS")
  let data_push_url=new URL(dataPushUrl)
          let postdata= {
                "pageNumber": 1,
               "pageCount": 1,
               "transactionId": transactionId,
               "entries": [
                    {
                   "content": encryptedData,
                   "media": "application/fhir+json",
                   "checksum": "string",
                   "careContextReference": careContextReference
                 } 
               ],
               "keyMaterial": {
                 "cryptoAlg": "ECDH",
                 "curve": "Curve25519",
                 "dhPublicKey": {
                     "expiry": "2022-10-27T12:20:30.021Z",
                     "parameters": "Curve25519/32byte random key",
                     "keyValue": keywhen_hip_send_data
                   },
                 "nonce": sendernonce
               }
             }
	// fs.readFile('logfile', function (err, data) {
  //           data+=new Date().toISOString()+'<---url---->data__________________sent<-------new data------->'+JSON.stringify(postdata)+'\n'
  //           fs.writeFile("logfile", data,function(err, result) {
  //               if(err) console.log('error', err);
  //             });
  //       })

	let postoption={
            host:data_push_url.hostname,
            method: 'POST',
            path:data_push_url.pathname,
            headers: {
                'Content-Type':'application/json',
                'Content-Length': Buffer.byteLength(JSON.stringify(postdata))
            }}
	// console.log(JSON.stringify(postdata))
          return new Promise((resolve, reject)=>{
                var post_req= https.request(postoption, resp=>{
                    let bufdata=''
                    resp.on('data', (d)=>{
                        bufdata+=d
                    })
                     resp.on('end', ()=>{
                        var buf = Buffer.from(bufdata);
                        let data=buf.toString()
                        console.log(data,'=data')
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


