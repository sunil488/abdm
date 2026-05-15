function fn_validate(){
    $(document).ready(()=>{
        let swasthyaId=$('#swasthyaId').val().replace(/ /g,'');
        let auth_mode=$('#auth_mode_type :selected').val();
        $.ajax({
            url: '/auth_init',
            type: 'POST',
            dataType: "json",
            contentType: 'application/json',
            data: JSON.stringify({swasthyaId:swasthyaId, auth_mode:auth_mode}), 
            success: function(sucessResp){
                console.log(sucessResp, 'sucessResp')
                if(sucessResp.auth.mode==="MOBILE_OTP"){
                    $('#txnId').val(sucessResp.auth.transactionId)
                    $('#auth_confirm_mode').val(sucessResp.auth.mode)
                    $("#verifyOtp").modal("show")
                }
                if(sucessResp.auth.mode==="AADHAAR_OTP"){
                    $('#txnId').val(sucessResp.auth.transactionId)
                    $('#auth_confirm_mode').val(sucessResp.auth.mode)
                    $("#verifyOtp").modal("show")
                }
                if(sucessResp.auth.mode==="DEMOGRAPHICS"){
                    $('#auth_confirm_mode_demographic').val(sucessResp.auth.mode)
                    $('#txnId_demographic').val(sucessResp.auth.transactionId)
                    $("#verify_demographic").modal("show")

                }
                if(sucessResp.auth.mode==="DIRECT"){

                }
                  
            },
            error: function(err){
                alert(err.responseJSON.details[0].message);
            }
        });
    })
}
function fn_verifyDemographic(){
    let txnId=$('#txnId_demographic').val()
    let demographic_name=$('#demographic_full_name').val()
    let gender_demographic=$('input[name="demographic_gender"]:checked').val();
    let dateOfBirth_demographic=$('#demographic_date_of_birth').val()
    let mobile_no_demographic=$('#demographic_valPhoneNo').val()
    if(txnId&&demographic_name&&gender_demographic&&dateOfBirth_demographic&&mobile_no_demographic){
        $.ajax({
            url: '/auth_confirm',
            type: 'POST',
            dataType: "json",
            contentType: 'application/json',
            data: JSON.stringify({
                txnId:txnId, 
                demographic_name:demographic_name,
                gender_demographic:gender_demographic,
                dateOfBirth_demographic:dateOfBirth_demographic,
                mobile_no_demographic:mobile_no_demographic,
                mode:'DEMOGRAPHICS'
            }), 
            success: function(sucessResp){
                console.log('fn_verifyDemographic', sucessResp)
                let fullname=sucessResp.auth.patient.name.split(' ')

                    $('#fName').val(fullname[0])
                    $('#mName').val(fullname[1])
                    $('#lName').val(fullname[2])
                    $('#name').val(sucessResp.auth.patient.name)
                    $(`input[name=gender][value=${sucessResp.auth.patient.gender}]`).prop("checked",true);
                    // // $('#gender').val(sucessResp.gender)
                    $('#dob').val(sucessResp.auth.patient.dayOfBirth+'/'+sucessResp.auth.patient.monthOfBirth+'/'+sucessResp.auth.patient.yearOfBirth)
                    
                    // $('#state').val(sucessResp.stateCode)
                    // fn_getDistrict({value:sucessResp.stateCode})
                    // $('#district').val(sucessResp.districtCode)
                    sucessResp.auth.patient.identifiers.forEach(element => {
                        if(element.type==='MOBILE'){
                            $('#phoneNo').val(element.value)
                        }
                    });
                    if(sucessResp.auth.patient.identifiers)
                    // $('#phoneNo').val(sucessResp.mobile)
                    if(sucessResp.auth.patient.address){
                        $('#pincode').val(sucessResp.auth.patient.address.pincode)
                        let state_list=$("#state option")
                        for(let i=0;i<state_list.length;i++){
                            if(state_list.innerHTML===sucessResp.auth.patient.address.state){
                                $('#state').val(state_list.value)
                                fn_getDistrict(state_list.value)
                            }
                        
                        }
                    }

                    $('#accessToken').val(sucessResp.auth.accessToken)
                    $('#verify_demographic').modal('hide')
            },
            error: function(err){
                console.log('error_fn_verifyDemographic', err);
            }
        })
    }

}
function fn_verifyOtp(){
    $(document).ready(()=>{
        let txnId=$('#txnId').val()
        let otpvalue=$('#valOtp').val()
        console.log(txnId, otpvalue)
         $.ajax({
            url: '/auth_confirm',
            type: 'POST',
            dataType: "json",
            contentType: 'application/json',
            data: JSON.stringify({txnId:txnId, otpvalue:otpvalue}), 
            success: function(sucessResp){
                // fName
                if(sucessResp){
                    console.log(sucessResp)
                    let fullname=sucessResp.auth.patient.name.split(' ')

                    $('#fName').val(fullname[0])
                    $('#mName').val(fullname[1])
                    $('#lName').val(fullname[2])
                    $('#name').val(sucessResp.auth.patient.name)
                    $(`input[name=gender][value=${sucessResp.auth.patient.gender}]`).prop("checked",true);
                    // // $('#gender').val(sucessResp.gender)
                    $('#dob').val(sucessResp.auth.patient.dayOfBirth+'/'+sucessResp.auth.patient.monthOfBirth+'/'+sucessResp.auth.patient.yearOfBirth)
                    let state_list=$("#state option")
                    for(let i=0;i<state_list.length;i++){
                        if(state_list.innerHTML===sucessResp.auth.patient.address.state){
                             $('#state').val(state_list.value)
                             fn_getDistrict(state_list.value)
                        }
                       
                    }
                    // $('#state').val(sucessResp.stateCode)
                    // fn_getDistrict({value:sucessResp.stateCode})
                    // $('#district').val(sucessResp.districtCode)
                    sucessResp.auth.patient.identifiers.forEach(element => {
                        if(element.type==='MOBILE'){
                            $('#phoneNo').val(element.value)
                        }
                    });
                    if(sucessResp.auth.patient.identifiers)
                    // $('#phoneNo').val(sucessResp.mobile)
                    $('#pincode').val(sucessResp.auth.patient.address.pincode)

                    $('#accessToken').val(sucessResp.auth.accessToken)
                    $('#verifyOtp').modal('hide')
                }
                // $('#fName').val(sucessResp.firstName)
                // $('#fName').val(sucessResp.firstName)
                // $('#fName').val(sucessResp.firstName)
                // $('#fName').val(sucessResp.firstName)
                // $('#fName').val(sucessResp.firstName)


                console.log('sucessResp', sucessResp)
                    
            },
            error: function(err){
                console.log('error', err);
                alert(err.responseJSON.details[0].message);

            }
        });
    })
}
function validateDateNew(val) {
    $(".error").remove();

    var date = val.value;
    if (date != null && date != "") {

        var pattern = /^(0?[1-9]|[12][0-9]|3[01])[\/\-](0?[1-9]|1[012])[\/\-]\d{4}$/;

        if (val.value.match(pattern)) {
            var opera1 = val.value.split('/');
            lopera1 = opera1.length;
            // lopera2 = opera2.length;
            if (lopera1 > 1) {
                var pdate = val.value.split('/');
            } 
            // else if (lopera2 > 1) {
            // 	var pdate = inputText.value.split('-');
            // }
            var dd = parseInt(pdate[0]);
            var mm = parseInt(pdate[1]);
            var yy = parseInt(pdate[2]);
            var ListofDays = [ 31, 28, 31, 30, 31, 30, 31, 31, 30, 31,
                    30, 31 ];
            if (mm == 1 || mm > 2) {
                if (dd > ListofDays[mm - 1]) {
                    $('#dob').parent().append(
                            "<span class='error'>Invalid Date </span>");
                    return false;
                }
            }
            if (mm == 2) {
                var lyear = false;
                if ((!(yy % 4) && yy % 100) || !(yy % 400)) {
                    lyear = true;
                }
                if ((lyear == false) && (dd >= 29)) {
                    $('#dob').parent().append(
                            "<span class='error'>Invalid Date </span>");
                    return false;
                }
                if ((lyear == true) && (dd > 29)) {
                    $('#dob').parent().append(
                            "<span class='error'>Invalid Date </span>");
                    return false;
                }
            }
            $('#dob').parent().append(
                    "<span class='error'>Invalid Date </span>");
            return false;
        }

    }

    return true;

}
function fn_age() {

    var birthDay = $('input[name="dob"]').val();
    if (birthDay != null && birthDay != "") {
        var datearray = birthDay.split("/");
        var newdate = datearray[1] + '/' + datearray[0] + '/'
                + datearray[2];

        var DOB = new Date(newdate);

        if (DOB != 'Invalid Date') {
            var today = new Date();
            var age1 = today.getTime() - DOB.getTime();

            var year = Math
                    .floor(age1 / (1000 * 60 * 60 * 24 * 365.25));

            /*  if(year>120)
                 alert("invalida date"); */
            var x = Math.floor(age1 % (1000 * 60 * 60 * 24 * 365.25));
            var month = Math.floor(x / (31 * 24 * 60 * 60 * 1000));

            // var month=today.getMonth()-DOB.getMonth();
            /* var y = Math.floor(x % (1000 * 60 * 60 * 24 * 31));
            var day= Math.floor(y / (1000 * 60 * 60 * 24)); */
            var day = today.getDate() - DOB.getDate();

            if (day < 0)
                day = day + 31;

            if (year > 150) {
                alert("Age cannot be more than 150");
                //$('#dob').parent().append("<span class='error'>Age cannot be more than 150</span>");
                document.getElementById("dob").value = "";
                document.getElementById("year").value = "";
                document.getElementById("month").value = "";
                document.getElementById("day").value = "";
            }

            if (year > 1 && year < 150)
                $('#year').val(year + " years ")
                // $('input[name="year"]').attr('value', year + " years ");
            else
                $('#year').val(year + " year ")

                // $('input[name="year"]').attr('value', year + " year ");
            if (month > 1)
                $('#month').val(month + " months ")

                // $('input[name="month"]').attr('value',month + " months ");
            else
                $('#month').val(month + " month ")
                // $('input[name="month"]').attr('value',month + " month ");
            if (day > 1)
                $('#day').val(day + " days ")
                // $('input[name="day"]').attr('value', day + " days");
            else
                $('#day').val(day + " day ")

                // $('input[name="day"]').attr('value', day + " day");

        }

    } else {
        clear();
    }

}
function clear() {
    document.getElementById("dob").value = "";
    document.getElementById("year").value = "";
    document.getElementById("month").value = "";
    document.getElementById("day").value = "";
}

function fn_name() {
    $("#fName,#mName, #lName")
            .keyup(
                    function() {
                        $('#name').parent().find(".error").remove();
                        var str1 = $('input[name="fName"]').val();
                        var str2 = $('input[name="mName"]').val();
                        var str3 = $('input[name="lName"]').val();
                        var fullname = str1 + " " + str2 + " " + str3;
                        var regex = /^[A-Za-z\s]+$/;
                        if (regex.test(fullname) == false) {
                            //bootbox.alert( id +" should contain only alphabets");
                            $('#name')
                                    .parent()
                                    .append(
                                            "<span class='error'>should contain only alphabets</span>");
                            /* document.getElementById("name").value=" " ; */
                            //parent.parent.$('html, body').animate({scrollTop: 0}, 500, 'linear');
                            return false;
                        } else {

                            $('input[name="name"]').attr('value',
                                    fullname);
                            return true;
                        }
                    });
}
function fn_validateId() {
    $('#swasthyaId').parent().find(".error").remove();
    if ($('#swasthyaId').val() != null) {
        $('#noDataSpan').hide();
        var RegEx = /^[ A-Za-z0-9@._-]*$/;
        var Valid = !(RegEx.test($('#swasthyaId').val()));
        if (Valid) {
            /* jq('#swasthyaId').parent().append("<span class='error'>Please enter valid id</span>"); */
            $('#swasthyaId').val("");
            $('#swasthyaId').focus();
            return false;
        }
        return true;
    }
}
function fn_submitPatient() {
    $(".error").remove();
    var i = 0;

    if ($('#swasthyaId').val() != "") {
        $('#noDataSpan').hide();
        var RegEx = /^[ A-Za-z0-9@._-]*$/;
        var Valid = !(RegEx.test($('#swasthyaId').val()));
        if (Valid) {
            $('#swasthyaId').parent().append(
                    "<span class='error'>Please enter valid id</span>");
            $('#swasthyaId').val("");
            $('#swasthyaId').focus();

        }

    }

    if ($('#fName').val() == "") {
        $('#fName').parent().append(
                "<span class='error'>Please Enter The value </span>");
        $('#fName').val("");
        $('#fName').focus();
    }

    if ($('#name').val() == "") {
        $('#name').parent().append(
                "<span class='error'>Please Enter The value </span>");
        $('#name').val("");
        $('#name').focus();
    }

    if ($('#name').val() != "") {
        fn_namevalidation('name', document.getElementById("name"));
    }
    if ($('input[name="gender"]:checked').length == 0) {
        $('#gender1').parent().append(
                "<span class='error'>Please Enter The value </span>");
        $('#gender').val("");
        $('#gender').focus();
    }
    if ($('#state').val() == "") {
        $('#state').parent().append(
                "<span class='error'>Please Select The Value</span>");
        if (i == 0)
            $('#state').focus();
        i++;
    }
    if ($('#district').val() == "") {
        $('#district').parent().append(
                "<span class='error'>Please Select The Value</span>");
        if (i == 0)
            $('#district').focus();
        i++;
    }
    if ($('#pincode').val() != "") {
        fn_numbervalidation1('pincode', document
                .getElementById("pincode"));
    }

    if ($('#phoneNo').val() == "") {
        if (i == 0)
            $('#phoneNo').focus();
        i++;
    }
    if ($('#phoneNo').val() != "") {
        checkContactNo(document.getElementById("phoneNo"));
    }

    if ($('#visitType').val() == "") {
        $('#visitType').parent().append(
                "<span class='error'>Please Select The Value</span>");
        if (i == 0)
            $('#visitType').focus();
        i++;
    }
   console.log($(".error"))

    if ($(".error").length == 0) {

        // parent.fn_load();
        $('#swasthyaId').prop('disabled', false);
        var formData = $("#patientForm").serializeArray();
        // formData[formData.length]={ name: "accessToken", value: $('accessToken').val()}
        // formData.push({ name: "accessToken", value: $('accessToken').val()});
        console.log("formData======>>>",formData)
        $.ajax({
            type : "POST",
            dataType: "json",
            url : "submitPatient",
            data : formData,
            success : function(response) {
                    console.log(response, 'submit_patient')
                    alert(response.acknowledgement.status)
                if (response != null && response != "") {
                    //bootBoxAlert(response);
                    //bootbox.alert(response);
                    /* fn_getPatientData(response); */
                    setTimeout(function() {
                        parent.fn_removeLoad();
                    }, 1000);
                    bootbox.alert(response, function() {
                        parent.getPatientList();
                        //fn_getPatientData();
                    });

                }

            },
            error : function(result) {

            }
        });
    }
}

// var jq = jQuery.noConflict();
function fn_namevalidation(id, val) {
    $(val).parent().find(".error").remove();
    var name = document.getElementById(id).value;
    if (name == " ") {
        //bootbox.alert( id +" Field cannot be left empty");
        //parent.parent.$('html, body').animate({scrollTop: 0}, 500, 'linear');
        $(val).parent().append(
                "<span class='error'>cannot be left empty</span>");
        return false;
    }
    var regex = /^[A-Za-z\s]+$/;
    if (regex.test(name) == false) {
        //bootbox.alert( id +" should contain only alphabets");
        $(val)
                .parent()
                .append(
                        "<span class='error'>should contain only alphabets</span>");
        document.getElementById(id).value = "";
        //parent.parent.$('html, body').animate({scrollTop: 0}, 500, 'linear');
        return false;
    }

    return true;
}

function fn_getDistrict(stateId) {
    /* 	jq('#district').val(district.value); */
    /* 	 var formData = {'stateId': stateId }; */
    id = 'district';
    var url = "getdistrict";
    var params = {
        code : stateId.value
    };
    $.get(url, params, function(response) {
        console.log(response)
        $('#' + id).find('option').remove();
        $('#' + id).append('<option value="">Select</option>');
        for (var i = 0; i < response.length; i++) {
        
            $('#' + id).append(
                    '<option value="'+response[i].code+'">' + response[i].name
                            + '</option>');
        }

    });

}
function checkContactNo(Obj) {

    $(Obj).parent().find(".error").remove();
    if ($(Obj).val() != "") {
        var re = /^[6789]\d{9}$/;
        var isValid = re.test(Obj.value);
        if (!isValid) {
            $(Obj)
                    .parent()
                    .append(
                            "<span class='error'>Enter Valid Phone Number</span>");
            return false;
        }
    }
}

function fn_openVerify(arg)
{
if(arg=='Y')
    {
    $("#verifyButton").show();
    $("#submitBUtton").hide();
    }
else
    {
    $("#verifyButton").hide();
$("#submitBUtton").show();
    }
    
}

function fn_numbervalidation1(id, val) {
    $(val).parent().find(".error").remove();
    var pinCode = document.getElementById(id).value;
    if (pinCode == " ") {
        //alert("Pin code Field cannot be left empty");
        $(val)
                .parent()
                .append(
                        "<span class='error'>Pin code Field cannot be left empty</span>");
        return false;
    }
    var regex = /^\d{6}$/;
    if (regex.test(pinCode) == false) {
        //alert("The length of Pin code must be six digits and numbers only");
        $(val)
                .parent()
                .append(
                        "<span class='error'>The length of Pin code must be six digits and numbers only</span>");
        document.getElementById(id).value = "";
        return false;
    }
    return true;
}
