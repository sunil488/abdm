// const md5 = require('md5');
const https = require('https');
// const {url}= require('../main_url')
const http=require('http')
const path=require('path')
const {AbdmSession} =require('./LoginWithMobile/sessions')
// const {checkUserAuth}=require('./check_auth')
module.exports=(app)=>{
    app.post('/saveDiagnosticDetails', (req, res)=>{
        console.log(req.body)
        let json={
            "resourceType": "Bundle",
            "id": "ff626758-73cc-4821-978a-2528bb65b918",
            "meta": {
              "lastUpdated": "2019-01-03T15:32:26.605+05:30"
            },
            "timestamp": "2019-01-03T15:32:26.605+05:30",
            "identifier": {
              "system": "https://www.max.in/bundle",
              "value": "ff626758-73cc-4821-978a-2528bb65b918"
            },
            "type": "document",
            "entry": [
              {
                "fullUrl": "Composition/1007DR1",
                "resource": {
                  "resourceType": "Composition",
                  "id": "1007DR1",
                  "date": "2019-01-03T15:32:26.605+05:30",
                  "text": {
                    "status": "generated",
                    "div": "<div xmlns=\"http://www.w3.org/1999/xhtml\">Diagnostic Report for Navjot Singh (RVH1002) </div>"
                  },
                  "identifier": {
                    "system": "https://www.max.in/composition",
                    "value": "1007DR1"
                  },
                  "status": "final",
                  "type": {
                    "coding": [
                      {
                        "system": "https://projecteka.in/sct",
                        "code": "721981007",
                        "display": "Diagnostic Report"
                      }
                    ],
                    "text": "Prescription record"
                  },
                  "encounter": {
                    "reference": "Encounter/7fce6ec8-5013-4a27-b0a6-c43232608cda",
                    "display": "OPD Visit - patient walked in"
                  },
                  "subject": {
                    "reference": "Patient/RVH1002"
                  },
                  "author": [
                    {
                      "reference": "Organization/MaxSaket01"
                    },
                    {
                      "reference": "Practitioner/DHID1234"
                    }
                  ],
                  "title": "Doc: Surgical Pathology Report",
                  "section": [
                    {
                      "title": "Section - Diagnostic report: Surgical Pathology",
                      "code": {
                        "coding": [
                          {
                            "system": "https://projecteka.in/sct",
                            "code": "721981007",
                            "display": "Diagnosti Report: Surgical Pathology"
                          }
                        ]
                      },
                      "entry": [
                        {
                          "reference": "DiagnosticReport/a45840dc-cf6b-4fcc-acec-d54a3bea40ff"
                        }
                      ]
                    }
                  ],
                  "attester": [
                    {
                      "mode": "official",
                      "time": "2019-01-04T09:10:14Z",
                      "party": {
                        "reference": "Organization/MaxSaket01",
                        "display": "Max Super Speciality Hospital, Saket"
                      }
                    }
                  ]
                }
              },
              {
                "fullUrl": "Media/e63d2a47-3928-4146-b529-823885ac9b8d",
                "resource": {
                  "resourceType": "Media",
                  "id": "e63d2a47-3928-4146-b529-823885ac9b8d",
                  "status": "completed",
                  "content": {
                    "contentType": "application/dicom",
                    "data": ""
                  }
                }
              }
            ]
          }
        res.end('sucess')
    })
}