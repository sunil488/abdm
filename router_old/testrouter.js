const https = require('https');
const path=require('path')
const fs = require('fs');
const moment = require('moment');

const { exec } = require("child_process");
let {encryptData} =require('./abdm_encryption');
const {AbdmSession} =require('./LoginWithMobile/sessions')
let {cm_request_init}=require('./consent_data_push_reqest/cm_request_init')
let { hiu_on_notify }=require('./consent_data_push_reqest/hiu_notify')
let {concent_request_init}=require('./consent_data_push_reqest/concent_request_init')
let {on_discover}=require('./consent_data_push_reqest/on_discover')
let {data_sent}=require('./consent_data_push_reqest/data_sent')
let {hip_on_notify}=require('./consent_data_push_reqest/hip_on_notify')
// router/add_data/newPatient/on_share_profile.js
let {on_share_profile} =require('./add_data/newPatient/on_share_profile')
let index=0,hindex=0,dindex=0, hip_index=0;
// {
//     "privateKey": "ClIMT1Dy3BFXfpou/+g1W+nxAwibxw9VT741urOyqCA=",
//     "publicKey": "BDrZ7Aq6uc7cOolys+r3bNkrYvwbk4OhvFxsixzZxZUxdYMIypIHL4jDCFNP7HGYNJiF8Vwk/QNUoQASg6uopV8=",
//     "x509PublicKey": "MIIBMTCB6gYHKoZIzj0CATCB3gIBATArBgcqhkjOPQEBAiB/////////////////////////////////////////7TBEBCAqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqYSRShRAQge0Je0Je0Je0Je0Je0Je0Je0Je0Je0Je0JgtenHcQyGQEQQQqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq0kWiCuGaG4oIa04B7dLHdI0UySPU1+bXxhsinpxaJ+ztPZAiAQAAAAAAAAAAAAAAAAAAAAFN753qL3nNZYEmMaXPXT7QIBCANCAAQ62ewKurnO3DqJcrPq92zZK2L8G5ODobxcbIsc2cWVMXWDCMqSBy+IwwhTT+xxmDSYhfFcJP0DVKEAEoOrqKVf",
//     "nonce": "P9CgFIf/El7kBp8zA0nf32TMEVWpEl7LZf66ArXXRik="
//   }
let sendernonce='P9CgFIf/El7kBp8zA0nf32TMEVWpEl7LZf66ArXXRik='
let senderprivatekey='ClIMT1Dy3BFXfpou/+g1W+nxAwibxw9VT741urOyqCA='
let keywhen_hip_send_data='MIIBMTCB6gYHKoZIzj0CATCB3gIBATArBgcqhkjOPQEBAiB/////////////////////////////////////////7TBEBCAqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqYSRShRAQge0Je0Je0Je0Je0Je0Je0Je0Je0Je0Je0JgtenHcQyGQEQQQqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq0kWiCuGaG4oIa04B7dLHdI0UySPU1+bXxhsinpxaJ+ztPZAiAQAAAAAAAAAAAAAAAAAAAAFN753qL3nNZYEmMaXPXT7QIBCANCAAQ62ewKurnO3DqJcrPq92zZK2L8G5ODobxcbIsc2cWVMXWDCMqSBy+IwwhTT+xxmDSYhfFcJP0DVKEAEoOrqKVf'
let hid_on_notify_id='amitsharma@sbx'
let careContextReference=''
let {auth_on_initHandlerData} =require('./add_data/newPatient/auth_init')
let {auth_on_confirmHandlerData}=require('./add_data/newPatient/auth_confirm')
let {on_link_init} =require('./consent_data_push_reqest/on_link')
let {on_add_contexts} =require('./add_data/newPatient/submitPatient')
// router/Consent_request/list_consent.js
let {consent_request_confirm} =require('./Consent_request/list_consent')
let {consents_fetch_hiu} =require('./consent_data_push_reqest/consents_fetch')
let {paras_get_data} =require('./paras_data_to_send/paras_get_data')
let {on_fetch_modes}=require('./Consent_request/on_fetch_modes')
const {writelogfile}=require('../writelogfile');
function writeLogs(type, msg){
    writelogfile(type, msg)

}
let total_data_after_enc=[]
let total_data=[]
let encrypt_data_asynccall_index=0;
let dhPublicKey_body=''
let keyMaterial_body_nonce='', data_sent_acesstoken='', data_sent_transactionId='', data_sent_dataPushUrl='', keyMaterial_hip={}
function encrypt_data_asynccall(){
   if(encrypt_data_asynccall_index<total_data.length){
    let fres=JSON.stringify(JSON.parse(total_data[encrypt_data_asynccall_index]))
    if(fres){
        // let data=JSON.parse(fres)
        // let st=JSON.stringify(data[hid_on_notify_id])
        let st=fres
        fs.writeFile(path.join(__dirname, '../')+'generateRendomKey/fidelius-cli/examples/fidelius-cli-1.2.0/bin/params.text', '',  ()=>{
            let writeParams_text_data='encrypt'+'\n'+st+'\n'+sendernonce+'\n'+keyMaterial_body_nonce+'\n'+senderprivatekey+'\n'+dhPublicKey_body
            fs.writeFile(path.join(__dirname, '../')+'generateRendomKey/fidelius-cli/examples/fidelius-cli-1.2.0/bin/params.text', writeParams_text_data, async ()=>{
                exec("cd "+path.join(__dirname, '../')+'generateRendomKey/fidelius-cli/examples/fidelius-cli-1.2.0/bin && ./fidelius-cli -f params.text', async (error, stdout, stderr) => {
                    if (error) {
			writeLogs('execerr', `error: ${error.message}`)

                        console.log(`error: ${error.message}`);
                        return;
                    }
                    if (stderr) {
			    writeLogs('stderr', `error: ${error.message}`)
                        console.log(`stderr: ${stderr}`);
                        return;
                    }

                    let entry={
                        "content": JSON.parse(stdout).encryptedData,
                        "media": "application/fhir+json",
                        "checksum": "string",
                        "careContextReference": careContextReference
                      } 
                      total_data_after_enc.push(entry)
                      encrypt_data_asynccall_index++
                      encrypt_data_asynccall()
                    //   console.log(entry, 'entry')
                //    data_sent(
                //         acesstoken, 
                //         req.body.transactionId, 
                //         sendernonce, 
                //         keywhen_hip_send_data,
                //         JSON.parse(stdout).encryptedData,
                //         careContextReference,
                //         req.body.hiRequest.dataPushUrl
                //         ).then((data_sent_resp)=>{
                //             console.log(data_sent_resp, 'data_sent_resp')
                //             writeLogs('data_sent_resp', data_sent_resp)
                //         }) 
                });
            })
        })
    }
}
writelogfile('start_total_lengthsssss', encrypt_data_asynccall_index===(total_data.length-1))


if(encrypt_data_asynccall_index===(total_data.length-1)){
	writelogfile('data_sent_start', total_data_after_enc)
        data_sent(
                        data_sent_acesstoken, 
                        data_sent_transactionId, 
                        sendernonce, 
                        keywhen_hip_send_data,
                        total_data_after_enc,
                        careContextReference,
                        data_sent_dataPushUrl,
			            keyMaterial_hip
                        ).then((data_sent_resp)=>{
                            console.log(data_sent_resp, 'data_sent_resp')
                            writeLogs('data_sent_resp', data_sent_resp)
                      //  }) 
    writelogfile('total_data_after_enc', total_data_after_enc.length+'=='+ encrypt_data_asynccall_index+'--'+total_data.length-1)
writelogfile('total_data_after_enc_keyMaterial_body_nonce', keyMaterial_body_nonce)
    
    total_data_after_enc=[]
	total_data=[]
        encrypt_data_asynccall_index=0
	writelogfile('total_data_after_enc', total_data_after_enc.length+'___________'+encrypt_data_asynccall_index+'____________'+total_data.length-1)
})
}
}
module.exports=(app)=>{
    app.all('/callback*', async (req, res)=>{
        writelogfile(req.url, req.body)
        // fs.readFile('logfile', function (err, data) {
        //     data+=moment().format("YYYY-MM-DDTHH:mm:ss.SSSSSS")+'<---url---->'+req.url+'<-------new data------->'+JSON.stringify(req.body)+'\n'
        //     fs.writeFile("logfile", data,function(err, result) {
        //         if(err) console.log('error', err);
        //       });
        // })
        
        // fs.readFile(path.join(__dirname, '../')+'router/data_abdm/data_to_share.json', 'utf-8', (err, fres)=>{
        //     console.log(fres)
        // })

        if(req.url==="/callback/v0.5/consent-requests/on-init"){
            consent_request_confirm(req.body).then((consent_request_confirm_res)=>{
                console.log('consent_request_confirm_res', consent_request_confirm_res)
            })
        }
        if(req.url==="/callback/hiudata"){
            let data_to_write=JSON.stringify(req.body)
            fs.truncate(path.join(__dirname, '../')+'router/data_abdm/hiu_data.json', 0, function(){
                fs.writeFile(path.join(__dirname, '../')+'router/data_abdm/hiu_data.json', data_to_write, function(){
                    console.log('done')
                })
            })
        }
        if(req.url==="/callback/v0.5/users/auth/on-init"){
            auth_on_initHandlerData(req.body).then(auth_on_initHandlerData_res=>{
                console.log(auth_on_initHandlerData_res)
            })
        }
        if(req.url==="/callback/v0.5/links/link/init"){
            on_link_init(req.body).then(auth_on_initHandlerData_res=>{
                console.log(auth_on_initHandlerData_res)
            })
        }
        if(req.url==="/callback/v0.5/users/auth/on-confirm"){
            auth_on_confirmHandlerData(req.body).then(auth_on_confirmHandlerData_res=>{
                console.log(auth_on_confirmHandlerData_res)
            })
        }
        
        AbdmSession().then(async acesstoken=>{
            if(req.url==='/callback/v1.0/patients/profile/share'){
                on_share_profile(acesstoken, req.body).then((on_share_profile_res)=>{
                    writeLogs('on_share_profile_res', on_share_profile_res)

                })
            }
            if(req.url==='/callback/v0.5/users/auth/on-fetch-modes'){
                on_fetch_modes(acesstoken, req.body).then((on_fetch_modes_res)=>{
                    writeLogs('on_fetch_modes_res', on_fetch_modes_res)
                })
            }
            if(req.url==="/callback/v0.5/links/link/init"){
                on_link_init(acesstoken, req.body.transactionId, req.body.requestId, req.body.patient.referenceNumber).then(auth_on_initHandlerData_res=>{
                    console.log('links_link_init===',auth_on_initHandlerData_res)
                })
            }
            if(req.url==="/callback/v0.5/consents/hiu/notify"){
                console.log('sksmksmk',req.body)
                writeLogs('hiu_on_notify_callback_response', req.body)
                hiu_on_notify(acesstoken, req.body.notification.consentArtefacts[0].id, req.body.notification.consentRequestId).then((hiu_on_notify)=>{
                    console.log('hiu_on_notify', hiu_on_notify)
                }) 
                if(req.body.notification.status==="GRANTED"){
                    consents_fetch_hiu(acesstoken, req.body.notification.consentArtefacts[0].id).then((consents_fetch_hiu_res)=>{
                        writeLogs('consents_fetch_hiu_res', consents_fetch_hiu_res)
                    })
                }
            }
            if(req.url==="/callback/v0.5/consents/hip/notify"){
               hid_on_notify_id=req.body.notification.consentDetail.patient.id,
               careContextReference=req.body.notification.consentDetail.careContexts[0].careContextReference
                hip_on_notify(acesstoken, req.body.notification.consentDetail.consentId,req.body.requestId ).then((hip_on_notify_res)=>{
                        console.log('hip_on_notify_res1', hip_on_notify_res)
                        writeLogs('hip_on_notify_res', hip_on_notify_res)

                }) 
                fs.truncate(path.join(__dirname, '../')+'router/paras_data_to_send/file_to_send.json', 0, function(){
                    fs.writeFile(path.join(__dirname, '../')+'router/paras_data_to_send/file_to_send.json', JSON.stringify(req.body.notification.consentDetail.hiTypes), function(){
                        console.log('done')
                    })
                })
                if(hindex===0){
                    hindex++
                }
                
            }
            if(req.url==="/callback/v0.5/consents/on-fetch"){
                let hiRequest_consent_id=req.body.consent.consentDetail.consentId
                let date_rng=req.body.consent.consentDetail.permission.dateRange
                cm_request_init(acesstoken, hiRequest_consent_id, date_rng).then(cm_request_init_res=>{
                    writeLogs('cm_request_init_res', cm_request_init_res)
                })
                fs.truncate(path.join(__dirname, '../')+'router/data_abdm/on_fetch.json', 0, function(){
                    fs.writeFile(path.join(__dirname, '../')+'router/data_abdm/on_fetch.json', JSON.stringify(req.body), function(){
                        console.log('done')
                    })
                })
            }
            if(req.url==='/callback/v0.5/links/link/on-add-contexts'){
                on_add_contexts(req.body).then(on_add_contexts_res=>{
                    writeLogs('on_add_contexts_res', on_add_contexts_res)
                })
            }
            if(req.url==="/callback/v0.5/care-contexts/discover"){
                console.time('bunch-of-stuff');
		on_discover(acesstoken, req.body.transactionId, req.body.requestId, req.body.patient.id).then(on_discover_res=>{
                    console.log('on_discover_res', on_discover_res)
                    writeLogs('on_discover_res', on_discover_res)
			console.timeEnd('bunch-of-stuff');
                })
            }
            if(req.url==="/callback/v0.5/health-information/hip/request"){
             	hindex=0   
                //  const { stdout, stderr } = await exec('cat'+' '+path.dirname(require.main.filename)+'/router/data_abdm/data_to_share.json');
                //  console.log('sdsdsd',stderr, stderr)
			// console.log('hip_req',JSON.stringify(req.body), careContextReference)
            // console.log('ssskmsks')
            // exec("pwd", async (error, stdout, stderr) => {
            //     let path_dir=stdout.replace(/\n/g, '')
               
                 writeLogs('health_information', req.body)
           
            paras_get_data().then((paras_get_data_res)=>{
                // console.log('paras_get_data_res=',)
                // console.log('paras_get_data_res', paras_get_data_res)
                total_data=paras_get_data_res
                dhPublicKey_body=req.body.hiRequest.keyMaterial.dhPublicKey.keyValue
                keyMaterial_body_nonce=req.body.hiRequest.keyMaterial.nonce
                data_sent_acesstoken=acesstoken
                data_sent_transactionId=req.body.transactionId
                data_sent_dataPushUrl=req.body.hiRequest.dataPushUrl
                keyMaterial_hip=req.body.hiRequest.keyMaterial
		//    data_sent(
                //         acesstoken, 
                //         req.body.transactionId, 
                //         sendernonce, 
                //         keywhen_hip_send_data,
                //         JSON.parse(stdout).encryptedData,
                //         careContextReference,
                //         req.body.hiRequest.dataPushUrl
                //         ).then((data_sent_resp)=>{
                //             console.log(data_sent_resp, 'data_sent_resp')
                //             writeLogs('data_sent_resp', data_sent_resp)
                //         }) 
                encrypt_data_asynccall()
                })
            // })
            
            }
        })

        res.end('sucess')
        
        // logger.add(new winston.transports.Console({
        //     format: winston.format.simple(),
        //   }));
        
        // logger.error(JSON.stringify({path:req.url, body:req.body}))
        // AbdmSession().then(acesstoken=>{
        //     if(index===0){
        //         concent_request_init(acesstoken).then((concent_request_resp)=>{
        //             logger.error(JSON.stringify({'concent_request_resp':concent_request_resp}))
        //             index++
        //         }) 
        //     }
        //     // if(req.url==="/callback/v0.5/consents/hiu/notify"){
        //     //     cm_request_init(acesstoken, req.body.consentArtefacts[0].id).then((cm_request_resp)=>{
        //     //         logger.error(JSON.stringify({'cm_request_resp':cm_request_resp}))
        //     //     }) 
        //     // }
        //     if(req.url==="/callback/v0.5/consents/hip/notify"){
        //         if(hindex===0){
        //             hip_on_notify(acesstoken, req.body.notification.consentDetail.consentId,req.body.requestId ).then((hip_on_notify)=>{
        //                 logger.error(JSON.stringify({'hip_on_notify':hip_on_notify}))
        //             }) 
        //             hindex++
        //         }
        //     }
        //     if(req.url==="/callback/v0.5/health-information/hiu/on-request"){
        //         if(dindex===0){
        //             data_sent(acesstoken, req.body.hiRequest.transactionId).then((data_sent_resp)=>{
        //                 logger.error(JSON.stringify({'data_sent_resp':data_sent_resp}))
        //                 res.end('sucess')
        //                 dindex++
        //             }) 
        //         }
        //     }
        // })
    })
}

// transactionId
