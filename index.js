const express=require('express');
const formData = require("express-form-data");
const bodyParser = require('body-parser')
const path=require('path')
const socketIo = require('socket.io');
const dotenv = require('dotenv');
const http=require('http')
var compression = require('compression');
const os = require("os");
const { Pool } = require('pg');
const bcrypt = require('bcrypt');

async function generateHash(password) {
  const hash = await bcrypt.hash(password, 10);
  console.log(`Hashed password: ${hash}`);
}


dotenv.config();
const options = {
  uploadDir: os.tmpdir(),
  autoClean: true
};
const app=express()
const server = http.createServer(app); 
const io = socketIo(server); 
var cookieParser = require('cookie-parser');
var session = require('express-session')
app.set('view engine', 'pug');
app.use(cookieParser());
app.use(express.json({limit:'100mb'}));
app.use(bodyParser.json());
app.use(express.urlencoded({limit: '100mb', extended:true}));
app.set('views', path.join(__dirname, './client'));
app.engine('html', require('ejs').renderFile);
app.set('trust proxy', 1) 
app.set('view engine', 'ejs');
app.use(formData.parse(options));
app.use(formData.format());
app.use(formData.stream());
app.use(formData.union());
app.use(session({
    secret: 'keyboard cat',
    resave: false,
    saveUninitialized: true,
    cookie: { secure: false ,
      httpOnly: false,
      maxAge  : 24*60*60*1000,
      path:'/'
    },
  }))
  app.use(compression());
  app.use((req, res, next) => {
    const test = /\?[^]*\//.test(req.url);
    if (req.url.substr(-1) === '/' && req.url.length > 1 && !test)
      res.redirect(301, req.url.slice(0, -1));
    else
      next();
  });
  const pool = new Pool({
    user: 'paras',
    password: 'paras123!',
    host: 'localhost',
    port: 5432,
    database: 'abdm',
  })
  
  pool.connect((err, client, release) => {
    if (err) {
      return console.error('❌ Failed to connect to PostgreSQL:', err.stack);
    }
    console.log('✅ Connected to PostgreSQL DB');
    release(); // release the client back to the pool
  });
  
  app.use('/css',express.static(path.join(__dirname, '/client/css')))
  app.use('/js',express.static(path.join(__dirname, '/client/js')))
  app.use('/img',express.static(path.join(__dirname, '/client/img')))
  app.use('/images',express.static(path.join(__dirname, '/client/images')))
  app.use('/fhir',express.static(path.join(__dirname, '/client/wrapper_fhir')))

  // app.use('/fonts',express.static(path.join(__dirname, '/client/fonts')))
  require('./router/LoginWithMobile/generateOtp')(app);
  
  require('./router/index')(app, pool);
  require('./router/validateotp')(app);
  require('./router/profile')(app);
  require('./router/createAabhaId')(app, pool);
  require('./router/logout')(app);
  require('./router/testrouter')(app, pool, io);
  require('./router/md5_generator')(app);
  require('./router/abdm_encryption')(app)
  require('./router/add_data')(app, pool)
  require('./router/add_data/get_details_patient/test_resule')(app)
  require('./router/add_data/get_details_patient/prescription')(app)
  require('./router/add_data/get_details_patient/visit')(app)
  require('./router/add_data/get_details_patient/Consult')(app)



  require('./router/newpatient')(app)
  require('./router/get_details_patient')(app)
  require('./router/saveDiagnosticDetails')(app)
  require('./router/auth_init')(app);
  require('./router/auth_confirm_patient')(app);
  require('./router/add_data/newPatient/auth_init')(app);
  require('./router/add_data/newPatient/auth_confirm')(app);
  require('./router/get_district_state_city')(app);
  require('./router/add_data/newPatient/submitPatient')(app);
  require('./router/Consent_request/list_consent')(app, pool);
  require('./router/api_show_hiu_data')(app);
  require('./router/load_on_fetch')(app)
  //v3 api

  require('./router/hip_initiate_linking_v3/link_token_generation')(app)
  require('./router/hip_initiate_linking_v3/hip_initiate_linking_multiple')(app)


  //nrces
  require('./router/nrces/ValueSet-ndhm-medicine-codes')(app)

  //add repords

  require('./router/generate_report/diagnostic_report')(app, pool)
  require('./router/generate_report/discharge_summary')(app, pool)
  require('./router/generate_report/health-document')(app, pool)
  require('./router/generate_report/Immunization')(app, pool)
  require('./router/generate_report/op-consultation')(app, pool)
  require('./router/generate_report/prescription-record')(app, pool)
  require('./router/generate_report/wellness-record')(app, pool)
  // require('./router/generate_report/invoice_records')(app)



server.listen(4215)
