const path=require('path')
const fs=require('fs')
const {writelogfile}=require('../writelogfile')
const https = require('https');
var Fhir = require('fhir').Fhir;

module.exports=(app)=>{
    app.get('/api_show_hiu_data', (req, res)=>{

        let encryt_process=0
        fs.readFile(path.join(__dirname, '../')+'router/data_abdm/hiu_data.json', function(err, resuls){
            if(resuls!==null){
        writelogfile('data_amit', JSON.parse(resuls))

                let parsedata=JSON.parse(resuls)
                let alldatatoshow=[]
                if(parsedata.entries){
                parsedata.entries.forEach((element, index) => { 
                    let encrypteddata=element.content
                    let nonce=parsedata.keyMaterial.nonce
                    let keyValue=parsedata.keyMaterial.dhPublicKey.keyValue
                    let privateKey="DrROH+E76JLWkttNVy1gDxhrGrfa5VOQ9k8gd/VwDPw="
                    let publicKey="BEvKgW1dv4z5eW/naxulDOkz8l85IsI5laRDuFeMTa+XGFg/aSmxRSH8QTCDYp7k7XXN37cu3USpEyWEynDjPp8="
                    let postdata={
                        "receiverPrivateKey":"ClIMT1Dy3BFXfpou/+g1W+nxAwibxw9VT741urOyqCA=",
                        "receiverNonce":nonce,
                        "senderPublicKey":"MIIBMTCB6gYHKoZIzj0CATCB3gIBATArBgcqhkjOPQEBAiB/////////////////////////////////////////7TBEBCAqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqYSRShRAQge0Je0Je0Je0Je0Je0Je0Je0Je0Je0Je0JgtenHcQyGQEQQQqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq0kWiCuGaG4oIa04B7dLHdI0UySPU1+bXxhsinpxaJ+ztPZAiAQAAAAAAAAAAAAAAAAAAAAFN753qL3nNZYEmMaXPXT7QIBCANCAARLyoFtXb+M+Xlv52sbpQzpM/JfOSLCOZWkQ7hXjE2vlxhYP2kpsUUh/EEwg2Ke5O11zd+3Lt1EqRMlhMpw4z6f",
                        "senderNonce":"ciBoN769+A8Hw7suuHuUs/NWbEvU4ucPCIZfBnxOubE=",
                        "encryptedData":encrypteddata
                    }
    let postoption={
                host:'dghs-abdm.parashmis.in',
                method: 'POST',
               //  port: url().port,
                path:'/decrypt',
                headers: {
                    'Content-Type':'application/json',
                }
            }
                    var post_req= https.request(postoption, resp=>{
                        let bufdata=''
                        resp.on('data', (d)=>{
                            bufdata+=d
                        })
                         resp.on('end', ()=>{
                            var buf = Buffer.from(bufdata);
                            let data=buf.toString()
                            try{
                                // console.log('out', data)
                                let decryptedData=JSON.parse(data).decryptedData;
                                // var fhir_conv = new Fhir();
                                // var xml_conv = fhir_conv.objToXml(JSON.parse(decryptedData));
                                // alldatatoshow.push(xml_conv)
                                alldatatoshow.push(decryptedData)

                                encryt_process++
                                if(encryt_process===parsedata.entries.length){
                                    res.send(alldatatoshow)
                                }
                                // res.write(decryptedData)
                                // res.end()
    
                                    // writelogfile('data_amit', parsedata)
                              // resolve(data) 
                            }catch(err){
                                
                                console.log(err)
                            }
                            })
                        resp.on('error', (err)=>{
                            //reject(err)
                            console.log('err')
                            console.log('err')
                        })
                    })
                    post_req.write(JSON.stringify(postdata))
                    post_req.end()
                    
                });}else{
                    try{
                        res.send(alldatatoshow)

                    }catch(err){
             writelogfile('data_amit', err)

                    }
                }
            }else{
                res.end([])
            }
            
        })
    })
}
          