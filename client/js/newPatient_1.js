function GenerateToken(){
    let abhaNumber=$('#abhaNumber').val().replace(/ /g,'');;
    let abhaAddress=$('#abhaAddress').val().replace(/ /g,'');
    let name=$('#name').val();
    let yearOfBirth=$('#yearOfBirth').val().split('-')[0];
    let gender=$('#gender :selected').val();
    let err={}
    if(!abhaNumber){
        $('#noDataSpan_abhaNumber').css('display','block')
        err.abhano='abha err'
    }
    if(!abhaAddress){
        $('#noDataSpan_abhaAddress').css('display','block')

        err.abhaadd='abha add err'
    }
    if(!name){
        $('#noDataSpan_name').css('display','block')

        err.name='name err'
    }
    if(!yearOfBirth){
        $('#noDataSpan_year_of_birth').css('display','block')

        err.yearOfBirth='year of birth err'
    }
    if(!gender){
        $('#noDataSpan_gender').css('display','block')

        err.gender='gender err'
    }
    if(Object.keys(err).length===0){
        const loader = document.getElementById('formLoader');
            loader.style.display = 'block';
        $.ajax({
            url: '/generate_token',
            type: 'POST',
            dataType: "json",
            contentType: 'application/json',
            data: JSON.stringify({
                "abhaNumber": abhaNumber,
                "abhaAddress": abhaAddress,
                "name": name,
                "gender": gender,
                "yearOfBirth": yearOfBirth
            }), 
            success: function(sucessResp){
                if(sucessResp.error){
                    alert(sucessResp.error.message)
                }else{
                    $('#hi_types').css('display', 'block');
                }
                console.log(sucessResp, 'generate_token')
            },
            error: function(err){
                console.log(err, 'generate_err')
                alert(err.responseJSON.error.message);
            },complete: function() {
                loader.style.display = 'none';
                // if (submitBtn) submitBtn.disabled = false;
              }
        });
    }

}


function AddCareContext(){
    let Diagnostic_Report_Record=$('#Diagnostic_Report_Record:checked').val();
    let Discharge_Summary_Record=$('#Discharge_Summary_Record:checked').val();
    let Health_Document_Record=$('#Health_Document_Record:checked').val();
    let Immunization_Record=$('#Immunization_Record:checked').val();
    let OP_Consult_Record=$('#OP_Consult_Record:checked').val();
    let Prescription_Record=$('#Prescription_Record:checked').val();
    let Wellness_Record=$('#Wellness_Record:checked').val();
    let Invoice_Record=$('#Invoice_Record:checked').val();

    if(!Diagnostic_Report_Record && !Discharge_Summary_Record && !Health_Document_Record && !Immunization_Record && !OP_Consult_Record && !Prescription_Record && !Wellness_Record && !Invoice_Record){
        alert('Please Select Any one to continue')
    } else{
        let arraytopost=[Diagnostic_Report_Record, Discharge_Summary_Record, Health_Document_Record, Immunization_Record, OP_Consult_Record, Prescription_Record, Wellness_Record, Invoice_Record]
        let filteredRecords = arraytopost.filter(record => record !== undefined);
        let abhaNumber=$('#abhaNumber').val().replace(/ /g,'');;
        let abhaAddress=$('#abhaAddress').val().replace(/ /g,'');
        if(!abhaNumber){
            alert('Abha Number is not there')
        }
        else if(!abhaAddress){
            alert('Abha Adress is not there')
        }else{
            const loader = document.getElementById('formLoader');
            loader.style.display = 'block';

            $.ajax({
                url: '/hip_initiate_linking_multiple',
                type: 'POST',
                dataType: "json",
                contentType: 'application/json',
                data: JSON.stringify({
                    "abhaNumber": abhaNumber,
                    "abhaAddress": abhaAddress,
                    "hitpyes": filteredRecords,
                }), 
                success: function(sucessResp){
                    if(sucessResp.error){
                        alert(sucessResp.error.message)
                    }else{
                        $('#hi_types').css('display', 'none');
                    }
                    console.log(sucessResp, 'filteredRecords')
                },
                error: function(err){
                    console.log(err)
                    alert(err.responseJSON.error.message);
                },complete: function() {
                    loader.style.display = 'none';
                    // if (submitBtn) submitBtn.disabled = false;
                  }
            });
        }
    }

}