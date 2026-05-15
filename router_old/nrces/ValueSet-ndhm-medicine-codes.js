const fs=require('fs')
const path=require('path')
let csvToJson = require('convert-csv-to-json');
module.exports=(app)=>{
    app.get('/ValueSet_ndhm_medicine_codes', (req, res)=>{
        console.log(req.query.value)
        let filter_content=req.query.value
        let f_path=path.resolve(__dirname+'../../../')+'/router/nrces/JSON/ValueSet-ndhm-medicine-codes.json.json'
       fs.readFile(f_path, (err, fils_res)=>{
        if(fils_res){
            let data_file=JSON.parse(fils_res)
            let render_data=data_file.compose.include[0].concept
            const filteredUsers=render_data.filter(user => {
                return user.display.toLocaleLowerCase().includes(filter_content.toLocaleLowerCase())
              });
            res.json(filteredUsers)
        }
       })
       
    })
    app.get('/getloinctable', (req, res)=>{
        let id_to_find=['"58410-2"', '"24325-3"', '"32220-6"', '"94872-9"', '"4548-4"', '"94538-6"', '"96557-4"', '"68318-5"', '"79221-8"']
        let f_path=path.resolve(__dirname+'../../../')+'/router/nrces/LoincTableCore.csv'
        let json = csvToJson.fieldDelimiter(',').getJsonFromCsv(f_path);
        let renderarr=[]
        let i=0;
        
        while(i<json.length){
            // console.log('json[i]["\"LOINC_NUM\""]', json[i]["\"LOINC_NUM\""])
            for(let k=0;k<id_to_find.length;k++){
                if(json[i]["\"LOINC_NUM\""]===id_to_find[k]){
                    console.log('llll', json[i])
                    renderarr.push(json[i])
                }
            }
            i++
        }
        console.log(json.length, i)
        if(i===(json.length)){
            res.json(renderarr)
        }

        

        // let render_data=json.sort(function(a, b) { return a.Variable1 < b.Variable1 ? 1 : -1; })
        // .slice(0, 10);
        // res.json(render_data)
    })

}