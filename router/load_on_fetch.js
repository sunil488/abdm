const fs=require('fs')
const path=require('path')

module.exports=(app)=>{
    app.get('/load_on_fetch', (req, res)=>{
        fs.readFile(path.join(__dirname, '../')+'router/data_abdm/on_fetch.json', function(err, result){
           res.end(result)
        })
    })
}