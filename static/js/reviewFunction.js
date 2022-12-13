async function Stars(location) {
  const starValue = document.querySelector('input[name="rate"]:checked').value;
  await asyncAjaxSubmitRating(location, starValue)
  console.log(starValue);
  
}

async function asyncAjaxSubmitRating(location, rating){
  console.log("run")
  return await $.ajax({
       url: `/locations/${location}`,
       type: "POST",
       timeout: 100,
       data: JSON.stringify({"Rating":rating}),
       contentType: 'application/json'}).catch(error => {
           console.error(error);
           return undefined;
  });
}
