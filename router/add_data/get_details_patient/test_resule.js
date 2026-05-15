// const md5 = require('md5');
const https = require('https');
// const {url}= require('../main_url')
const http=require('http')
const path=require('path')
const fs = require('fs');
// const {checkUserAuth}=require('./check_auth')
console.log(path.join(__dirname, '../../../'))
let main_object_to_push_fhir={
    "fullUrl": "Observation/triglyceride",
    "resource": {
      "resourceType": "Observation",
      "id": "triglyceride",
      "text": {
        "status": "generated",
        "div": "<div xmlns=\"http://www.w3.org/1999/xhtml\"><p><b>Generated Narrative with Details</b></p><p><b>id</b>: triglyceride</p><p><b>status</b>: final</p><p><b>code</b>: Triglyceride <span>(Details : {LOINC code '35217-9' = 'Triglyceride [Mass or Moles/volume] in Serum or Plasma', given as 'Triglyceride [Moles/​volume] in Serum or Plasma'})</span></p><p><b>subject</b>: <a>ABC</a></p><p><b>performer</b>: <a>PARAS HIMS.</a></p><p><b>value</b>: 1.3 mmol/L<span> (Details: UCUM code mmol/L = 'mmol/L')</span></p><h3>ReferenceRanges</h3><table><tr><td>-</td><td><b>High</b></td></tr><tr><td>*</td><td>2.0 mmol/L<span> (Details: UCUM code mmol/L = 'mmol/L')</span></td></tr></table></div>"
      },
      "status": "final",
      "code": {
        "coding": [
          {
            "system": "https://projecteka.in/loinc",
            "code": "35217-9",
            "display": "Triglyceride [Mass or Moles/volume] in Serum or Plasma"
          }
        ],
        "text": "Triglyceride [Mass or moles/Vol]"
      },
      "subject": {
        "reference": "Patient/1"
      },
      "performer": [
        {
          "reference": "Organization/1"
        }
      ],
      "valueQuantity": {
        "value": 1.3,
        "unit": "mmol/L",
        "system": "http://snomed.info/sct",
        "code": "258813002"
      },
      "referenceRange": [
        {
          "high": {
            "value": 2.0,
            "unit": "mmol/L",
            "system": "http://snomed.info/sct",
            "code": "258813002"
          }
        }
      ]
    }
  }
module.exports=(app)=>{
    app.post('/test_resule.html', (req, res)=>{
        
        res.render('./add_data/get_details_patient/test_resule.html', req.body)
    })
    // CreateLabInvestigation
    app.post('/CreateLabInvestigation', (req, res)=>{
        let jsonBuild={}
        fs.readFile(path.join(__dirname, '../../../')+'/router/data_abdm/test_lab.json', 'utf-8', (err, result)=>{
            if(result){
                let mainfhir=JSON.parse(result)
                
                mainfhir.entry[4].resource.result.push({'reference':'Observation'+'/'+req.body.test.replace(/ +/g, "").replace(/[^a-zA-Z ]/g, "")})
                mainfhir.entry[4].resource.conclusion=req.body.conclusion
                mainfhir.entry[4].resource.conclusionCode[0].coding.display=req.body.conclusion

                let mainovjecttoPush=main_object_to_push_fhir
                    mainovjecttoPush.fullUrl='Observation'+'/'+req.body.test.replace(/ +/g, "").replace(/[^a-zA-Z ]/g, "")
                    main_object_to_push_fhir.resource.id=req.body.test.replace(/ +/g, "").replace(/[^a-zA-Z ]/g, "")
                    main_object_to_push_fhir.resource.text=req.body.test
                    main_object_to_push_fhir.resource.code.coding[0].display.text=req.body.test+'['+req.body.units+']'
                    main_object_to_push_fhir.resource.code.text=req.body.test+'['+req.body.units+']'
                    main_object_to_push_fhir.resource.valueQuantity.value=req.body.Qty
                    main_object_to_push_fhir.resource.valueQuantity.unit=req.body.units
                    mainfhir.entry.push(mainovjecttoPush)
                    jsonBuild=mainfhir
                   
                    fs.readFile(path.join(__dirname, '../../../')+'/router/data_abdm/data_to_share.json', 'utf-8', (err, data_to_share_result)=>{
                        // console.log('data_to_share_result', data_to_share_result, path.dirname(require.main.filename)+'/router/data_abdm/data_to_share.json')
                        let ndata_to_share_result=JSON.parse(data_to_share_result)
                        if(ndata_to_share_result['amitsharma@sbx']){
                            ndata_to_share_result['amitsharma@sbx'].entry[4].resource.result.push({'reference':'Observation'+'/'+req.body.test.replace(/ +/g, "").replace(/[^a-zA-Z ]/g, "")})
                            ndata_to_share_result['amitsharma@sbx'].entry[4].resource.conclusion=req.body.conclusion
                            ndata_to_share_result['amitsharma@sbx'].entry[4].resource.conclusionCode[0].coding.display=req.body.conclusion
                            ndata_to_share_result['amitsharma@sbx'].entry.push(mainovjecttoPush)
                            fs.writeFile(path.join(__dirname, '../../../')+'/router/data_abdm/data_to_share.json', JSON.stringify(ndata_to_share_result),function(err, result) {
                                if(err) console.log('error', err);
                                res.end('sucess')
                              });
                        }else{
                            ndata_to_share_result['amitsharma@sbx']=jsonBuild
                            fs.writeFile(path.join(__dirname, '../../../')+'/router/data_abdm/data_to_share.json', JSON.stringify(ndata_to_share_result),function(err, result) {
                                if(err) console.log('error', err);
                                res.end('sucess')
                              }); 
                        }
                    })
            }
        })
    })
    app.post('/getCreateLabInvestigation', (req, res)=>{
    
      let sbx_id='amitsharma@sbx'
      if(sbx_id){
        fs.readFile(path.join(__dirname, '../../../')+'/router/data_abdm/data_to_share.json', 'utf-8', (err, data_to_share_result)=>{
          try{
          let ndata_to_share_result=JSON.parse(data_to_share_result)
          let totalResult=ndata_to_share_result[sbx_id].entry[4].resource.result
          let nobj=[]
          for(let i=0;i<totalResult.length;i++){
            for(let j=0;j<ndata_to_share_result[sbx_id].entry.length;j++){
              if(totalResult[i].reference===ndata_to_share_result[sbx_id].entry[j].fullUrl){
                nobj.push({
                  test_name:ndata_to_share_result[sbx_id].entry[j].resource.text,
                  resultVal:ndata_to_share_result[sbx_id].entry[j].resource.valueQuantity.value,
                  resultUnit:ndata_to_share_result[sbx_id].entry[j].resource.valueQuantity.unit,
                  analyte:'',
                  conclusion:ndata_to_share_result[sbx_id].entry[4].resource.conclusion
                })
                ndata_to_share_result[sbx_id].entry.splice(j, 1);
              }
            }
          }
          // res.json(ndata_to_share_result[sbx_id].entry[4].resource.conclusion)
          res.json(nobj)
        }
        catch(err){
          res.json([])
        }
        })  
      }else{
        res.json([])
      }

    })
}

// /home/pc/Documents/ABDM_PARAS/router/data_abdm/test_lab.json