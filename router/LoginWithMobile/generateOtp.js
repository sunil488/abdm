// const md5 = require('md5');
const https = require('https');
const http=require('http')
const path=require('path')

module.exports=(app)=>{
    app.get('/generateOtp', (req, res)=>{
    
        let option={
            "mobile": "7259709907"
          }
        let postoption={
            host:'healthidsbx.abdm.gov.in',
            method: 'POST',
           //  port: url().port,
            path:'/api/v2/registration/mobile/login/generateOtp',
            headers: {
                'Content-Type': 'application/json',
                'Authorization':'Bearer '+req.session.abdm_accessToken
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
                       console.log(data)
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
    })
}