const fs=require('fs')
const path=require('path')
console.log(path.resolve('router/state_district.json'))
module.exports=(app)=>{
    app.get('/getstate', (req, res)=>{
        fs.readFile(path.resolve('router/state_district.json'), 'utf-8' , (err, result)=>{
            if(result){
                let data=JSON.parse(result)
               if(Array.isArray(data)){
                    let state=[]
                    data.forEach(element => {
                        state.push({code:element.code, name:element.name})
                    });
                    res.status(200).send(state)
                }
            }
        })
    })
    app.get('/getdistrict', (req, res)=>{
        console.log(req.query)
        if(req.query.code){
            fs.readFile(path.resolve('router/state_district.json'), 'utf-8' , (err, result)=>{
                if(result){
                    let data=JSON.parse(result)
                   if(Array.isArray(data)){
                        let arr=[], valid=false;
                        data.forEach(element => {
                            if(req.query.code===element.code){
                                arr=element.districts;
                                valid=true
                            }
                        });
                        if(valid){
                            res.status(200).send(arr)
                        }else{
                            res.status(404).send({code:404, message:'Not Found'})
                        }
                    }
                }
            })
        }else{
            res.status(400).send({code:400, message:'Missing a mandatory argument'})

        }
    })

}