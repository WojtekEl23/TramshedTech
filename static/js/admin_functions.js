function getLocation(location) {
    $.get(`/locations/${location}?format=json`, function(data, status){
        if (status != "success"){
            return;
        }

        locations_json = JSON.parse(data);

        $("#formWebsiteURL").val(locations_json["website"]);
        $("#formEmailAddress").val(locations_json["email"]);
        $("#formPhoneNumber").val(locations_json["phone_number"]);
        $("#formOpeningHours").val(locations_json["opening_hours"]);
        $("#formAddress").val(locations_json["address"]);
        $("#formDescription").val(locations_json["description"]);
    })
}

function deleteLocation(locationName){
    var modal = $('#exampleModalCenter');
    $(modal).find("#modalDeleteMessage").text(`${locationName} will be deleted permanently.`);
    modal.modal('show');
}

function toggleVisibility(element) {
    
    var icon = $(element).find("i");
    if ($(icon).attr("class") == "bi bi-eye-fill"){
        $(icon).attr("class", "bi bi-eye-slash-fill")
    } else {
        $(icon).attr("class", "bi bi-eye-fill")
    }
}

function showFileBrowseDialog() {
    $("#fileInput").trigger("click");
}

function suppressDragEvent(event) {
    event.stopPropagation();
    event.preventDefault();
}

function dropEvent(event) {
    event.stopPropagation();
    event.preventDefault();
    event.dataTransfer.dropEffect = "copy";
    readFile(event.dataTransfer.files[0]);
}

function manualSubmissionEvent(event) {
    readFile(event.target.files[0]);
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

function processFile(data, fileType) {

    let template = document.querySelector("#confirmationTableRow");
    let tickSVG = document.querySelector("#confirmationTableTick");
    let crossSVG = document.querySelector("#confirmationTableCross");
    let unknownSVG = document.querySelector("#confirmationTableUnknown");
    const knownKeys = ["Name", "Address", "Main_Photo", "Additional_Photos", "Description", "Website", "Email", "Phone_Number", "Opening_Hours", "Checkin_Instructions"];

    if (fileType === "csv") {
        data = convertCSVToJSON(data);
    }

    data_parsed = JSON.parse(data)
    global_data = data;

    var error = false;
    for (let i = 0; i < data_parsed.length; i++) {
        let location_element = data_parsed[i];

        let clone = template.content.cloneNode(true);
        $(clone).find("#confirmationTableRowName").text(location_element["Name"]);
        $(clone).find("#confirmationTableRowAddress").text(location_element["Address"]);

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

}

function readFile(file) {
    let fileType = file.name.split(".").at(-1);
    let reader = new FileReader();
    reader.onload = function() { processFile(reader.result, fileType); };
    reader.readAsText(file);
}