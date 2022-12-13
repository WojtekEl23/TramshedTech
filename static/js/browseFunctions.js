function appendCard(location){
  let template = document.querySelector('#cardTemplate')
  let clone = template.content.cloneNode(true)
  $(clone).find("#cardTitle").text(location["name"]);
  $(clone).find("#desc").text(location["description"]);
  $(clone).find("#cardReadmore").attr("onclick", `/locations/${location["name"]}`);
  $("#cardList").append(clone)
}
