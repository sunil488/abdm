// const md5 = require('md5');
const https = require('https');
const http=require('http')
const path=require('path');
const moment = require('moment');
const { v4: uuidv4 } = require('uuid');
const {writelogfile}=require('../../writelogfile')
// {
//   "privateKey": "DrROH+E76JLWkttNVy1gDxhrGrfa5VOQ9k8gd/VwDPw=",
//   "publicKey": "BEvKgW1dv4z5eW/naxulDOkz8l85IsI5laRDuFeMTa+XGFg/aSmxRSH8QTCDYp7k7XXN37cu3USpEyWEynDjPp8=",
//   "x509PublicKey": "MIIBMTCB6gYHKoZIzj0CATCB3gIBATArBgcqhkjOPQEBAiB/////////////////////////////////////////7TBEBCAqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqYSRShRAQge0Je0Je0Je0Je0Je0Je0Je0Je0Je0Je0JgtenHcQyGQEQQQqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq0kWiCuGaG4oIa04B7dLHdI0UySPU1+bXxhsinpxaJ+ztPZAiAQAAAAAAAAAAAAAAAAAAAAFN753qL3nNZYEmMaXPXT7QIBCANCAARLyoFtXb+M+Xlv52sbpQzpM/JfOSLCOZWkQ7hXjE2vlxhYP2kpsUUh/EEwg2Ke5O11zd+3Lt1EqRMlhMpw4z6f",
//   "nonce": "ciBoN769+A8Hw7suuHuUs/NWbEvU4ucPCIZfBnxOubE="
// }
module.exports.cm_request_init=async (abdm_accessToken, hiRequest_consent_id, dateRange)=>{
	let timestamp=moment.utc().format("YYYY-MM-DDTHH:mm:ss.SSSSSS")
      let postoption={
            host:'dev.abdm.gov.in',
            method: 'POST',
           //  port: url().port,
            path:'/api/hiecm/data-flow/v3/health-information/request',
            headers: {
                'Content-Type':'application/json',
                'X-CM-ID':'sbx',
                'X-HIU-ID':'Amit1993',
                'Authorization':'Bearer '+abdm_accessToken,
                "REQUEST-ID": uuidv4(),
                "TIMESTAMP":new Date().toISOString(),
            }}
            let postdata={
                "hiRequest": {
                  "consent": {
                    "id": hiRequest_consent_id
                  },
                  "dateRange": dateRange,
                  "dataPushUrl": "https://dghs-abdm.parashmis.in/callback/hiudata",
                  "keyMaterial": {
                    "cryptoAlg": "ECDH",
                    "curve": "Curve25519",
                    "dhPublicKey": {
                      "expiry": "2026-07-15T12:20:30.021Z",
                      "parameters": "Curve25519/32byte random key",
                      "keyValue": "MIIBMTCB6gYHKoZIzj0CATCB3gIBATArBgcqhkjOPQEBAiB/////////////////////////////////////////7TBEBCAqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqYSRShRAQge0Je0Je0Je0Je0Je0Je0Je0Je0Je0Je0JgtenHcQyGQEQQQqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq0kWiCuGaG4oIa04B7dLHdI0UySPU1+bXxhsinpxaJ+ztPZAiAQAAAAAAAAAAAAAAAAAAAAFN753qL3nNZYEmMaXPXT7QIBCANCAARLyoFtXb+M+Xlv52sbpQzpM/JfOSLCOZWkQ7hXjE2vlxhYP2kpsUUh/EEwg2Ke5O11zd+3Lt1EqRMlhMpw4z6f"
                    },
                    "nonce": "ciBoN769+A8Hw7suuHuUs/NWbEvU4ucPCIZfBnxOubE="
                  }
                }
              }
              console.log('health-information_cm_request', JSON.stringify(postdata))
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
                          console.log('health_status', resp.statusCode, resp.statusMessage)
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

