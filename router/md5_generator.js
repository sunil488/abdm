var crypto = require('crypto');
var fs=require('fs')
var path =require('path')
module.exports=(app)=>{
    app.all('/md5_generator*',async (req, res)=>{
        // router/PrescriptionDoc.json
       let file= await fs.readFile(path.resolve('./router/PrescriptionDoc.json'), { encoding: 'utf8' })   
        if(file){
            res.write( crypto.createHash('md5').update(file).digest("base64"))
            res.end()
        }
    })
}