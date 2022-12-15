function appendCard(location){
  let template = document.querySelector('#cardTemplate')
  let clone = template.content.cloneNode(true)
  $(clone).find("#cardTitle").text(location["name"]);
  $(clone).find("#desc").text(location["description"]);
  $(clone).find("#cardReadmore").attr("onclick", `/locations/${location["name"]}`);
  $("#cardList").append(clone)
}

async function asyncEventTraverseBrowsePages(intOffset) {
    /* Responds to page change requests from the user, updating the
    page display UI elements as required. */

    /* Pages will always show 5 locations, so we can calculate the requested page number */
    let page = (intOffset/4)+1;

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
    $(prevButton).attr("href", `javascript:asyncEventTraverseBrowsePages(${intOffset-4});`);
    $(nextButton).attr("href", `javascript:asyncEventTraverseBrowsePages(${intOffset+4});`);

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

    const arrNewLocations = await asyncAjaxGetBrowseJson(intOffset, 4);

    /* Clear the table of rows in prep for new data */
    $("#cardList").empty();

    arrNewLocations[0].forEach(appendLocationBox);
}

function appendLocationBox(objLocation) {
    /* Appends an additional row to the locations table for the given object. */
    console.log("work");
    let description = objLocation["description"]
    if (description.length > 200){
      description = description.substring(0, 200) + " ..."
    }
    let template = document.querySelector("#cardTemplate");
    let clone = template.content.cloneNode(true);
    $(clone).find("#cardTitle").text(objLocation["name"]);
    $(clone).find("#desc").text(description);
    $(clone).find("li > div > div > img").attr("src", objLocation.photos[0]);
    $(clone).find("#cardReadmore").attr("onclick", `location.href='/locations/${objLocation["name"]}'`)
    $("#cardList").append(clone);
}

async function asyncAjaxGetBrowseJson(intOffset, intLimit) {
    /* Async request for locations with given offset value, returning JSON if successful
    and undefined if not. */

    return await $.ajax({
        url: `/locations?offset=${intOffset}&limit=${intLimit}`,
        type: "GET",
        timeout:100,
        contentType: "application/json"}).catch(error => {
            console.error(error);
            return undefined;
        });
}
