// const md5 = require('md5');
const https = require('https');
const http=require('http')
const path=require('path');
const moment = require('moment');
const main_url=require('../main_url')
const { v4: uuidv4 } = require('uuid'); 
const fs=require('fs')
const {AbdmSession} =require('../LoginWithMobile/sessions')



module.exports=(app)=>{
    app.post('/hip_initiate_linking_multiple', (req, res)=>{
        AbdmSession().then(respon=>{
            let option={
                "abhaNumber": req.body.abhaNumber,
                "abhaAddress": req.body.abhaAddress,
                "patient": []
            }

            let hi_types_to_post=req.body.hitpyes

            hi_types_to_post.forEach(ele=>{
                option.patient.push({
                    "referenceNumber": uuidv4(),
                        "display": ele,
                        "careContexts": [
                            {
                                "referenceNumber": uuidv4(),
                                "display": ele
                            }
                        ],
                        "hiType": ele,
                        "count": 1
                    })
            })

        
        fs.readFile(path.join(__dirname, '../')+'/v3_save_documentsw/hip_token.json', 'utf8', function(err, data){
            if (err) {
                console.error('Error reading hip_token.json:', err);
                return;
              }
              try{
                let token_data=JSON.parse(data)
                token_data.forEach(ele=>{
                    if(ele.abhaAddress===req.body.abhaAddress){
                        // linkToken=ele.linkToken
                        let postoption={
                            host:main_url.default.hip_url,
                            method: 'POST',
                           //  port: url().port,
                            path:'/api/hiecm/hip/v3/link/carecontext',
                            headers: {
                                'Content-Type': 'application/json',
                                'Authorization':'Bearer '+respon,
                                'REQUEST-ID': uuidv4(),
                                'TIMESTAMP': new Date().toISOString(),
                                'X-HIP-ID':'UHID111',
                                'X-CM-ID':'sbx',
                                'X-LINK-TOKEN':ele.linkToken
                            }}
                            var post_req=https.request(postoption, resp=>{
                                let bufdata=''
                                resp.on('data', (d)=>{
                                    bufdata+=d
                                })
                                resp.on('end', ()=>{
                                    var buf = Buffer.from(bufdata);
                                    let data=buf.toString()
                                    try{
                                        res.status(resp.statusCode).send(data);
                                    }catch(err){
                                        if (err) throw err;
                                    }
                                    res.end()
                                    })
                                resp.on('error', ()=>{
                                    console.log('err')
                                })
                            })
                        post_req.write(JSON.stringify(option))
                        post_req.end() 

                    }
                })
              }catch(parseErr){
                console.error('Error parsing JSON:', parseErr);

              }
        })

        
        }).catch(Err=>{
            console.log(Err, 'session token err')
        })

    })
}