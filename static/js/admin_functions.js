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