/* Global letiable to hold the instance for the modal presently displayed */
var currentModal;

function addEventHandlers() {
    /* This function is called when the document is loaded and associates events with
    elements on the page. */

    let modalUpdateLocation = $("#modalUpdateLocation");

    /* The input_form relies heavily on IDs, but using two within the same HTML document
    causes conflicts. Therefore, we should use a single form within the document but move
    it between parent elements as required. */

    /* When the 'update location' modal shows, move in the form from 'create location'. */
    $(modalUpdateLocation).on("show.bs.modal", e => {
        $(modalUpdateLocation).find(".modal-body").append($("#formLocation"));
        $(modalUpdateLocation).find("#formLocationSave").attr("onclick", "updateLocation();");
    });

    /* When the 'update location' modal closes, move the form back to 'create location'. */
    $(modalUpdateLocation).on("hide.bs.modal", e => {
        clearInputForm();
        $(modalUpdateLocation).find("#formLocationName").removeAttr("disabled");
        $(modalUpdateLocation).find("#formLocationSave").attr("onclick", "submitLocation();");
        $("#formCollapse").append($("#formLocation"));
    });
}

function modalShowLocationDelete(strLocationName) {
    /* Shows the modal used to confirm intention to delete a single location. */

    currentModal = $("#modalLocationDelete");
    $(currentModal).find("#modalLocationDeleteMessage").text(`${strLocationName} will be deleted permanently.`);
    $(currentModal).find("#modalLocationDeleteCancelButton").removeClass("disabled");
    $(currentModal).find("#modalLocationDeleteExecuteButton").removeClass("disabled");
    $(currentModal).find("#modalLocationDeleteExecuteButton").attr("onclick", `modalExecuteLocationDelete('${strLocationName}')`);
    $("#alertContainer").text("");
    currentModal.modal("show");
}

async function modalExecuteLocationDelete(strLocationName) {
    /* If the user chooses, this function executes the logic that deletes the location. */

    $(currentModal).find("#modalLocationDeleteCancelButton").addClass("disabled");
    $(currentModal).find("#modalLocationDeleteExecuteButton").addClass("disabled");
    let result = await asyncAjaxDeleteLocation(strLocationName);
    currentModal.modal("hide");

    if (result == undefined) {
        showAlert("Failed to delete location!", "danger");
    } else {
        showAlert("Location deleted successfully!", "success");
        await asyncEventTraverseLocationPages(0);
    }
}

async function modalExecuteDeleteAll() {
    /* If the user chooses, this function executes the logic that deletes every location. */

    $(currentModal).find("#modalDeleteAllCancelButton").addClass("disabled");
    $(currentModal).find("#modalDeleteAllExecuteButton").addClass("disabled");
    let result = await asyncAjaxDeleteAll();
    currentModal.modal("hide");

    if (result == undefined) {
        showAlert("Failed to delete all locations!", "danger");
    } else {
        location.replace("/admin");
    }
}

function modalShowDeleteAll() {
    /* Shows the modal used to confirm intention to delete a single location. */

    currentModal = $("#modalDeleteAll");
    $(currentModal).find("#modalDeleteAllExecuteButton").removeClass("disabled");
    $(currentModal).find("#modalDeleteAllCancelButton").removeClass("disabled");
    currentModal.modal("show");
}

async function modalShowLocationUpdate(strLocationName) {
    /* Shows the modal used to update a location, fetching the current values from the database. */

    currentModal = $("#modalUpdateLocation");
    objLocation = await asyncAjaxGetLocation(strLocationName);

    let form = $("#formLocation");
    let nameField = $(form).find("#formLocationName");
    $(nameField).val(objLocation["name"]);
    $(nameField).attr("disabled", "disabled");
    $(form).find("#formLocationURL").val(objLocation["website"]);
    $(form).find("#formLocationEmail").val(objLocation["email"]);
    $(form).find("#formLocationPhone").val(objLocation["phone"]);
    $(form).find("#formLocationDescription").val(objLocation["description"]);
    $(form).find("#formLocationCheckin").val(objLocation["instructions"]);

    /* Unfortunately, addresses can't be accurately split into the correct fields due to
    how they're stored in the DB. */

    let addressSplit = objLocation["address"].split(",");
    $(form).find("#formAddressLine1").val(addressSplit.at(1));
    $(form).find("#formAddressLine2").val(addressSplit.at(2));
    $(form).find("#formAddressTown").val(addressSplit.at(3));
    $(form).find("#formLocationPostcode").val(addressSplit.at(4));
    $(form).find("#formAddressCountry").val(addressSplit.at(5));

    if (objLocation["photos"].at(1) != undefined) {
        enableImageCard(1);
        $(form).find("#formLocationImage1").val(objLocation["photos"].at(1));
        refreshCardImage(1);
    }

    if (objLocation["photos"].at(2) != undefined) {
        enableImageCard(2);
        $(form).find("#formLocationImage2").val(objLocation["photos"].at(2));
        refreshCardImage(2);
    }

    if (objLocation["photos"].at(3) != undefined) {
        enableImageCard(3);
        $(form).find("#formLocationImage3").val(objLocation["photos"].at(3));
        refreshCardImage(3);
    }
    
    currentModal.modal("show");
}

/*function modalShowConfirmUpload() {
    let fileInputElement = $("#fileInput");

    if ($(fileInputElement).prop("files").length <= 0) {
        $(fileInputElement).addClass("is-invalid");
        return;
    }

    let file = $(fileInputElement).prop("files")[0];

    let fileType = file.name.split(".").at(-1).toLowerCase();
    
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


function showAlert(message, type){
    /* Shows an alert at the top of the page, hiding after 2 seconds. */

    let innerHTML = [
        `<div class="alert alert-${type} alert-dismissible m-3" role="alert">`,
        `   <div>${message}</div>`,
        '   <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>',
        '</div>'
      ].join('')

    $("#alertContainer").html(innerHTML);

    setInterval(hideAlert, 2000);
}

function hideAlert() {
    /* Called by the 2 second timer that hides the alert. */

    clearInterval();
    $("#alertContainer").text("");
}

function enableImageCard(cardNumber) {
    /* Enables an optional image card. */
    
    let card = $(`#imageCard-${cardNumber}`);
    $(card).removeClass("opacity-50");
    $(card).find("svg > text").css("display", "none");
    $(card).find("div > div > input").removeAttr("disabled");
}

function disableImageCard(cardNumber) {
    /* Disables an optional image card. */

    let card = $(`#imageCard-${cardNumber}`);
    $(card).addClass("opacity-50");
    $(card).find("div > div > input").attr("disabled", "disabled");
    $(card).find("div > div > input").val("");
    $(card).find("svg > text").css("display", "");
    $(card).find("img").css("display", "none");
    $(card).find("svg").css("display", "");
}

function refreshCardImage(cardNumber) {
    /* Fetches the image for a given URL in an image card. */

    let card = $(`#imageCard-${cardNumber}`);
    let url = $(card).find("div > div > input").val();

    if (url == "") {
        return;
    }

    $(card).find("svg").css("display", "none");
    $(card).find("img").attr("href", url);
    $(card).find("img").css("display", "");
}

function eventFilterKeyUp(eleTextbox) {
    /* Executes when a key is pressed in the filter textbox. */

    let value = eleTextbox.value.toLowerCase();

    $("#locationsTable tbody tr").filter(function() {
        $(this).toggle($(this).text().toLowerCase().indexOf(value) > -1)
      });

}

function appendLocationsRow(objLocation) {
    /* Appends an additional row to the locations table for the given object. */

    let template = document.querySelector("#existingLocationsRow");
    let clone = template.content.cloneNode(true);
    $(clone).find("#existingLocationsRowName").text(objLocation["name"]);
    
    if (objLocation.visibility == true) {
        $(clone).find("#existingLocationsRowVisibility").append($("<i class=\"bi bi-eye-fill\"></i>"));
    } else {
        $(clone).find("#existingLocationsRowVisibility").append($("<i class=\"bi bi-eye-slash-fill\"></i>"));
    }

    $(clone).find("#existingLocationsRowModify").attr("onclick", `modalShowLocationUpdate('${objLocation["name"]}');`);
    $(clone).find("#existingLocationsRowVisibility").attr("onclick", `asyncEventToggleVisibility(this, '${objLocation["name"]}')`);
    $(clone).find("#existingLocationsRowDelete").attr("onclick", `modalShowLocationDelete('${objLocation["name"]}')`);
    $("#existingLocationsTableBody").append(clone);
}

async function submitLocation() {
    let formData = collectInputForm();
    await asyncAjaxUploadLocations([formData]);
}

async function updateLocation() {
    let formData = collectInputForm();
    console.log(formData.Name)
    await asyncAjaxUpdateLocation(formData);
}

function collectInputForm() {
    /* Takes every value from the form and places in a dictionary to be uploaded to the server. */

    let form = $("#formLocation");

    let objLocation = {Name:"", Address:"", Main_Photo:"", Additional_Photos:"", Description:"", Website:"", Email:"", Phone_Number:"", Opening_Hours:"", Checkin_Instructions:""};
    $(form).find("input, select, textarea").each(function() {

        switch($(this).attr("id")) {

            case "formLocationName":
                objLocation.Name = $(this).val();
                break;

            case "formLocationURL":
                objLocation.Website = $(this).val();
                break;

            case "formLocationOpeningTimeInput":
                objLocation.Opening_Hours = `${$(this).val()} - ${form.find("#formLocationClosingTimeInput").val()}`;
                break;

            case "formLocationEmail":
                objLocation.Email = $(this).val();
                break;

            case "formLocationPhone":
                objLocation.Phone_Number = $(this).val();
                break;

            case "formAddressLine1":
                objLocation.Address += $(this).val();
                break;

            case "formAddressLine2":
                objLocation.Address += `, ${$(this).val()}`;
                break;

            case "formAddressTown":
                objLocation.Address += `, ${$(this).val()}`;
                break;

            case "formLocationPostcode":
                objLocation.Address += `, ${$(this).val()}`;
                break;

            case "formAddressCountry":
                objLocation.Address += `, ${$(this).val()}`;
                break;

            case "formLocationDescription":
                objLocation.Description += $(this).val();
                break;

            case "formLocationCheckin":
                objLocation.Checkin_Instructions += $(this).val();
                break;

            case "formLocationImage1":
                objLocation.Main_Photo += $(this).val();
                break;

            case "formLocationImage2":
                objLocation.Additional_Photos += `${$(this).val()},`;
                break;

            case "formLocationImage3":
                objLocation.Additional_Photos += `${$(this).val()},`;
                break;
        }
    });

    return objLocation;
}

function clearInputForm() {
    /* Removes all values from the input form. */

    $("#formLocation").find("input, select, textarea").each(function() {
        $(this).val("");
    });

    disableImageCard(2);
    disableImageCard(3);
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
    /* Async request to delete all locations. */

    return await $.ajax({
        url: "/locations",
        type: "DELETE",
        timeout:100})
        .catch(error => {
            console.error(error);
            return undefined;
        });
}

async function asyncAjaxUploadLocations(objLocations) {
    /* Async request to upload multiple locations. */
    /* This request can take a long time to complete, hence
    the high timeout value. */

    return await $.ajax({
        url: "/locations",
        type: "POST",
        timeout:5000,
        data: objLocations,
        contentType: "application/json"}).catch(error => {
            console.error(error);
            return undefined;
        });
}

async function asyncAjaxToggleLocationVisibility(strLocationName, visibility) {
    /* Async request to update visibility with given value, returning JSON if successful
    and undefined if not. */

    return await $.ajax({
        url: `/locations/${strLocationName}`,
        type: "POST",
        timeout:100,
        data: JSON.stringify({"Visibility":visibility}),
        contentType: 'application/json'}).catch(error => {
            console.error(error);
            return undefined;
        });
}

async function asyncAjaxGetLocation(strLocationName) {
    /* Async request to get location from database. */

    return await $.ajax({
        url: `/locations/${strLocationName}?format=json`,
        type: "GET",
        timeout:100,
        contentType: 'application/json'}).catch(error => {
            console.error(error);
            return undefined;
        });
}

async function asyncAjaxGetLocationsJson(intOffset) {
    /* Async request for locations with given offset value, returning JSON if successful
    and undefined if not. */

    return await $.ajax({
        url: `/locations?offset=${intOffset}`,
        type: "GET",
        timeout:100,
        contentType: "application/json"}).catch(error => {
            console.error(error);
            return undefined;
        });
}

async function asyncAjaxUpdateLocation(objLocation) {
    /* Async request to update a particular location. */

    console.log(objLocation.Name);

    return await $.ajax({
        url: `/locations/${objLocation.Name}`,
        type: "POST",
        timeout: 100,
        data: JSON.stringify(objLocation),
        contentType: "application/json"}).catch(error => {
            console.error(error);
            return undefined;
        });
}

async function asyncEventTraverseLocationPages(intOffset) {
    /* Responds to page change requests from the user, updating the
    page display UI elements as required. */

    /* Pages will always show 5 locations, so we can calculate the requested page number */
    let page = (intOffset/5)+1;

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
    $(prevButton).attr("href", `javascript:asyncEventTraverseLocationPages(${intOffset-5});`);
    $(nextButton).attr("href", `javascript:asyncEventTraverseLocationPages(${intOffset+5});`);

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

    const arrNewLocations = await asyncAjaxGetLocationsJson(intOffset);

    /* Clear the table of rows in prep for new data */
    $("#existingLocationsTableBody").empty();

    arrNewLocations[0].forEach(appendLocationsRow);
}


function parseFile() {
    /* Reads a CSV or JSON file and uploads to the server */

    let fileInputElement = $("#fileInput");

    if ($(fileInputElement).prop("files").length <= 0) {
        $(fileInputElement).addClass("is-invalid");
        return;
    }

    let file = $(fileInputElement).prop("files")[0];

    let fileType = file.name.split(".").at(-1).toLowerCase();
    
    if (fileType != "csv" && fileType != "json") {
        $(fileInputElement).addClass("is-invalid");
        console.log("is invalid");
        return;
    }

    currentModal = $("#modalLocationsUpload");
    currentModal.modal("show");

    $(fileInputElement).removeClass("is-invalid");

    let reader = new FileReader();
    reader.onload = async function() {
        data = reader.result;
        if (fileType === "csv") {
            data = convertCSVToJSON(data);
        }

        let result = await asyncAjaxUploadLocations(data);
        
        if (result == undefined) {
            currentModal.modal("hide");
            showAlert("Data could not be imported!", "danger");
        } else {
            location.replace("/admin");
        }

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

    let error = false;
    for (let i = 0; i < data_parsed.length; i++) {
        let location_element = data_parsed[i];

        let clone = template.content.cloneNode(true);
        $(clone).find("#confirmationTableRowName").text(location_element["Name"]);

        let escapedName = location_element["Name"].replace(/ /g,"_");
        $(clone).find("#target").attr("id", escapedName);
        $(clone).find("#expandButton").attr("data-target", `#${escapedName}`);

        let keys = Object.keys(location_element);

        let valid = 0;
        for (let i = 0; i < knownKeys.length; i++) {
            let knownKey = knownKeys[i];

            if (keys.includes(knownKey) === false) {
                let td = $(clone).find(`#${knownKey}`);
                $(td).attr("title", "This value is absent from the imported data!")
                $(td).append(crossSVG.content.cloneNode(true));
                valid = 2;
            } else if (location_element[knownKey] === "") {
                let td = $(clone).find(`#${knownKey}`);
                $(td).attr("title", "Beware that the value supplied is empty!")
                td.append(unknownSVG.content.cloneNode(true));
                if (valid < 1) { valid = 1; }
            } else {
                $(clone).find(`#${knownKey}`).append(tickSVG.content.cloneNode(true));
            }
        }

        if (valid === 1) {
            let td = $(clone).find("#confirmationTableRowState");
            $(td).attr("title", "Beware that some of the values supplied may be empty!")
            $(td).append(unknownSVG.content.cloneNode(true));
        } else if (valid === 2) {
            let td = $(clone).find("#confirmationTableRowState");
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

async function asyncEventToggleVisibility(element, strLocationName) {
    /* Event handler for visibility button activation. */

    var icon = $(element).find("i");
    if ($(icon).attr("class") == "bi bi-eye-fill"){
        let result = await asyncAjaxToggleLocationVisibility(strLocationName, false);
        if(result != undefined) {
            $(icon).attr("class", "bi bi-eye-slash-fill");
        } else {
            showAlert("Failed to make the location invisible!", "danger");
        }
    } else {
        let result = await asyncAjaxToggleLocationVisibility(strLocationName, true);
        if(result != undefined) {
            $(icon).attr("class", "bi bi-eye-fill");
        } else {
            showAlert("Failed to make the location visible!", "danger");
        }
    }
}

function convertCSVToJSON(data) {
    /* Utility function to convert CSV data into JSON */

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
