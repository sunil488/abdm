var fs = require('fs');
var util = require('util')
var log_file = fs.createWriteStream(__dirname + '/logfile_2.log', {flags : 'a'});
const moment = require('moment');
var log_stdout = process.stdout;
module.exports.writelogfile=(msg_type,ev)=>{
    log_file.write(moment().format("YYYY-MM-DDTHH:mm:ss.SSSSSS")+'______'+msg_type+'_____'+util.format(JSON.stringify(ev)) + '\n');
}
