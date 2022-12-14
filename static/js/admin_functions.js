/* Global variable to hold the instance for the modal presently displayed */
var currentModal;

function addEventHandlers() {
    /* This function is called when the document is loaded and associates events with
    elements on the page. */

    console.log("add evnts");

    let modalUpdateLocation = $("#modalUpdateLocation");

    $(modalUpdateLocation).on("show.bs.modal", e => {
        $(modalUpdateLocation).find(".modal-body").append($("#formLocation"));
    });

    $(modalUpdateLocation).on("hide.bs.modal", e => {
        clearInputForm();
        $("#formCollapse").append($("#formLocation"));
    });
}

/* Modal helper functions */
function modalShowLocationDelete(strLocationName) {

    currentModal = $("#modalLocationDelete");
    $(currentModal).find("#modalLocationDeleteMessage").text(`${strLocationName} will be deleted permanently.`);
    /*$(currentModal).find("#modalLocationDeleteExecuteButton").text("Delete");*/
    $(currentModal).find("#modalLocationDeleteCancelButton").removeClass("disabled");
    $(currentModal).find("#modalLocationDeleteExecuteButton").removeClass("disabled");
    $(currentModal).find("#modalLocationDeleteExecuteButton").attr("onclick", `modalExecuteLocationDelete('${strLocationName}')`);
    $("#alertContainer").text("");
    currentModal.modal("show");
}

async function modalExecuteLocationDelete(strLocationName) {
    /*$(currentModal).find("#modalLocationDeleteExecuteButton").text("");*/
    /*$(currentModal).find("#modalLocationDeleteExecuteButton").append(`<div class="spinner-border text-light spinner-border-sm" role="status"><span class="visually-hidden">Loading...</span></div>`);*/
    $(currentModal).find("#modalLocationDeleteCancelButton").addClass("disabled");
    $(currentModal).find("#modalLocationDeleteExecuteButton").addClass("disabled");
    let result = await asyncAjaxDeleteLocation(strLocationName);
    console.log(result);
    currentModal.modal("hide");
    if (result != undefined) {
        showAlert("Location deleted successfully!", "success");
    } else {
        showAlert("Failed to delete location!", "danger");
    }

    await asyncEventTraverseLocationPages(0);
}

async function modalExecuteDeleteAll() {
    $(currentModal).find("#modalDeleteAllCancelButton").addClass("disabled");
    $(currentModal).find("#modalDeleteAllExecuteButton").addClass("disabled");
    var result = asyncAjaxDeleteAll();
    currentModal.modal("hide");
    if (result == 200) {
        showAlert("All locations deleted successfully!", "success");
    } else {
        showAlert("Failed to delete all locations!", "danger");
    }

    await asyncEventTraverseLocationPages(0);
}

function modalShowDeleteAll() {
    currentModal = $("#modalDeleteAll");
    $(currentModal).find("#modalDeleteAllExecuteButton").removeClass("disabled");
    $(currentModal).find("#modalDeleteAllCancelButton").removeClass("disabled");
    currentModal.modal("show");
}

async function modalShowLocationUpdate(strLocationName) {
    console.log("run show loc update");
    currentModal = $("#modalUpdateLocation");
    location_obj = await asyncAjaxGetLocation(strLocationName);
    console.log(location_obj);

    let form = $("#formLocation");
    
    $(form).find("#formLocationName").val(location_obj["name"]);
    $(form).find("#formLocationURL").val(location_obj["website"]);
    $(form).find("#formLocationEmail").val(location_obj["email"]);
    $(form).find("#formLocationPhone").val(location_obj["phone"]);
    $(form).find("#formLocationDescription").val(location_obj["description"]);
    $(form).find("#formLocationCheckin").val(location_obj["instructions"]);

    /* Limitation of our database means whole address is stored as one string. */
    let addressSplit = location_obj["address"].split(",");
    $(form).find("#formAddressLine1").val(addressSplit.at(1));
    $(form).find("#formAddressLine2").val(addressSplit.at(2));
    $(form).find("#formAddressTown").val(addressSplit.at(3));
    $(form).find("#formLocationPostcode").val(addressSplit.at(4));
    $(form).find("#formAddressCountry").val(addressSplit.at(5));
    
    currentModal.modal("show");
}

/*function modalShowConfirmUpload() {
    var fileInputElement = $("#fileInput");

    if ($(fileInputElement).prop("files").length <= 0) {
        $(fileInputElement).addClass("is-invalid");
        return;
    }

    var file = $(fileInputElement).prop("files")[0];

    var fileType = file.name.split(".").at(-1).toLowerCase();
    
    if (fileType != "csv" && fileType != "json") {
        $(fileInputElement).addClass("is-invalid");
        console.log("is invalid");
        return;
    }

    $(fileInputElement).removeClass("is-invalid");

    readFileAsync(file, fileType);

    currentModal = $("#modalConfirmUpload");
    $(currentModal).find("#modalConfirmUploadEmptyMessage").hide();
    $(currentModal).find("#modalConfirmUploadTable").hide();
    currentModal.modal("show");
}*/


/* Misc UI helper functions */
function showAlert(message, type){
    var innerHTML = [
        `<div class="alert alert-${type} alert-dismissible m-3" role="alert">`,
        `   <div>${message}</div>`,
        '   <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>',
        '</div>'
      ].join('')

    $("#alertContainer").html(innerHTML);

    setInterval(hideAlert, 2000);
}

function enableImageCard(cardNumber) {
    let card = $(`#imageCard-${cardNumber}`);
    $(card).removeClass("opacity-50");
    $(card).find("svg > text").remove();
    $(card).find("div > div > input").removeAttr("disabled")
}

function disableImageCard(cardNumber) {
    let card = $(`#imageCard-${cardNumber}`);
    $(card).addClass("opacity-50");
    $(card).find("div > div > input").attr("disabled", "disabled");
    $(card).find("div > div > input").val("");
    $(card).find("img, svg").replaceWith(`<svg onclick="enableImageCard(${cardNumber});" class="card-img-top" width="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Placeholder: Image cap" preserveAspectRatio="xMidYMid slice" focusable="false"><rect width="100%" height="100%" fill="#868e96"></rect><text x="35%" y="58%" fill="#dee2e6" font-size="25px">Click to add</text></svg>`);
}

function refreshCardImage(cardNumber) {
    let card = $(`#imageCard-${cardNumber}`);
    let url = $(card).find("div > div > input").val();

    if (url == "") {
        return;
    }
    $(card).find("svg").replaceWith(`<img src="${url}" class="card-img-top img-fluid overflow-hidden" style="max-height:9.5rem;">`)
}

function filterKeyUp(textbox) {
    var value = textbox.value.toLowerCase();

    $("#locationsTable tbody tr").filter(function() {
        $(this).toggle($(this).text().toLowerCase().indexOf(value) > -1)
      });
    
}

function hideAlert() {
    clearInterval();
    $("#alertContainer").text("");
}

function appendLocationsRow(location) {
    let template = document.querySelector("#existingLocationsRow");
    let clone = template.content.cloneNode(true);
    $(clone).find("#existingLocationsRowName").text(location["name"]);
    
    if (location.visibility == true) {
        $(clone).find("#existingLocationsRowVisibility").append($("<i class=\"bi bi-eye-fill\"></i>"));
    } else {
        $(clone).find("#existingLocationsRowVisibility").append($("<i class=\"bi bi-eye-slash-fill\"></i>"));
    }

    $(clone).find("#existingLocationsRowModify").attr("onclick", `modalShowLocationUpdate('${location["name"]}');`);
    $(clone).find("#existingLocationsRowVisibility").attr("onclick", `asyncEventToggleVisibility(this, '${location["name"]}')`);
    $(clone).find("#existingLocationsRowDelete").attr("onclick", `modalShowLocationDelete('${location["name"]}')`);
    $("#existingLocationsTableBody").append(clone);
}

async function collectInputForm() {
    let form = $("#formLocation");

    let location_obj = {"Name":"", "Address":"", "Main_Photo":"", "Additional_Photos":"", "Description":"", "Website":"", "Email":"", "Phone_Number":"", "Opening_Hours":"", "Checkin_Instructions":""};
    $(form).find("input, select, textarea").each(function() {

        switch($(this).attr("id")) {

            case "formLocationName":
                location_obj["Name"] = $(this).val();
                break;

            case "formLocationURL":
                location_obj["Website"] = $(this).val();
                break;

            case "formLocationOpeningTimeInput":
                location_obj["Opening_Hours"] = `${$(this).val()} - ${form.find("#formLocationClosingTimeInput").val()}`;
                break;

            case "formLocationEmail":
                location_obj["Email"] = $(this).val();
                break;

            case "formLocationPhone":
                location_obj["Phone_Number"] = $(this).val();
                break;

            case "formAddressLine1":
                location_obj["Address"] += $(this).val();
                break;

            case "formAddressLine2":
                location_obj["Address"] += `, ${$(this).val()}`;
                break;

            case "formAddressTown":
                location_obj["Address"] += `, ${$(this).val()}`;
                break;

            case "formLocationPostcode":
                location_obj["Address"] += `, ${$(this).val()}`;
                break;

            case "formAddressCountry":
                location_obj["Address"] += `, ${$(this).val()}`;
                break;

            case "formLocationDescription":
                location_obj["Description"] += $(this).val();
                break;

            case "formLocationCheckin":
                location_obj["Checkin_Instructions"] += $(this).val();
                break;

            case "formLocationImage1":
                location_obj["Main_Photo"] += $(this).val();
                break;

            case "formLocationImage2":
                location_obj["Additional_Photos"] += `${$(this).val()},`;
                break;

            case "formLocationImage3":
                location_obj["Additional_Photos"] += `${$(this).val()},`;
                break;
        }
    });

    console.log(location_obj);

    await asyncAjaxUploadLocations([location_obj]);
}

function clearInputForm() {
    $("#formLocation").find("input, select, textarea").each(function() {
        $(this).val("");
    });
}

async function asyncAjaxDeleteLocation(strLocationName) {
    /* Async request to delete location with the given name, returning JSON if successful
    and undefined if not. */
    
    return await $.ajax({
        url: `/locations/${strLocationName}`,
        type: "DELETE",
        timeout:100,
        contentType: 'application/json'})
        .catch(error => {
            console.error(error);
            return undefined;
        });
}

async function asyncAjaxDeleteAll() {
    /* Async request to delete all locations */

    return await $.ajax({
        url: "/locations",
        type: "DELETE",
        timeout:100,
        contentType: "application/json"})
        .catch(error => {
            console.error(error);
            return undefined;
        });
}

async function asyncAjaxUploadLocations(locations) {
    /*  */

    console.log(locations);

    return await $.ajax({
        url: "/locations",
        type: "POST",
        timeout:100,
        data: locations,
        contentType: "application/json"}).catch(error => {
            console.error(error);
            return undefined;
        });
}

async function asyncAjaxToggleLocationVisibility(location, visibility) {
    /* Async request to update visibility with given value, returning JSON if successful
    and undefined if not. */

    return await $.ajax({
        url: `/locations/${location}`,
        type: "POST",
        timeout:100,
        data: JSON.stringify({"Visibility":visibility}),
        contentType: 'application/json'}).catch(error => {
            console.error(error);
            return undefined;
        });
}

async function asyncAjaxGetLocation(strLocationName) {
    return await $.ajax({
        url: `/locations/${strLocationName}?format=json`,
        type: "GET",
        timeout:100,
        contentType: 'application/json'}).catch(error => {
            console.error(error);
            return undefined;
        });
}

async function asyncAjaxGetLocationsJson(offset) {
    /* Async request for locations with given offset value, returning JSON if successful
    and undefined if not. */

    return await $.ajax({
        url: `/locations?offset=${offset}`,
        type: "GET",
        timeout:100,
        contentType: "application/json"}).catch(error => {
            console.error(error);
            return undefined;
        });
}

async function asyncEventTraverseLocationPages(offset) {

    /* Pages will always show 5 locations, so we can calculate the requested page number */
    let page = (offset/5)+1;

    /* Ensure no buttons have the active class enabled */
    $("#locationsListNav > li > a").each(function() {
        $(this).removeClass("active");
    });
    
    /* Get the previous and next buttons as jQuery objects */
    let prevButton = $("#locationsListNav > li > a").first();
    let nextButton = $("#locationsListNav > li > a").last();

    /* Get the number of the last page */
    let lastPage = parseInt($("#locationsListNav > li > a").slice(-2).text());

    /* Update the events for the prev and next buttons */
    $(prevButton).attr("href", `javascript:asyncEventTraverseLocationPages(${offset-5});`);
    $(nextButton).attr("href", `javascript:asyncEventTraverseLocationPages(${offset+5});`);

    console.log(page);
    console.log(lastPage);

    /* Enable and disable the prev and next buttons as required */
    if (page == 1 && lastPage != 1) {
        $(prevButton).addClass("disabled");
        $(nextButton).removeClass("disabled");
    } else if (page >= lastPage) {
        $(prevButton).removeClass("disabled");
        $(nextButton).addClass("disabled");
    } else {
        $(prevButton).removeClass("disabled");
        $(nextButton).removeClass("disabled");
    }

    /* Activate the button for the requested page */
    $(`#page-${page}`).addClass("active");

    const newLocations = await asyncAjaxGetLocationsJson(offset);

    /* Clear the table of rows in prep for new data */
    $("#existingLocationsTableBody").empty();

    newLocations[0].forEach(appendLocationsRow);
}

/* File upload functions */
function parseFile() {

    var fileInputElement = $("#fileInput");

    if ($(fileInputElement).prop("files").length <= 0) {
        $(fileInputElement).addClass("is-invalid");
        return;
    }

    var file = $(fileInputElement).prop("files")[0];

    var fileType = file.name.split(".").at(-1).toLowerCase();
    
    if (fileType != "csv" && fileType != "json") {
        $(fileInputElement).addClass("is-invalid");
        console.log("is invalid");
        return;
    }

    $(fileInputElement).removeClass("is-invalid");

    let reader = new FileReader();
    reader.onload = async function() {
        data = reader.result;
        if (fileType === "csv") {
            data = convertCSVToJSON(data);
        }
        await asyncAjaxUploadLocations(data);

        showAlert("Data imported successfully!", "success");

    }
    reader.readAsText(file);
}

/*function validateFile(data, fileType) {

    let template = document.querySelector("#confirmationTableRow");
    const knownKeys = ["Name", "Address", "Main_Photo", "Additional_Photos", "Description", "Website", "Email", "Phone_Number", "Opening_Hours", "Checkin_Instructions"];

    if (fileType === "csv") {
        data = convertCSVToJSON(data);
    }

    data_parsed = JSON.parse(data)
    
    if (data_parsed.length <= 0) {
        $("#modalConfirmUploadEmptyMessage").show();
        return;
    } else {
        $("#modalConfirmUploadTable").show();
    }

    var error = false;
    for (let i = 0; i < data_parsed.length; i++) {
        let location_element = data_parsed[i];

        let clone = template.content.cloneNode(true);
        $(clone).find("#confirmationTableRowName").text(location_element["Name"]);

        var escapedName = location_element["Name"].replace(/ /g,"_");
        $(clone).find("#target").attr("id", escapedName);
        $(clone).find("#expandButton").attr("data-target", `#${escapedName}`);

        let keys = Object.keys(location_element);

        let valid = 0;
        for (let i = 0; i < knownKeys.length; i++) {
            let knownKey = knownKeys[i];

            if (keys.includes(knownKey) === false) {
                var td = $(clone).find(`#${knownKey}`);
                $(td).attr("title", "This value is absent from the imported data!")
                $(td).append(crossSVG.content.cloneNode(true));
                valid = 2;
            } else if (location_element[knownKey] === "") {
                var td = $(clone).find(`#${knownKey}`);
                $(td).attr("title", "Beware that the value supplied is empty!")
                td.append(unknownSVG.content.cloneNode(true));
                if (valid < 1) { valid = 1; }
            } else {
                $(clone).find(`#${knownKey}`).append(tickSVG.content.cloneNode(true));
            }
        }

        if (valid === 1) {
            var td = $(clone).find("#confirmationTableRowState");
            $(td).attr("title", "Beware that some of the values supplied may be empty!")
            $(td).append(unknownSVG.content.cloneNode(true));
        } else if (valid === 2) {
            var td = $(clone).find("#confirmationTableRowState");
            $(td).attr("title", "This location is missing a required value!");
            $(td).append(crossSVG.content.cloneNode(true));
            error = true;
        } else {
            $(clone).find("#confirmationTableRowState").append(tickSVG.content.cloneNode(true));
        }

        $("#confirmationTable").append(clone);
        $("#collapseTwo").collapse(true);
        $("#confirm").removeClass("disabled");
    }

}*/

async function asyncEventToggleVisibility(element, location) {
    /* Event handler for visibility button activation. */
    
    var icon = $(element).find("i");

    /* Check what icon is showing and make request for visiblity to be true or false.
    If server cannot be contacted, a message will be displayed. */
    if ($(icon).attr("class") == "bi bi-eye-fill"){
        let result = await asyncAjaxToggleLocationVisibility(location, false);
        if(result != undefined) {
            $(icon).attr("class", "bi bi-eye-slash-fill");
        } else {
            showAlert("Failed to make the location invisible!", "danger");
        }
    } else {
        let result = await asyncAjaxToggleLocationVisibility(location, true);
        if(result != undefined) {
            $(icon).attr("class", "bi bi-eye-fill");
        } else {
            showAlert("Failed to make the location visible!", "danger");
        }
    }
}

function convertCSVToJSON(data) {
    let result_dict_list = new Array();
    let parsed_csv = data.csvToArray();
    let keys = parsed_csv[0];
    for (let i = 1; i < parsed_csv.length; i++) {
        let dict = new Map();
        for (let b = 0; b < parsed_csv[i].length; b++){
            dict[keys[b]] = parsed_csv[i][b];
        }
        result_dict_list.push(dict);
    }

    return JSON.stringify(result_dict_list);
}

function postJSON() {
    $.ajax({
        url: '/locations',
        type: 'post',
        contentType: 'application/json',
        data: global_data,
        processData: false,
        success: function(response){
            console.log("success");
            var confirm = $("#confirm");
            $(confirm).addClass("disabled");
            $(confirm).text("Success");
            $(confirm).removeClass("btn-primary");
            $(confirm).addClass("btn-success");
        }});
    
}