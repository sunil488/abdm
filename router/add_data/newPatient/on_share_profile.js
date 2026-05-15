// const md5 = require('md5');
const https = require('https');
const http=require('http')
const path=require('path');
const moment = require('moment');
const { v4: uuidv4 } = require('uuid');
const fs=require('fs')
const {writelogfile}=require('../../../writelogfile')
function generateUniqueFourDigitNumber() {
    const digits = new Set();
  
    while (digits.size < 4) {
      const digit = Math.floor(Math.random() * 10);
      digits.add(digit);
    }
  
    // Convert Set to array and join to form the number string
    const numberStr = Array.from(digits).join('');
  
    // If number starts with 0, regenerate (optional, based on your requirements)
    if (numberStr[0] === '0') {
      return generateUniqueFourDigitNumber();
    }
  
    return numberStr;
  }
  
  function formatDateOfBirth(dayOfBirth, monthOfBirth, yearOfBirth) {
console.log(dayOfBirth, monthOfBirth, yearOfBirth)

    const day = dayOfBirth.toString().padStart(2, '0');
    const month = monthOfBirth.toString().padStart(2, '0');
    return `${day}-${month}-${yearOfBirth}`;
  }
  
module.exports.on_share_profile=async (abdm_accessToken, body_data, requestId, pool, io)=>{   
    
    const visit = "PARAS_" + Math.floor((Math.random() * 1000) + 100);
    let parsedData=body_data
    let fname=body_data.profile.patient.name.split(' ')
    let day=body_data.profile.patient.dayOfBirth;;
    let month=body_data.profile.patient.monthOfBirth
    let year=body_data.profile.patient.yearOfBirth
console.log(day, month, year)
    
    parsedData['ABHAProfile']={
        dob:formatDateOfBirth(day, month, year, ),
        firstName:fname[0],
        middleName:fname[1],
        lastName:fname[2],
        gender:body_data.profile.patient.gender,
        ABHANumber:body_data.profile.patient.abhaNumber,
        phrAddress:[body_data.profile.patient.abhaAddress]
    }
    try{
        const result = await pool.query(
        `INSERT INTO abdm_user_details (visit, data)
        VALUES ($1, $2)
        ON CONFLICT ((data->'ABHAProfile'->>'ABHANumber'))
        DO UPDATE SET visit = EXCLUDED.visit, data = EXCLUDED.data
        RETURNING *`,
        [visit, parsedData]
        )
        io.emit('notification', { message: body_data.profile.patient.abhaAddress+' Sucessfully Register' })
        
        
    }catch(err){
        console.log(err)
    }

	let postdata={
                "acknowledgement": {
                    "status": "SUCCESS",
                    "abhaAddress": body_data.profile.patient.abhaAddress,
                    "profile": {
                        "context": body_data.metaData.context,
                        "tokenNumber": generateUniqueFourDigitNumber(),
                        "expiry": "600"
                    }
                  },
                  "response": {
                    "requestId": requestId
                  }
                }
                writelogfile('on_share_profile_when_post', postdata)
		let postoption={
            host:'dev.abdm.gov.in',
            method: 'POST',
            path:'/hiecm/api/v3/patient-share/on-share',
            headers: {
                'Content-Type':'application/json',
                'X-CM-ID':'sbx',
                'Authorization':'Bearer '+abdm_accessToken,
		        'Content-Length': Buffer.byteLength(JSON.stringify(postdata)),
                'REQUEST-ID': uuidv4(),
                'TIMESTAMP': new Date().toISOString(),
            }}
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

